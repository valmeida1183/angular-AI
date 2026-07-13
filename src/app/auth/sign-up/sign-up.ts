import { Component, inject, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { email, form, FormField, FormRoot, minLength, required, validate } from '@angular/forms/signals';
import { AuthService } from '../../services/auth.service';
import { UserProfileService } from '../../services/user-profile.service';
import { UserMessagesService } from '../../services/user-messages.service';

const GENERIC_SIGN_UP_ERROR = 'Could not create your account. Please try again.';

@Component({
  selector: 'sign-up',
  imports: [NgOptimizedImage, RouterLink, FormField, FormRoot],
  templateUrl: './sign-up.html',
  styleUrl: './sign-up.scss',
})
export class SignUp {
  private readonly authService = inject(AuthService);
  private readonly userProfileService = inject(UserProfileService);
  private readonly userMessagesService = inject(UserMessagesService);
  private readonly router = inject(Router);

  protected readonly model = signal({ email: '', password: '', confirmPassword: '' });
  protected readonly signUpForm = form(
    this.model,
    (schemaPath) => {
      required(schemaPath.email, { message: 'Email is required' });
      email(schemaPath.email, { message: 'Enter a valid email address' });

      required(schemaPath.password, { message: 'Password is required' });
      minLength(schemaPath.password, 8, {
        message: 'Password must be at least 8 characters',
      });

      required(schemaPath.confirmPassword, { message: 'Please confirm your password' });
      validate(schemaPath.confirmPassword, ({ value, valueOf }) => {
        if (value() !== valueOf(schemaPath.password)) {
          return { kind: 'passwordMismatch', message: 'Passwords do not match' };
        }
        return null;
      });
    },
    {
      // The submission action runs only when the form is valid. The FormRoot
      // directive on the <form> element wires it to the native submit event, so
      // no template handler is needed.
      submission: {
        action: async () => {
          this.userMessagesService.clearAll();

          try {
            const credentials = this.model();
            await this.authService.createUser({
              email: credentials.email,
              password: credentials.password,
            });

            // The account was created and the auth service persisted the fresh
            // profile to local storage; ask the shared profile service to read it
            // back so the new user is available across the application.
            this.userProfileService.reload();

            await this.router.navigate(['/home']);
          } catch (error) {
            this.userMessagesService.showError(this.toErrorMessage(error));
          }

          return undefined;
        },
      },
    },
  );

  protected readonly passwordVisible = signal(false);
  protected readonly confirmPasswordVisible = signal(false);

  togglePasswordVisibility() {
    this.passwordVisible.update((visible) => !visible);
  }

  toggleConfirmPasswordVisibility() {
    this.confirmPasswordVisible.update((visible) => !visible);
  }

  // Surfaces the backend's message for expected failures (e.g. the 409 "An
  // account with this email already exists"), falling back to a generic message
  // for network or otherwise unexpected errors that carry no safe message.
  private toErrorMessage(error: unknown) {
    if (error instanceof HttpErrorResponse) {
      const message = error.error?.message;

      if (typeof message === 'string' && message.length > 0) {
        return message;
      }
    }

    return GENERIC_SIGN_UP_ERROR;
  }
}
