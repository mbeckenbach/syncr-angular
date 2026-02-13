import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterModule],
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
  });

  error = signal('');
  submitting = signal(false);

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.error.set('');
    this.submitting.set(true);

    try {
      await this.auth.signIn(
        this.form.value.email!,
        this.form.value.password!,
      );
      this.router.navigate(['/dashboard']);
    } catch (e: unknown) {
      const err = e as { message?: string };
      this.error.set(err.message ?? 'Sign in failed. Please try again.');
    } finally {
      this.submitting.set(false);
    }
  }
}
