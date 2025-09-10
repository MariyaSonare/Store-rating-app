import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
// Update the import path if the actual file location or name is different
// For example, if the file is named 'rating.entity.ts' in 'src\rating\entities', use:
import { Rating } from '../../ratings/entities/rating.entity';
// Or correct the path to match the actual file structure
// Update the path below to the correct location of your Store entity file
// Example: import { Store } from '../../store/entities/store.entity';
// Update the path below to the correct location of your Store entity file
// Example: import { Store } from '../../stores/entities/store.entity';
import { Store } from '../../stores/entities/store.entity';

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  STORE_OWNER = 'store_owner',
}

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 60 })
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ length: 400 })
  address: string;

  @Column()
  password: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @OneToMany(() => Rating, (rating: Rating) => rating.user)
  ratings: Rating[];

  @OneToMany(() => Store, (store: Store) => store.owner)
  stores: Store[];
}