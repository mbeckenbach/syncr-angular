import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TodoModule } from '../todo/todo.module';
import { AdminModule } from '../admin/admin.module';
import { ElectricModule } from '../electric/electric.module';

@Module({
  imports: [TodoModule, AdminModule, ElectricModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
