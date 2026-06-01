import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Like } from 'typeorm';
import { User, UserRole } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
    @InjectRepository(Rating)
    private ratingsRepository: Repository<Rating>,
  ) {}

  async createUser(dto: CreateUserDto): Promise<User> {
    const existing = await this.usersRepository.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new BadRequestException('Email is already registered');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(dto.password, salt);

    const user = this.usersRepository.create({
      ...dto,
      password: hashedPassword,
    });

    const savedUser = await this.usersRepository.save(user);
    const { password, ...result } = savedUser;
    return result as User;
  }

  async findAll(query: {
    name?: string;
    email?: string;
    address?: string;
    role?: string;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
  }) {
    const { name, email, address, role, sortBy, sortOrder } = query;

    const where: any = {};

    if (name) {
      where.name = Like(`%${name}%`);
    }
    if (email) {
      where.email = Like(`%${email}%`);
    }
    if (address) {
      where.address = Like(`%${address}%`);
    }

    if (role) {
      where.role = role;
    } else {
      // List all normal users and admins
      where.role = In([UserRole.USER, UserRole.ADMIN]);
    }

    const validSortFields = ['name', 'email', 'address', 'role', 'created_at'];
    const orderField = sortBy && validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const orderDirection = sortOrder === 'ASC' || sortOrder === 'DESC' ? sortOrder : 'DESC';

    const users = await this.usersRepository.find({
      where,
      order: {
        [orderField]: orderDirection,
      },
    });

    return users.map(user => {
      const { password, ...result } = user;
      return result;
    });
  }

  async findOne(id: number) {
    const user = await this.usersRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const { password, ...userWithoutPassword } = user;

    if (user.role === UserRole.STORE_OWNER) {
      const store = await this.storesRepository.findOne({
        where: { owner_id: user.id },
      });

      if (store) {
        const ratingResult = await this.ratingsRepository.createQueryBuilder('rating')
          .select('AVG(rating.rating)', 'average')
          .where('rating.store_id = :storeId', { storeId: store.id })
          .getRawOne();
        
        const average = ratingResult?.average ? parseFloat(parseFloat(ratingResult.average).toFixed(2)) : 0;

        return {
          ...userWithoutPassword,
          store: {
            ...store,
            averageRating: average,
          },
        };
      } else {
        return {
          ...userWithoutPassword,
          store: null,
        };
      }
    }

    return userWithoutPassword;
  }
}
