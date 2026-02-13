import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { TodoService } from './todo.service';

@Controller('todos')
@UseGuards(AuthGuard)
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  @Get()
  findAll(@Req() req: any) {
    return this.todoService.findAllByUser(req.user.id);
  }

  @Post()
  create(@Req() req: any, @Body() body: { title: string }) {
    return this.todoService.create(req.user.id, body.title);
  }

  @Patch(':id')
  toggle(@Req() req: any, @Param('id') id: string) {
    return this.todoService.toggle(req.user.id, +id);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.todoService.remove(req.user.id, +id);
  }
}
