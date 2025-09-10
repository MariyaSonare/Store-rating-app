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
exports.RatingsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const rating_entity_1 = require("./entities/rating.entity");
const store_entity_1 = require("../stores/entities/store.entity");
const user_entity_1 = require("../users/entities/user.entity");
let RatingsService = class RatingsService {
    ratingsRepository;
    storesRepository;
    usersRepository;
    constructor(ratingsRepository, storesRepository, usersRepository) {
        this.ratingsRepository = ratingsRepository;
        this.storesRepository = storesRepository;
        this.usersRepository = usersRepository;
    }
    async create(createRatingDto, userId) {
        const store = await this.storesRepository.findOne({ where: { id: createRatingDto.storeId } });
        if (!store) {
            throw new common_1.NotFoundException(`Store with ID ${createRatingDto.storeId} not found`);
        }
        const user = await this.usersRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException(`User with ID ${userId} not found`);
        }
        const existingRating = await this.ratingsRepository.findOne({
            where: { user: { id: userId }, store: { id: createRatingDto.storeId } },
        });
        if (existingRating) {
            existingRating.score = createRatingDto.score;
            return this.ratingsRepository.save(existingRating);
        }
        const rating = this.ratingsRepository.create({
            score: createRatingDto.score,
            store,
            user,
        });
        return this.ratingsRepository.save(rating);
    }
    async findAll() {
        return this.ratingsRepository.find({ relations: ['user', 'store'] });
    }
    async findOne(id) {
        const rating = await this.ratingsRepository.findOne({
            where: { id },
            relations: ['user', 'store'],
        });
        if (!rating) {
            throw new common_1.NotFoundException(`Rating with ID ${id} not found`);
        }
        return rating;
    }
    async findByUserAndStore(userId, storeId) {
        return this.ratingsRepository.findOne({
            where: { user: { id: userId }, store: { id: storeId } },
        });
    }
    async findByStore(storeId) {
        return this.ratingsRepository.find({
            where: { store: { id: storeId } },
            relations: ['user'],
        });
    }
    async remove(id) {
        const result = await this.ratingsRepository.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException(`Rating with ID ${id} not found`);
        }
    }
    async getStats() {
        const totalRatings = await this.ratingsRepository.count();
        return { totalRatings };
    }
};
exports.RatingsService = RatingsService;
exports.RatingsService = RatingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(rating_entity_1.Rating)),
    __param(1, (0, typeorm_1.InjectRepository)(store_entity_1.Store)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], RatingsService);
//# sourceMappingURL=ratings.service.js.map