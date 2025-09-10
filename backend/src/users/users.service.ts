import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { User, UserRole } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
  const user = this.usersRepository.create({
    name: createUserDto.name,
    email: createUserDto.email,
    address: createUserDto.address,
    password: createUserDto.password,
    role: createUserDto.role || UserRole.USER,
  });
  return this.usersRepository.save(user);
}

  async findAll(filters?: { name?: string; email?: string; address?: string; role?: string }): Promise<User[]> {
    const whereCondition: any = {};
    
    if (filters) {
      if (filters.name) whereCondition.name = Like(`%${filters.name}%`);
      if (filters.email) whereCondition.email = Like(`%${filters.email}%`);
      if (filters.address) whereCondition.address = Like(`%${filters.address}%`);
      if (filters.role) whereCondition.role = filters.role;
    }
    
    return this.usersRepository.find({ 
      where: whereCondition,
      relations: ['stores', 'ratings'],
    });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({ 
      where: { id },
      relations: ['stores', 'ratings'],
    });
    
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    Object.assign(user, updateUserDto);
    return this.usersRepository.save(user);
  }

  async remove(id: number): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
  }

  async getStats() {
    const totalUsers = await this.usersRepository.count();
    const totalAdmins = await this.usersRepository.count({ where: { role: UserRole.ADMIN } });
    const totalStoreOwners = await this.usersRepository.count({ where: { role: UserRole.STORE_OWNER } });
    const totalNormalUsers = await this.usersRepository.count({ where: { role: UserRole.USER } });
    
    return {
      totalUsers,
      totalAdmins,
      totalStoreOwners,
      totalNormalUsers,
    };
  }
}