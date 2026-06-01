import { IsInt, Max, Min } from 'class-validator';

export class CreateRatingDto {
  @IsInt({ message: 'Store ID must be an integer' })
  store_id: number;

  @IsInt({ message: 'Rating must be an integer' })
  @Min(1, { message: 'Rating must be at least 1' })
  @Max(5, { message: 'Rating must be at most 5' })
  rating: number;
}
