import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
export declare class RatingsController {
    private readonly ratingsService;
    constructor(ratingsService: RatingsService);
    create(createRatingDto: CreateRatingDto, req: any): Promise<import("./entities/rating.entity").Rating>;
    findAll(): Promise<import("./entities/rating.entity").Rating[]>;
    getStats(): Promise<{
        totalRatings: number;
    }>;
    findOne(id: string): Promise<import("./entities/rating.entity").Rating>;
    findByStore(storeId: string): Promise<import("./entities/rating.entity").Rating[]>;
    findByUserAndStore(storeId: string, req: any): Promise<import("./entities/rating.entity").Rating | null>;
}
