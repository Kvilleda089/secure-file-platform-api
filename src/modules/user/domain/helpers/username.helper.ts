import { randomInt } from 'node:crypto';

const initial = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[^a-zA-Z]/g, '')
    .charAt(0)
    .toUpperCase() || 'x';

export function generateUsername(firstName: string, lastName: string): string {
  const digits = String(randomInt(10000)).padStart(4, '0');
  return `${initial(firstName)}${initial(lastName)}${digits}`;
}
