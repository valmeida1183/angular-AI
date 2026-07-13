import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { SignInCredentials } from '../model/sign-in-credentials.model';
import { SignInResponse } from '../model/sign-in-response.model';
import { AUTH_TOKEN_STORAGE_KEY, USER_PROFILE_STORAGE_KEY } from './storage-keys';

// Handles authentication against the backend. On a successful sign-in it
// persists both the JWT and the user profile to local storage. It deliberately
// has no dependency on the UserProfileService: reading the profile back is that
// service's responsibility.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  async signIn(credentials: SignInCredentials) {
    const response = await firstValueFrom(
      this.http.post<SignInResponse>('/api/sign-in', credentials),
    );

    // Store the token and the profile separately: the token authenticates
    // future requests, while the profile is read back by the UserProfileService
    // to expose the signed-in user across the application.
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, response.token);
    localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(response.user));
  }
}
