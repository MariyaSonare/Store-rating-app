import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './entities/rating.entity';
import { CreateRatingDto } from './dto/create-rating.dto';
import { Store } from '../stores/entities/store.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private ratingsRepository: Repository<Rating>,
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createRatingDto: CreateRatingDto, userId: number): Promise<Rating> {
    const store = await this.storesRepository.findOne({ where: { id: createRatingDto.storeId } });
    if (!store) {
      throw new NotFoundException(`Store with ID ${createRatingDto.storeId} not found`);
    }

    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Check if user already rated this store
    const existingRating = await this.ratingsRepository.findOne({
      where: { user: { id: userId }, store: { id: createRatingDto.storeId } },
    });

    if (existingRating) {
      // Update existing rating
      existingRating.score = createRatingDto.score;
      return this.ratingsRepository.save(existingRating);
    }

    // Create new rating
    const rating = this.ratingsRepository.create({
      score: createRatingDto.score,
      store,
      user,
    });

    return this.ratingsRepository.save(rating);
  }

  async findAll(): Promise<Rating[]> {
    return this.ratingsRepository.find({ relations: ['user', 'store'] });
  }

  async findOne(id: number): Promise<Rating> {
    const rating = await this.ratingsRepository.findOne({ 
      where: { id },
      relations: ['user', 'store'],
    });
    
    if (!rating) {
      throw new NotFoundException(`Rating with ID ${id} not found`);
    }
    
    return rating;
  }

  async findByUserAndStore(userId: number, storeId: number): Promise<Rating | null> {
    return this.ratingsRepository.findOne({
      where: { user: { id: userId }, store: { id: storeId } },
    });
  }

  async findByStore(storeId: number): Promise<Rating[]> {
    return this.ratingsRepository.find({
      where: { store: { id: storeId } },
      relations: ['user'],
    });
  }

  async remove(id: number): Promise<void> {
    const result = await this.ratingsRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Rating with ID ${id} not found`);
    }
  }

  async getStats() {
    const totalRatings = await this.ratingsRepository.count();
    return { totalRatings };
  }
}