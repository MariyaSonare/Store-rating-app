import { Repository } from 'typeorm';
import { Store } from './entities/store.entity';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-stores.dto';
import { User } from '../users/entities/user.entity';
export declare class StoresService {
    private storesRepository;
    private usersRepository;
    constructor(storesRepository: Repository<Store>, usersRepository: Repository<User>);
    create(createStoreDto: CreateStoreDto): Promise<Store>;
    findAll(filters?: {
        name?: string;
        email?: string;
        address?: string;
    }): Promise<Store[]>;
    findOne(id: number): Promise<Store>;
    update(id: number, updateStoreDto: UpdateStoreDto): Promise<Store>;
    remove(id: number): Promise<void>;
    getStats(): Promise<{
        totalStores: number;
    }>;
}
