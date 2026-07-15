import { Conversation } from '../model/conversation.model';
import { User } from '../model/user.model';

// In-memory, modifiable store for chat history. There is no persistent database:
// this array is the single source of truth and is mutated at runtime as
// conversations are started and continued. It intentionally starts empty so the
// history reflects only real conversations created by the user.
export const conversations: Conversation[] = [];

// In-memory, modifiable user store. There is no persistent database: this array
// is the single source of truth for authentication. As in a real database, only
// the Argon2id password hash is stored here, never the plaintext password.
//
// The seed user below can be used to sign in:
//   email:    test@angular-university.io
//   password: angular1
//
// The `passwordHash` is a pre-computed Argon2id hash of that password, produced
// with the OWASP-recommended parameters (see server/auth/password.ts).
export const users: User[] = [
  {
    id: 'usr-1',
    email: 'test@angular-university.io',
    fullName: 'Angular University Test User',
    passwordHash:
      '$argon2id$v=19$m=19456,t=2,p=1$Ob+Vcvm30V/qaQSF0jFYsA$e1zP4x6+P0LP+mS3TXzA9n8gurobC0C7zqYPNFEaVn4',
  },
];

// Sample conversations kept for reference and potential re-seeding. Intentionally
// NOT wired into `conversations` above, so it is never returned by the API.
export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    userId: 'usr-1',
    promptId: 'angular-expert',
    title: 'How to create component in angular',
    messages: [
      {
        id: 'm1',
        role: 'user',
        content: 'How do I create a new component in Angular?',
      },
      {
        id: 'm2',
        role: 'assistant',
        content:
          'You can create a component with the Angular CLI by running ' +
          '`ng generate component my-feature` (or the shorthand `ng g c my-feature`). ' +
          'This scaffolds a standalone component with its template, styles, and a spec file. ' +
          'In modern Angular you no longer need NgModules: the component is standalone by default ' +
          'and you simply add it to the `imports` array of whatever uses it.',
      },
      {
        id: 'm3',
        role: 'user',
        content: 'Should I use an inline template or a separate file?',
      },
      {
        id: 'm4',
        role: 'assistant',
        content:
          'Prefer inline templates for small, focused components, and move to an external ' +
          'template file once the markup grows. Either way, keep templates simple and push ' +
          'complex logic into the component class or computed signals.',
      },
    ],
  },
  {
    id: 'conv-2',
    userId: 'usr-1',
    promptId: 'angular-expert',
    title: 'Angular routing how it works',
    messages: [
      {
        id: 'm1',
        role: 'user',
        content: 'Can you explain how routing works in Angular?',
      },
      {
        id: 'm2',
        role: 'assistant',
        content:
          'Angular routing maps URL paths to components. You define an array of routes, each ' +
          'mapping a `path` to a `component` (or a lazily-loaded route). You then provide the ' +
          'router with `provideRouter(routes)` and render the matched component with ' +
          '`<router-outlet />`. Use lazy loading for feature routes to keep the initial bundle small.',
      },
      {
        id: 'm3',
        role: 'user',
        content: 'How do I redirect unknown URLs to a default page?',
      },
      {
        id: 'm4',
        role: 'assistant',
        content:
          'Add a wildcard route at the very end of your routes array: ' +
          "`{ path: '**', redirectTo: 'home' }`. The wildcard matches anything that did not " +
          'match an earlier route, so it must always be listed last.',
      },
    ],
  },
  {
    id: 'conv-3',
    userId: 'usr-1',
    promptId: 'angular-expert',
    title: 'What is service in angular',
    messages: [
      {
        id: 'm1',
        role: 'user',
        content: 'What is a service in Angular and when should I use one?',
      },
      {
        id: 'm2',
        role: 'assistant',
        content:
          'A service is a class with a focused responsibility, typically shared state or ' +
          'business logic that should live outside of components. Mark it with ' +
          "`@Injectable({ providedIn: 'root' })` to make it a tree-shakable singleton, and " +
          'inject it where needed with the `inject()` function. Good candidates are data ' +
          'access, caching, and cross-component state.',
      },
      {
        id: 'm3',
        role: 'user',
        content: 'How is that different from putting the logic in a component?',
      },
      {
        id: 'm4',
        role: 'assistant',
        content:
          'Components should stay small and focused on the view. Moving shared logic into a ' +
          'service keeps components lean, makes the logic reusable across the app, and makes ' +
          'it far easier to test in isolation.',
      },
    ],
  },
];
