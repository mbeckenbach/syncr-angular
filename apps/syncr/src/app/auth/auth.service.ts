import { Injectable, signal, computed } from '@angular/core';
import { authClient } from './auth-client';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  userSignal = signal<User | null>(null);
  loadingSignal = signal(true);

  isLoggedIn = computed(() => !!this.userSignal());
  isAdmin = computed(() => this.userSignal()?.role === 'admin');

  constructor() {
    this.checkSession();
  }

  async checkSession() {
    try {
      const { data } = await authClient.getSession();
      if (data?.user) {
        this.userSignal.set(data.user as unknown as User);
      }
    } catch {
      this.userSignal.set(null);
    } finally {
      this.loadingSignal.set(false);
    }
  }

  async signUp(name: string, email: string, password: string) {
    const { data, error } = await authClient.signUp.email({
      name,
      email,
      password,
    });
    if (error) throw error;
    if (data?.user) {
      this.userSignal.set(data.user as unknown as User);
    }
    return data;
  }

  async signIn(email: string, password: string) {
    const { data, error } = await authClient.signIn.email({
      email,
      password,
    });
    if (error) throw error;
    if (data?.user) {
      this.userSignal.set(data.user as unknown as User);
    }
    return data;
  }

  async signOut() {
    await authClient.signOut();
    this.userSignal.set(null);
  }
}
