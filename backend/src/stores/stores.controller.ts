import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-stores.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('stores')
@UseGuards(JwtAuthGuard)
export class StoresController {
    constructor(private readonly storesService: StoresService) {}

    @Post()
    @Roles(UserRole.ADMIN)
    create(@Body() createStoreDto: CreateStoreDto) {
        return this.storesService.create(createStoreDto);
    }

    @Get()
    findAll(@Query() filters: any) {
        return this.storesService.findAll(filters);
    }

    @Get('stats')
    @Roles(UserRole.ADMIN)
    getStats() {
        return this.storesService.getStats();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.storesService.findOne(+id);
    }

    @Post(':id')
    @Roles(UserRole.ADMIN)
    update(@Param('id') id: string, @Body() updateStoreDto: UpdateStoreDto) {
        return this.storesService.update(+id, updateStoreDto);
    }
}