import { HttpContextToken } from '@angular/common/http';

// When set to true on a request's HttpContext, the loading interceptor will not
// raise the global loading indicator for that request. Used for requests that
// provide their own inline loading feedback (e.g. sending a chat message) and so
// should not trigger the application-wide overlay.
export const SKIP_LOADING = new HttpContextToken<boolean>(() => false);
