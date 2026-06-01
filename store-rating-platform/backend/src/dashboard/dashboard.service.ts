import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
    @InjectRepository(Rating)
    private ratingsRepository: Repository<Rating>,
  ) {}

  async getAdminStats() {
    const totalUsers = await this.usersRepository.count();
    const totalStores = await this.storesRepository.count();
    const totalRatings = await this.ratingsRepository.count();

    return {
      totalUsers,
      totalStores,
      totalRatings,
    };
  }

  async getStoreOwnerStats(userId: number) {
    const store = await this.storesRepository.findOne({ where: { owner_id: userId } });
    if (!store) {
      return {
        storeName: null,
        averageRating: 0,
        ratersList: [],
      };
    }

    const ratingResult = await this.ratingsRepository.createQueryBuilder('rating')
      .select('AVG(rating.rating)', 'average')
      .where('rating.store_id = :storeId', { storeId: store.id })
      .getRawOne();
    
    const averageRating = ratingResult?.average ? parseFloat(parseFloat(ratingResult.average).toFixed(2)) : 0;

    const ratings = await this.ratingsRepository.find({
      where: { store_id: store.id },
      relations: ['user'],
      order: { created_at: 'DESC' },
    });

    const ratersList = ratings.map(r => ({
      userName: r.user?.name || 'Anonymous User',
      userEmail: r.user?.email || '',
      rating: r.rating,
      created_at: r.created_at,
    }));

    return {
      storeName: store.name,
      averageRating,
      ratersList,
    };
  }
}
