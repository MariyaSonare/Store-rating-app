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
exports.StoresService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const store_entity_1 = require("./entities/store.entity");
const user_entity_1 = require("../users/entities/user.entity");
let StoresService = class StoresService {
    storesRepository;
    usersRepository;
    constructor(storesRepository, usersRepository) {
        this.storesRepository = storesRepository;
        this.usersRepository = usersRepository;
    }
    async create(createStoreDto) {
        let owner = null;
        if (createStoreDto.ownerId) {
            owner = await this.usersRepository.findOne({ where: { id: createStoreDto.ownerId } });
            if (!owner) {
                throw new common_1.NotFoundException(`User with ID ${createStoreDto.ownerId} not found`);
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
    async findAll(filters) {
        const whereCondition = {};
        if (filters) {
            if (filters.name)
                whereCondition.name = (0, typeorm_2.Like)(`%${filters.name}%`);
            if (filters.email)
                whereCondition.email = (0, typeorm_2.Like)(`%${filters.email}%`);
            if (filters.address)
                whereCondition.address = (0, typeorm_2.Like)(`%${filters.address}%`);
        }
        return this.storesRepository.find({
            where: whereCondition,
            relations: ['owner', 'ratings', 'ratings.user'],
        });
    }
    async findOne(id) {
        const store = await this.storesRepository.findOne({
            where: { id },
            relations: ['owner', 'ratings', 'ratings.user'],
        });
        if (!store) {
            throw new common_1.NotFoundException(`Store with ID ${id} not found`);
        }
        return store;
    }
    async update(id, updateStoreDto) {
        const store = await this.findOne(id);
        if (updateStoreDto.ownerId) {
            const owner = await this.usersRepository.findOne({ where: { id: updateStoreDto.ownerId } });
            if (!owner) {
                throw new common_1.NotFoundException(`User with ID ${updateStoreDto.ownerId} not found`);
            }
            store.owner = owner;
        }
        Object.assign(store, updateStoreDto);
        return this.storesRepository.save(store);
    }
    async remove(id) {
        const result = await this.storesRepository.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException(`Store with ID ${id} not found`);
        }
    }
    async getStats() {
        const totalStores = await this.storesRepository.count();
        return { totalStores };
    }
};
exports.StoresService = StoresService;
exports.StoresService = StoresService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(store_entity_1.Store)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], StoresService);
//# sourceMappingURL=stores.service.js.map