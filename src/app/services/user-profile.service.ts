import { Injectable, signal } from '@angular/core';
import { UserProfile } from '../model/user-profile.model';
import { USER_PROFILE_STORAGE_KEY } from './storage-keys';

// Shared, singleton store for the currently signed-in user's profile. It only
// ever reads the profile from local storage (written there by the AuthService
// on sign-in) and exposes it as a signal, so any part of the application can
// know who is logged in. It does not accept a profile from its callers, which
// keeps local storage the single source of truth.
@Injectable({ providedIn: 'root' })
export class UserProfileService {
  private readonly userProfile = signal<UserProfile | null>(this.readFromStorage());

  readonly profile = this.userProfile.asReadonly();

  // Re-reads the profile from local storage into memory. Called after a sign-in
  // has persisted a fresh profile so it becomes available without a full page
  // refresh (the initial read happens once, when this singleton is created).
  reload() {
    this.userProfile.set(this.readFromStorage());
  }

  // Clears the profile from memory only. The persisted copy in local storage is
  // intentionally left untouched.
  clear() {
    this.userProfile.set(null);
  }

  // Reads and parses the persisted profile, tolerating a missing or malformed
  // entry so a bad value can never crash the caller.
  private readFromStorage(): UserProfile | null {
    const storedProfile = localStorage.getItem(USER_PROFILE_STORAGE_KEY);

    if (!storedProfile) {
      return null;
    }

    try {
      return JSON.parse(storedProfile) as UserProfile;
    } catch {
      return null;
    }
  }
}
