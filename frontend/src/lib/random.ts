
const FIRST = [
  'Alice', 'Bob', 'Carol', 'Dave', 'Eve', 'Frank', 'Grace', 'Heidi', 'Ivan', 'Judy',
  'Mallory', 'Niaj', 'Olivia', 'Peggy', 'Rupert', 'Sybil', 'Trent', 'Uma', 'Victor', 'Wendy',
];

const LAST = [
  'Murphy', 'Kelly', 'Byrne', 'Ryan', 'Walsh', "O'Brien", 'Doyle', 'McCarthy', 'Gallagher',
  'Kennedy', 'Lynch', 'Murray', 'Quinn', 'Moore', 'Reilly', 'Brennan', 'Healy', 'Nolan',
];

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/** A random "First Last" owner name with a short numeric suffix to keep them distinct. */
export function randomOwner(): string {
  return `${pick(FIRST)} ${pick(LAST)} ${Math.floor(Math.random() * 9000) + 1000}`;
}

/** A random opening balance between 100.00 and 10,000.00 (as a fixed-2 string). */
export function randomBalance(): string {
  return (Math.random() * 9900 + 100).toFixed(2);
}

/** A random transfer amount between 1.00 and 50.00 (as a fixed-2 string). */
export function randomAmount(): string {
  return (Math.random() * 49 + 1).toFixed(2);
}

/** Returns a random integer in [0, n). */
export function randomIndex(n: number): number {
  return Math.floor(Math.random() * n);
}
