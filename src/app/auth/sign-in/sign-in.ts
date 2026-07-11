import { Component, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { email, form, FormField, minLength, required } from '@angular/forms/signals';

@Component({
  selector: 'sign-in',
  imports: [NgOptimizedImage, RouterLink, FormField],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.scss',
})
export class SignIn {
  protected readonly model = signal({ email: '', password: '' });
  protected readonly signInForm = form(this.model, (schemaPath) => {
    required(schemaPath.email, { message: 'Email is required' });
    email(schemaPath.email, { message: 'Enter a valid email address' });

    required(schemaPath.password, { message: 'Password is required' });
    minLength(schemaPath.password, 8, {
      message: 'Password must be at least 8 characters',
    });
  });

  protected readonly passwordVisible = signal(false);

  togglePasswordVisibility() {
    this.passwordVisible.update((visible) => !visible);
  }

  onSubmit(event: Event) {
    event.preventDefault();
    // Visual-only: authentication is wired up in a later lesson.
  }
}
