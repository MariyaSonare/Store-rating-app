import { PartialType } from '@nestjs/mapped-types';

export class UpdateStoreDto {
  // Add properties to update here, for example:
  name?: string;
  address?: string;
  email?: string;
  ownerId?: number;
  // Add other optional fields as needed
}