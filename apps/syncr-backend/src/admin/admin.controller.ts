import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminGuard } from './admin.guard';
import { db } from '../db';
import { user } from '../db/schema';

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  @Get('users')
  async listUsers() {
    return db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      })
      .from(user);
  }
}
