/** Says why a save did not work, instead of always blaming the connection. */
export function whySaveFailed(err: unknown): string {
  const { code, message } = (typeof err === 'object' && err !== null ? err : {}) as {
    code?: unknown;
    message?: unknown;
  };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'You are offline. Please check your connection and try again.';
  }
  if (code === 'permission-denied') {
    return 'The website did not accept it. Sharing may have just been paused, or something is too long. Please open this page again and try once more.';
  }
  if (typeof message === 'string' && message.includes('did not confirm')) {
    return 'The connection is very slow, so we do not know yet if it arrived. Please look under My Submissions before you try again.';
  }
  return 'Please check your connection and try again.';
}
