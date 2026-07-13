import { UserProfile } from './user-profile.model';

// The successful response from the sign-in endpoint: a signed JWT to
// authenticate future requests, plus the public profile of the user.
export type SignInResponse = {
  token: string;
  user: UserProfile;
};
