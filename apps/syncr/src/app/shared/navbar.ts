import { Component, inject } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterModule],
  template: `
    <header class="sticky top-0 z-50 bg-white border-b border-gray-200">
      <nav class="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <a routerLink="/" class="text-xl font-bold text-indigo-600">syncr</a>

        <div class="flex items-center gap-4 flex-wrap">
          @if (!auth.isLoggedIn()) {
            <a routerLink="/login" class="text-gray-600 hover:text-gray-900 text-sm font-medium">Login</a>
            <a routerLink="/signup" class="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm hover:bg-indigo-700 transition-colors font-medium">Sign Up</a>
          } @else {
            <a routerLink="/dashboard" class="text-gray-600 hover:text-gray-900 text-sm font-medium">Dashboard</a>
            @if (auth.isAdmin()) {
              <a routerLink="/admin" class="text-gray-600 hover:text-gray-900 text-sm font-medium">Users</a>
            }
            <button (click)="onSignOut()" class="text-gray-600 hover:text-gray-900 text-sm font-medium">Sign Out</button>
          }
        </div>
      </nav>
    </header>
  `,
})
export class Navbar {
  auth = inject(AuthService);
  private router = inject(Router);

  async onSignOut() {
    await this.auth.signOut();
    this.router.navigate(['/']);
  }
}
