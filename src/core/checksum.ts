/** Digit values of a numeric string. */
export function digitsOf(value: string): number[] {
  return value.split("").map((c) => c.charCodeAt(0) - 48);
}

/** Sum of value[i] * weights[i] (extra values or weights are ignored). */
export function weightedSum(values: number[], weights: number[]): number {
  let total = 0;
  const n = Math.min(values.length, weights.length);
  for (let i = 0; i < n; i++) total += (values[i] as number) * (weights[i] as number);
  return total;
}

/** Non-negative remainder (JavaScript's % keeps the sign of the dividend). */
export const mod = (n: number, m: number): number => ((n % m) + m) % m;

/** Weights 2, 3, 4, … counted from the rightmost value. */
export function weightsFromRight(length: number, cycle = Infinity): number[] {
  const out: number[] = [];
  for (let i = 0; i < length; i++) out.unshift(2 + (i % (cycle - 1)));
  return out;
}

/** Module 11 with weights 2..7 repeating from the right (Chile RUT style). Returns 0..10. */
export function mod11Cycle7(digits: string): number {
  const values = digitsOf(digits);
  const weights = weightsFromRight(values.length, 7);
  return mod(11 - mod(weightedSum(values, weights), 11), 11);
}

/** Luhn check digit for a numeric body. */
export function luhnCheckDigit(body: string): number {
  let sum = 0;
  const values = digitsOf(body);
  for (let i = 0; i < values.length; i++) {
    let v = values[values.length - 1 - i] as number;
    if (i % 2 === 0) {
      v *= 2;
      if (v > 9) v -= 9;
    }
    sum += v;
  }
  return mod(10 - (sum % 10), 10);
}

/** True when the last digit is the Luhn check digit of the rest. */
export const luhnValid = (value: string): boolean =>
  luhnCheckDigit(value.slice(0, -1)) === Number(value.slice(-1));
