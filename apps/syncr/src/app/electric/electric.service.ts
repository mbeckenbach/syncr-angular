import { Injectable, signal, OnDestroy, inject, effect } from '@angular/core';
import { ShapeStream, Shape, Row } from '@electric-sql/client';
import { AuthService } from '../auth/auth.service';

type Todo = Row & {
  id: number;
  title: string;
  completed: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

@Injectable({ providedIn: 'root' })
export class ElectricService implements OnDestroy {
  private authService = inject(AuthService);
  private stream: ShapeStream<Todo> | null = null;
  private shape: Shape<Todo> | null = null;
  private abortController: AbortController | null = null;

  todos = signal<Todo[]>([]);
  isConnected = signal(false);
  error = signal<string | null>(null);

  constructor() {
    // React to auth state changes - connect when logged in, disconnect when logged out
    effect(() => {
      const user = this.authService.userSignal();
      if (user) {
        this.connect();
      } else {
        this.disconnect();
      }
    });
  }

  private connect() {
    this.disconnect();

    try {
      this.abortController = new AbortController();

      this.stream = new ShapeStream<Todo>({
        url: `${window.location.origin}/api/electric/v1/shape`,
        signal: this.abortController.signal,
      });

      this.shape = new Shape<Todo>(this.stream);

      this.shape.subscribe(({ rows }) => {
        const sorted = rows.slice().sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.todos.set(sorted);
        this.isConnected.set(true);
        this.error.set(null);
      });

      this.stream.subscribe(
        () => {},
        (err: Error) => {
          console.error('Electric stream error:', err);
          this.error.set(err.message || 'Sync error');
          this.isConnected.set(false);
        }
      );
    } catch (err) {
      console.error('Failed to connect to Electric:', err);
      this.error.set('Failed to connect to sync service');
    }
  }

  private disconnect() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if (this.shape) {
      this.shape.unsubscribeAll();
      this.shape = null;
    }
    if (this.stream) {
      this.stream.unsubscribeAll();
      this.stream = null;
    }
    this.isConnected.set(false);
    this.todos.set([]);
  }

  ngOnDestroy() {
    this.disconnect();
  }
}
