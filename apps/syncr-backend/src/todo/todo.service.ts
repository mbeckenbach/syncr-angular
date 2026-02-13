import { Injectable } from '@nestjs/common';
import { eq, and, desc } from 'drizzle-orm';
import { db } from '../db';
import { todo } from '../db/schema';

@Injectable()
export class TodoService {
  async findAllByUser(userId: string) {
    return db
      .select()
      .from(todo)
      .where(eq(todo.userId, userId))
      .orderBy(desc(todo.createdAt));
  }

  async create(userId: string, title: string) {
    const [created] = await db
      .insert(todo)
      .values({ userId, title })
      .returning();
    return created;
  }

  async toggle(userId: string, id: number) {
    const [existing] = await db
      .select()
      .from(todo)
      .where(and(eq(todo.id, id), eq(todo.userId, userId)));
    if (!existing) return null;
    const [updated] = await db
      .update(todo)
      .set({ completed: !existing.completed, updatedAt: new Date() })
      .where(eq(todo.id, id))
      .returning();
    return updated;
  }

  async remove(userId: string, id: number) {
    const [deleted] = await db
      .delete(todo)
      .where(and(eq(todo.id, id), eq(todo.userId, userId)))
      .returning();
    return deleted;
  }
}
