import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-stores.dto';
export declare class StoresController {
    private readonly storesService;
    constructor(storesService: StoresService);
    create(createStoreDto: CreateStoreDto): Promise<import("./entities/store.entity").Store>;
    findAll(filters: any): Promise<import("./entities/store.entity").Store[]>;
    getStats(): Promise<{
        totalStores: number;
    }>;
    findOne(id: string): Promise<import("./entities/store.entity").Store>;
    update(id: string, updateStoreDto: UpdateStoreDto): Promise<import("./entities/store.entity").Store>;
}
