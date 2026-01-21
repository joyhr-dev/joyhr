/**
 * UUID validation utility
 * Checks if a string is a valid UUID format
 */

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Checks if a string is a valid UUID
 * @param id - The string to validate
 * @returns true if the string is a valid UUID, false otherwise
 */
export function isValidUUID(id: string | null | undefined): boolean {
  if (!id) return false;
  return UUID_REGEX.test(id);
}

/**
 * Checks if a user ID is valid for database operations
 * In dev mode, some user IDs may not be valid UUIDs
 * @param userId - The user ID to validate
 * @returns true if the user ID can be used in database queries
 */
export function isValidUserIdForDB(userId: string | null | undefined): boolean {
  return isValidUUID(userId);
}

