import { Controller, Get, Post, Body, Param, UseGuards, Req } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('ratings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Post()
  @Roles(UserRole.USER, UserRole.ADMIN)
  create(@Body() createRatingDto: CreateRatingDto, @Req() req: any) {
    return this.ratingsService.create(createRatingDto, req.user.userId);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.ratingsService.findAll();
  }

  @Get('stats')
  @Roles(UserRole.ADMIN)
  getStats() {
    return this.ratingsService.getStats();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  findOne(@Param('id') id: string) {
    return this.ratingsService.findOne(+id);
  }

  @Get('store/:storeId')
  findByStore(@Param('storeId') storeId: string) {
    return this.ratingsService.findByStore(+storeId);
  }

  @Get('user/:storeId')
  @Roles(UserRole.USER, UserRole.ADMIN)
  findByUserAndStore(@Param('storeId') storeId: string, @Req() req: any) {
    return this.ratingsService.findByUserAndStore(req.user.userId, +storeId);
  }
}