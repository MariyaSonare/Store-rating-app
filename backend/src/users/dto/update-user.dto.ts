export class UpdateUserDto {
  name?: string;
  email?: string;
  address?: string;
  password?: string;
  role?: string;
}
import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
    
