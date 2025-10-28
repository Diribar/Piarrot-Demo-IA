/**
 * Helper functions for generating realistic seed data.
 */

/**
 * Generate a random date within the past N days.
 * @param daysAgo Maximum number of days in the past
 * @returns A random Date object
 */
export function generateRandomDate(daysAgo: number): Date {
  const now = new Date();
  const msPerDay = 24 * 60 * 60 * 1000;
  const randomMs = Math.random() * daysAgo * msPerDay;
  return new Date(now.getTime() - randomMs);
}

/**
 * Pick a random element from an array.
 * @param array The array to pick from
 * @returns A random element from the array
 */
export function randomChoice<T>(array: T[]): T {
  if (array.length === 0) {
    throw new Error("Cannot pick from an empty array");
  }
  return array[Math.floor(Math.random() * array.length)]!;
}

/**
 * Generate a random integer within a range (inclusive).
 * @param min Minimum value (inclusive)
 * @param max Maximum value (inclusive)
 * @returns A random integer between min and max
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generate a random float within a range.
 * @param min Minimum value
 * @param max Maximum value
 * @param decimals Number of decimal places (default: 2)
 * @returns A random float between min and max
 */
export function randomFloat(
  min: number,
  max: number,
  decimals: number = 2
): number {
  const value = Math.random() * (max - min) + min;
  return Number(value.toFixed(decimals));
}
