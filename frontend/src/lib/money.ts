const formatter = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

export const money = (n: number | string): string => formatter.format(Number(n));
