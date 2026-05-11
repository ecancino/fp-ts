import { none, some, Option } from "fp-ts/Option";

export const inverse = (x: number): Option<number> =>
  x === 0 ? none : some(1 / x);

export const toString = (o: any): string => o.toString();

export const head = <A>(xs: ReadonlyArray<A>): Option<A> =>
  xs.length === 0 ? none : some(xs[0]);

export const toUpperCase = (s: string): string => s.toUpperCase();

export const addPrefix =
  (prefix: string) =>
  (s: string): string =>
    `${prefix} - ${s}`;

export const isEven = (n: number) => n % 2 === 0;
