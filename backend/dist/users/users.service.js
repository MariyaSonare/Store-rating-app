"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./entities/user.entity");
let UsersService = class UsersService {
    usersRepository;
    constructor(usersRepository) {
        this.usersRepository = usersRepository;
    }
    async create(createUserDto) {
        const user = this.usersRepository.create({
            name: createUserDto.name,
            email: createUserDto.email,
            address: createUserDto.address,
            password: createUserDto.password,
            role: createUserDto.role || user_entity_1.UserRole.USER,
        });
        return this.usersRepository.save(user);
    }
    async findAll(filters) {
        const whereCondition = {};
        if (filters) {
            if (filters.name)
                whereCondition.name = (0, typeorm_2.Like)(`%${filters.name}%`);
            if (filters.email)
                whereCondition.email = (0, typeorm_2.Like)(`%${filters.email}%`);
            if (filters.address)
                whereCondition.address = (0, typeorm_2.Like)(`%${filters.address}%`);
            if (filters.role)
                whereCondition.role = filters.role;
        }
        return this.usersRepository.find({
            where: whereCondition,
            relations: ['stores', 'ratings'],
        });
    }
    async findOne(id) {
        const user = await this.usersRepository.findOne({
            where: { id },
            relations: ['stores', 'ratings'],
        });
        if (!user) {
            throw new common_1.NotFoundException(`User with ID ${id} not found`);
        }
        return user;
    }
    async findByEmail(email) {
        return this.usersRepository.findOne({ where: { email } });
    }
    async update(id, updateUserDto) {
        const user = await this.findOne(id);
        Object.assign(user, updateUserDto);
        return this.usersRepository.save(user);
    }
    async remove(id) {
        const result = await this.usersRepository.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException(`User with ID ${id} not found`);
        }
    }
    async getStats() {
        const totalUsers = await this.usersRepository.count();
        const totalAdmins = await this.usersRepository.count({ where: { role: user_entity_1.UserRole.ADMIN } });
        const totalStoreOwners = await this.usersRepository.count({ where: { role: user_entity_1.UserRole.STORE_OWNER } });
        const totalNormalUsers = await this.usersRepository.count({ where: { role: user_entity_1.UserRole.USER } });
        return {
            totalUsers,
            totalAdmins,
            totalStoreOwners,
            totalNormalUsers,
        };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map