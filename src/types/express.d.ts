import { UserRole } from '@/entities/user/user.entity';

declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      id: number;
      role: UserRole;
    };
  }
}
