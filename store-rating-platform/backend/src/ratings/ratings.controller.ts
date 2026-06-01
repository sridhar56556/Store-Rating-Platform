import { Controller, Post, Patch, Get, Body, Param, UseGuards, Request, ParseIntPipe, ForbiddenException, NotFoundException } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Store } from '../stores/store.entity';
import { Repository } from 'typeorm';

@Controller('ratings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RatingsController {
  constructor(
    private ratingsService: RatingsService,
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
  ) {}

  @Post()
  @Roles(UserRole.USER)
  async submitRating(@Request() req, @Body() createRatingDto: CreateRatingDto) {
    return this.ratingsService.submitRating(req.user.id, createRatingDto);
  }

  @Patch(':id')
  @Roles(UserRole.USER)
  async updateRating(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRatingDto: UpdateRatingDto,
  ) {
    return this.ratingsService.updateRating(req.user.id, id, updateRatingDto);
  }

  @Get('store/:storeId')
  @Roles(UserRole.STORE_OWNER)
  async getRatingsForStore(
    @Request() req,
    @Param('storeId', ParseIntPipe) storeId: number,
  ) {
    const store = await this.storesRepository.findOne({ where: { id: storeId } });
    if (!store) {
      throw new NotFoundException(`Store with ID ${storeId} not found`);
    }
    if (store.owner_id !== req.user.id) {
      throw new ForbiddenException('You can only view ratings for your own store');
    }

    return this.ratingsService.getRatingsForStore(storeId);
  }
}
