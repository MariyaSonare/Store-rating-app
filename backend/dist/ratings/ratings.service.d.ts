import { Repository } from 'typeorm';
import { Rating } from './entities/rating.entity';
import { CreateRatingDto } from './dto/create-rating.dto';
import { Store } from '../stores/entities/store.entity';
import { User } from '../users/entities/user.entity';
export declare class RatingsService {
    private ratingsRepository;
    private storesRepository;
    private usersRepository;
    constructor(ratingsRepository: Repository<Rating>, storesRepository: Repository<Store>, usersRepository: Repository<User>);
    create(createRatingDto: CreateRatingDto, userId: number): Promise<Rating>;
    findAll(): Promise<Rating[]>;
    findOne(id: number): Promise<Rating>;
    findByUserAndStore(userId: number, storeId: number): Promise<Rating | null>;
    findByStore(storeId: number): Promise<Rating[]>;
    remove(id: number): Promise<void>;
    getStats(): Promise<{
        totalRatings: number;
    }>;
}
