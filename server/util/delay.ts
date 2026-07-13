// Resolves after the given number of milliseconds. Used to add a small,
// artificial delay to the authentication endpoints during development so the
// frontend's loading indicator is actually visible.
export function delay(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
