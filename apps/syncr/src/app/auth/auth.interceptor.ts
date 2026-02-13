import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth = inject(AuthService);

  return next(req).pipe(
    tap({
      error: (err) => {
        if (err.status === 401) {
          auth.userSignal.set(null);
          router.navigate(['/login']);
        }
      },
    }),
  );
};
