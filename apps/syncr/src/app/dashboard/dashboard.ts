import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ElectricService } from '../electric/electric.service';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

@Component({
  selector: 'app-dashboard',
  imports: [FormsModule],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private http = inject(HttpClient);
  electricService = inject(ElectricService);

  todos = this.electricService.todos;
  newTodo = signal('');

  addTodo() {
    const title = this.newTodo().trim();
    if (!title) return;

    this.http.post<Todo>('/api/todos', { title }).subscribe({
      next: () => {
        this.newTodo.set('');
      },
    });
  }

  toggleTodo(todo: Todo) {
    this.http.patch<Todo>(`/api/todos/${todo.id}`, {}).subscribe();
  }

  deleteTodo(id: number) {
    this.http.delete(`/api/todos/${id}`).subscribe();
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.addTodo();
    }
  }
}
