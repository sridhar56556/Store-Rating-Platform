import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from './store.entity';
import { CreateStoreDto } from './dto/create-store.dto';
import { User, UserRole } from '../users/user.entity';
import { Rating } from '../ratings/rating.entity';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Rating)
    private ratingsRepository: Repository<Rating>,
  ) {}

  async createStore(dto: CreateStoreDto): Promise<Store> {
    if (dto.owner_id) {
      const owner = await this.usersRepository.findOne({ where: { id: dto.owner_id } });
      if (!owner) {
        throw new NotFoundException(`User with ID ${dto.owner_id} not found`);
      }
      if (owner.role !== UserRole.STORE_OWNER) {
        throw new BadRequestException(`User must have the role 'store_owner' to own a store`);
      }

      // Check if this owner already owns a store
      const existingStore = await this.storesRepository.findOne({ where: { owner_id: dto.owner_id } });
      if (existingStore) {
        throw new BadRequestException(`Store owner is already assigned to store '${existingStore.name}'`);
      }
    }

    const store = this.storesRepository.create(dto);
    return this.storesRepository.save(store);
  }

  async findAll(query: {
    search?: string;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
    userId?: number;
  }) {
    const { search, sortBy, sortOrder, userId } = query;

    if (search && search.trim().length > 2) {
      console.log(`[OpenRouter] Querying for: "${search}"`);
      try {
        const apiKey = process.env.OPENROUTER_API_KEY || '';
        if (!apiKey) {
          console.warn('[OpenRouter] WARNING: OPENROUTER_API_KEY is not defined in environment variables.');
        }
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'openai/gpt-4o-mini',
            messages: [
              {
                role: 'user',
                content: `Find real-world stores, brands, or restaurants matching the search query: "${search}".
                Return a JSON array where each object has these exact keys:
                - "name": string (MUST be between 20 and 60 characters long. Pad shorter names like "McDonald's" to "McDonald's Restaurant Hyderabad" to satisfy the length constraint).
                - "email": string (a valid contact email address).
                - "address": string (physical address, maximum 400 characters).
                Return ONLY the raw JSON array. No markdown formatting, no code block wrappers.`
              }
            ]
          })
        });

        console.log(`[OpenRouter] Response status: ${response.status}`);
        if (response.ok) {
          const data = await response.json();
          let content = data.choices?.[0]?.message?.content?.trim();
          console.log(`[OpenRouter] Received content: ${content}`);
          if (content) {
            if (content.startsWith('```')) {
              content = content.replace(/^```json\s*/, '').replace(/```$/, '').trim();
            }
            const places = JSON.parse(content);
            if (Array.isArray(places)) {
              console.log(`[OpenRouter] Found ${places.length} places to process.`);
              for (const place of places) {
                if (!place.name || place.name.length < 20 || place.name.length > 60) {
                  console.log(`[OpenRouter] Skipping store "${place.name}" due to invalid name length (${place.name?.length})`);
                  continue;
                }
                if (!place.email || !place.address || place.address.length > 400) {
                  console.log(`[OpenRouter] Skipping store "${place.name}" due to missing email/address or address length`);
                  continue;
                }

                const exists = await this.storesRepository.findOne({
                  where: [{ name: place.name }, { email: place.email }]
                });

                if (!exists) {
                  const newStore = this.storesRepository.create({
                    name: place.name,
                    email: place.email,
                    address: place.address,
                    owner_id: null
                  });
                  await this.storesRepository.save(newStore);
                  console.log(`[OpenRouter] Created new store: "${place.name}"`);
                } else {
                  console.log(`[OpenRouter] Store already exists: "${place.name}"`);
                }
              }
            }
          }
        } else {
          const errText = await response.text();
          console.error(`[OpenRouter] API Error: ${errText}`);
        }
      } catch (err) {
        console.error('[OpenRouter] Exception occurred:', err.message);
      }
    }

    const queryBuilder = this.storesRepository.createQueryBuilder('store')
      .leftJoinAndSelect('store.owner', 'owner')
      .leftJoin('store.ratings', 'rating')
      .select([
        'store.id',
        'store.name',
        'store.email',
        'store.address',
        'store.created_at',
        'owner.id',
        'owner.name',
        'owner.email'
      ])
      .addSelect('COALESCE(AVG(rating.rating), 0)', 'averageRating')
      .groupBy('store.id')
      .addGroupBy('owner.id');

    if (search) {
      const stopWords = new Set(['in', 'at', 'the', 'and', 'a', 'of', 'for', 'to', 'with', 'on', 'is', 'by', 'an', 'or', 'about']);
      const keywords = search
        .toLowerCase()
        .split(/\s+/)
        .map(w => w.trim())
        .filter(w => w.length > 1 && !stopWords.has(w));

      if (keywords.length > 0) {
        keywords.forEach((keyword, index) => {
          const paramName = `search_${index}`;
          queryBuilder.andWhere(
            `(LOWER(store.name) LIKE :${paramName} OR LOWER(store.address) LIKE :${paramName})`,
            { [paramName]: `%${keyword}%` }
          );
        });
      } else {
        queryBuilder.where('store.name LIKE :search OR store.address LIKE :search', { search: `%${search}%` });
      }
    }

    const validSortFields = {
      name: 'store.name',
      email: 'store.email',
      address: 'store.address',
      rating: 'averageRating',
      created_at: 'store.created_at'
    };

    const sortField = sortBy && validSortFields[sortBy] ? validSortFields[sortBy] : 'store.created_at';
    const sortDirection = sortOrder === 'ASC' || sortOrder === 'DESC' ? sortOrder : 'DESC';

    if (sortBy === 'rating') {
      queryBuilder.orderBy('averageRating', sortDirection);
    } else {
      queryBuilder.orderBy(sortField, sortDirection);
    }

    const rawAndEntities = await queryBuilder.getRawAndEntities();

    // Map user ratings if userId is provided
    let userRatingsMap = new Map<number, { id: number; rating: number }>();
    if (userId) {
      const userRatings = await this.ratingsRepository.find({ where: { user_id: userId } });
      userRatings.forEach(r => userRatingsMap.set(r.store_id, { id: r.id, rating: r.rating }));
    }

    return rawAndEntities.entities.map((store, index) => {
      // Safely extract the average rating from raw results
      const rawRow = rawAndEntities.raw.find(r => 
        r.store_id === store.id || 
        r.id === store.id || 
        Object.values(r).includes(store.id)
      ) || rawAndEntities.raw[index];

      let avg = 0;
      if (rawRow) {
        const keys = Object.keys(rawRow);
        const ratingKey = keys.find(k => k.toLowerCase().includes('rating') || k.toLowerCase().includes('avg') || k.toLowerCase().includes('average'));
        if (ratingKey) {
          avg = parseFloat(rawRow[ratingKey]) || 0;
        }
      }

      return {
        ...store,
        averageRating: parseFloat(avg.toFixed(2)),
        userRating: userRatingsMap.get(store.id) || null,
      };
    });
  }

  async findOne(id: number, userId?: number) {
    const store = await this.storesRepository.findOne({
      where: { id },
      relations: ['owner'],
    });

    if (!store) {
      throw new NotFoundException(`Store with ID ${id} not found`);
    }

    const ratingResult = await this.ratingsRepository.createQueryBuilder('rating')
      .select('AVG(rating.rating)', 'average')
      .where('rating.store_id = :storeId', { storeId: id })
      .getRawOne();
    
    const average = ratingResult?.average ? parseFloat(parseFloat(ratingResult.average).toFixed(2)) : 0;

    let userRating = null;
    if (userId) {
      const rating = await this.ratingsRepository.findOne({
        where: { store_id: id, user_id: userId },
      });
      userRating = rating ? { id: rating.id, rating: rating.rating } : null;
    }

    return {
      ...store,
      averageRating: average,
      userRating,
    };
  }
}
