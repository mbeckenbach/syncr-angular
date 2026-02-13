import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-landing',
  imports: [RouterModule],
  template: `
    <div class="text-center py-20">
      <h1 class="text-4xl font-bold text-gray-900 mb-4">Stay in sync.</h1>
      <p class="text-lg text-gray-500 mb-8 max-w-md mx-auto">
        A simple, fast todo app to keep your tasks organized and your team aligned.
      </p>
      <div class="flex items-center justify-center gap-4">
        @if (auth.isLoggedIn()) {
          <a routerLink="/dashboard" class="bg-indigo-600 text-white rounded-lg px-6 py-2.5 hover:bg-indigo-700 transition-colors font-medium">
            Go to Dashboard
          </a>
        } @else {
          <a routerLink="/signup" class="bg-indigo-600 text-white rounded-lg px-6 py-2.5 hover:bg-indigo-700 transition-colors font-medium">
            Get Started
          </a>
          <a routerLink="/login" class="border border-gray-300 text-gray-700 rounded-lg px-6 py-2.5 hover:bg-gray-50 transition-colors font-medium">
            Login
          </a>
        }
      </div>
    </div>
  `,
})
export class Landing {
  auth = inject(AuthService);
}
