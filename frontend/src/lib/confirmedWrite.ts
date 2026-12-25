/** Long enough for a picture on a slow phone connection. */
const CONFIRM_TIMEOUT_MS = 45000;

/**
 * Runs a Firestore write and rejects unless the server confirms it. Without this, a write
 * made offline waits forever instead of failing.
 */
export async function confirmWrite<T>(write: () => Promise<T>): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('You are offline.');
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('The server did not confirm the save.')), CONFIRM_TIMEOUT_MS);
  });
  try {
    return await Promise.race([write(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}
