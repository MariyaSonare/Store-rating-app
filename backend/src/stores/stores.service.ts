import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Store } from './entities/store.entity';
import { CreateStoreDto } from './dto/create-store.dto';  // Fixed import
import { UpdateStoreDto } from './dto/update-stores.dto';  // Fixed import
import { User } from '../users/entities/user.entity';

// ... keep the rest of the code the same ...

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createStoreDto: CreateStoreDto): Promise<Store> {
  let owner: User | null = null;
  
  if (createStoreDto.ownerId) {
    owner = await this.usersRepository.findOne({ where: { id: createStoreDto.ownerId } });
    if (!owner) {
      throw new NotFoundException(`User with ID ${createStoreDto.ownerId} not found`);
    }
  }
  
  const store = this.storesRepository.create({
    name: createStoreDto.name,
    address: createStoreDto.address,
    email: createStoreDto.email,
    owner: owner ?? undefined,
  });
  
  return this.storesRepository.save(store);
}

  async findAll(filters?: { name?: string; email?: string; address?: string }): Promise<Store[]> {
    const whereCondition: any = {};
    
    if (filters) {
      if (filters.name) whereCondition.name = Like(`%${filters.name}%`);
      if (filters.email) whereCondition.email = Like(`%${filters.email}%`);
      if (filters.address) whereCondition.address = Like(`%${filters.address}%`);
    }
    
    return this.storesRepository.find({ 
      where: whereCondition,
      relations: ['owner', 'ratings', 'ratings.user'],
    });
  }

  async findOne(id: number): Promise<Store> {
    const store = await this.storesRepository.findOne({ 
      where: { id },
      relations: ['owner', 'ratings', 'ratings.user'],
    });
    
    if (!store) {
      throw new NotFoundException(`Store with ID ${id} not found`);
    }
    
    return store;
  }

  async update(id: number, updateStoreDto: UpdateStoreDto): Promise<Store> {
    const store = await this.findOne(id);
    
    if (updateStoreDto.ownerId) {
      const owner = await this.usersRepository.findOne({ where: { id: updateStoreDto.ownerId } });
      if (!owner) {
        throw new NotFoundException(`User with ID ${updateStoreDto.ownerId} not found`);
      }
      store.owner = owner;
    }
    
    Object.assign(store, updateStoreDto);
    return this.storesRepository.save(store);
  }

  async remove(id: number): Promise<void> {
    const result = await this.storesRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Store with ID ${id} not found`);
    }
  }

  async getStats() {
    const totalStores = await this.storesRepository.count();
    return { totalStores };
  }
}