
import 'server-only';

const HARDCODED_USER_ID = "_SINGLE_USER_";

export async function getUserIdFromCookie(): Promise<string | null> {
  // In single-user mode, we always return a hardcoded user ID.
  // This bypasses the need for actual authentication.
  return HARDCODED_USER_ID;
}
