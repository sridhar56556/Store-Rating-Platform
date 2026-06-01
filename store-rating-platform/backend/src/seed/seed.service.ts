import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../users/user.entity';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
    @InjectRepository(Rating)
    private ratingsRepository: Repository<Rating>,
  ) {}

  async onModuleInit() {
    await this.seedData();
  }

  async seedData() {
    // 1. Seed Admin User
    const adminEmail = 'admin@platform.com';
    let admin = await this.usersRepository.findOne({ where: { email: adminEmail } });
    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Admin@1234', salt);
      admin = this.usersRepository.create({
        name: 'System Administrator',
        email: adminEmail,
        password: hashedPassword,
        address: 'Platform Headquarters Address',
        role: UserRole.ADMIN,
      });
      admin = await this.usersRepository.save(admin);
      console.log('Admin user successfully seeded: admin@platform.com');
    } else {
      console.log('Admin user already exists.');
    }

    // 2. Seed Normal Users
    const salt = await bcrypt.genSalt(10);
    const userPassword = await bcrypt.hash('User@1234', salt);
    let user1 = await this.usersRepository.findOne({ where: { email: 'user1@test.com' } });
    if (!user1) {
      user1 = this.usersRepository.create({
        name: 'Sridhar Konda Normal User One',
        email: 'user1@test.com',
        password: userPassword,
        address: '123 Main Street Hyderabad Telangana India',
        role: UserRole.USER,
      });
      user1 = await this.usersRepository.save(user1);
      console.log('Normal User 1 seeded: user1@test.com');
    }

    let user2 = await this.usersRepository.findOne({ where: { email: 'user2@test.com' } });
    if (!user2) {
      user2 = this.usersRepository.create({
        name: 'Sridhar Konda Normal User Two',
        email: 'user2@test.com',
        password: userPassword,
        address: '456 Park Avenue Hyderabad Telangana India',
        role: UserRole.USER,
      });
      user2 = await this.usersRepository.save(user2);
      console.log('Normal User 2 seeded: user2@test.com');
    }

    // 3. Seed Store Owners
    const ownerPassword = await bcrypt.hash('Owner@1234', salt);
    let owner1 = await this.usersRepository.findOne({ where: { email: 'owner1@test.com' } });
    if (!owner1) {
      owner1 = this.usersRepository.create({
        name: 'Sridhar Konda Store Owner One',
        email: 'owner1@test.com',
        password: ownerPassword,
        address: '789 Shop Street Hyderabad Telangana India',
        role: UserRole.STORE_OWNER,
      });
      owner1 = await this.usersRepository.save(owner1);
      console.log('Store Owner 1 seeded: owner1@test.com');
    }

    let owner2 = await this.usersRepository.findOne({ where: { email: 'owner2@test.com' } });
    if (!owner2) {
      owner2 = this.usersRepository.create({
        name: 'Sridhar Konda Store Owner Two',
        email: 'owner2@test.com',
        password: ownerPassword,
        address: '321 Market Road Hyderabad Telangana India',
        role: UserRole.STORE_OWNER,
      });
      owner2 = await this.usersRepository.save(owner2);
      console.log('Store Owner 2 seeded: owner2@test.com');
    }

    // 4. Seed Stores
    let store1 = await this.storesRepository.findOne({ where: { email: 'electronics@store.com' } });
    if (!store1) {
      store1 = this.storesRepository.create({
        name: 'Sridhar Electronics and Mobile Store',
        email: 'electronics@store.com',
        address: 'Shop 1 Begumpet Hyderabad Telangana India',
        owner_id: owner1.id,
      });
      store1 = await this.storesRepository.save(store1);
      console.log('Store 1 seeded: Sridhar Electronics and Mobile Store');
    }

    let store2 = await this.storesRepository.findOne({ where: { email: 'fashion@store.com' } });
    if (!store2) {
      store2 = this.storesRepository.create({
        name: 'Sridhar Fashion and Clothing Boutique',
        email: 'fashion@store.com',
        address: 'Shop 2 Banjara Hills Hyderabad Telangana India',
        owner_id: owner2.id,
      });
      store2 = await this.storesRepository.save(store2);
      console.log('Store 2 seeded: Sridhar Fashion and Clothing Boutique');
    }

    // 5. Seed Ratings
    // User 1 -> Store 1: 4 stars
    const r1 = await this.ratingsRepository.findOne({ where: { user_id: user1.id, store_id: store1.id } });
    if (!r1) {
      await this.ratingsRepository.save(this.ratingsRepository.create({
        user_id: user1.id,
        store_id: store1.id,
        rating: 4,
      }));
      console.log('Rating seeded: User 1 -> Store 1 (4 stars)');
    }

    // User 1 -> Store 2: 3 stars
    const r2 = await this.ratingsRepository.findOne({ where: { user_id: user1.id, store_id: store2.id } });
    if (!r2) {
      await this.ratingsRepository.save(this.ratingsRepository.create({
        user_id: user1.id,
        store_id: store2.id,
        rating: 3,
      }));
      console.log('Rating seeded: User 1 -> Store 2 (3 stars)');
    }

    // User 2 -> Store 1: 5 stars
    const r3 = await this.ratingsRepository.findOne({ where: { user_id: user2.id, store_id: store1.id } });
    if (!r3) {
      await this.ratingsRepository.save(this.ratingsRepository.create({
        user_id: user2.id,
        store_id: store1.id,
        rating: 5,
      }));
      console.log('Rating seeded: User 2 -> Store 1 (5 stars)');
    }

    // User 2 -> Store 2: 2 stars
    const r4 = await this.ratingsRepository.findOne({ where: { user_id: user2.id, store_id: store2.id } });
    if (!r4) {
      await this.ratingsRepository.save(this.ratingsRepository.create({
        user_id: user2.id,
        store_id: store2.id,
        rating: 2,
      }));
      console.log('Rating seeded: User 2 -> Store 2 (2 stars)');
    }
  }
}
