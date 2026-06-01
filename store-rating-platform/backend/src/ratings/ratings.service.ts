import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './rating.entity';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { Store } from '../stores/store.entity';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private ratingsRepository: Repository<Rating>,
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
  ) {}

  async submitRating(userId: number, dto: CreateRatingDto): Promise<Rating> {
    const store = await this.storesRepository.findOne({ where: { id: dto.store_id } });
    if (!store) {
      throw new NotFoundException(`Store with ID ${dto.store_id} not found`);
    }

    const existingRating = await this.ratingsRepository.findOne({
      where: { user_id: userId, store_id: dto.store_id },
    });

    if (existingRating) {
      throw new BadRequestException('You have already rated this store');
    }

    const rating = this.ratingsRepository.create({
      user_id: userId,
      store_id: dto.store_id,
      rating: dto.rating,
    });

    return this.ratingsRepository.save(rating);
  }

  async updateRating(userId: number, ratingId: number, dto: UpdateRatingDto): Promise<Rating> {
    const rating = await this.ratingsRepository.findOne({ where: { id: ratingId } });
    if (!rating) {
      throw new NotFoundException(`Rating with ID ${ratingId} not found`);
    }

    if (rating.user_id !== userId) {
      throw new ForbiddenException('You can only modify your own ratings');
    }

    rating.rating = dto.rating;
    return this.ratingsRepository.save(rating);
  }

  async getRatingsForStore(storeId: number) {
    const ratings = await this.ratingsRepository.find({
      where: { store_id: storeId },
      relations: ['user'],
      order: { created_at: 'DESC' },
    });

    return ratings.map(r => ({
      id: r.id,
      rating: r.rating,
      created_at: r.created_at,
      updated_at: r.updated_at,
      user: {
        id: r.user?.id,
        name: r.user?.name,
        email: r.user?.email,
      },
    }));
  }
}
