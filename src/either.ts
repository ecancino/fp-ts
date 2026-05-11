import { flow, pipe } from "fp-ts/function";
import {
  type Either,
  flatMap,
  getOrElse,
  left,
  map,
  mapLeft,
  match,
  right,
  toError,
  tryCatchK,
} from "fp-ts/Either";
import { makeMatch } from "ts-adt/MakeADT";
import { stringify } from "fp-ts/JSON";
import { decode, encode } from "base-64";
import * as t from "io-ts";

type Account = Readonly<{
  balance: number;
  frozen: boolean;
}>;

type Cart = Readonly<{
  items: string[];
  total: number;
}>;

type AccountFrozen = Readonly<{
  type: "AccountFrozen";
  message: string;
}>;

type NotEnoughBalance = Readonly<{
  type: "NotEnoughBalance";
  message: string;
}>;

const matchError = makeMatch("type");

const pay =
  (amount: number) =>
  (account: Account): Either<AccountFrozen | NotEnoughBalance, Account> =>
    account.frozen
      ? left({ type: "AccountFrozen", message: "Account is frozen" })
      : account.balance < amount
        ? left({
            type: "NotEnoughBalance",
            message: `Cannot pay ${amount}, balance is ${account.balance}`,
          })
        : right({
            ...account,
            balance: account.balance - amount,
          });

const checkout = (cart: Cart) => (account: Account) =>
  pipe(
    account,
    pay(cart.total),
    match(
      matchError({
        AccountFrozen: (e) => e.message,
        NotEnoughBalance: (e) => e.message,
      }),
      (a) => `Success! Balance is ${a.balance}`,
    ),
  );

const account1: Account = {
  balance: 70,
  frozen: false,
};

const account2: Account = {
  balance: 30,
  frozen: false,
};

const account3: Account = {
  balance: 100,
  frozen: true,
};

const cart1: Cart = {
  items: [],
  total: 50,
};

const checkoutCart1 = checkout(cart1);

// console.dir({
//   account1: checkoutCart1(account1),
//   account2: checkoutCart1(account2),
//   account3: checkoutCart1(account3),
// });

type Response = Readonly<{
  body: string;
  contentLength: number;
}>;

type JsonStringifyError = {
  type: "JsonStringifyError";
  error: Error;
};

const jsonParse = tryCatchK(JSON.parse, toError);

const jsonStringifyError = (e: unknown): JsonStringifyError => ({
  type: "JsonStringifyError",
  error: toError(e),
});

const jsonStringify = flow(stringify, mapLeft(jsonStringifyError));

const createResponse = (
  payload: unknown,
): Either<JsonStringifyError, Response> =>
  pipe(
    payload,
    jsonStringify,
    map((s) => ({ body: s, contentLength: s.length })),
  );

const circular: any = {};
circular.self = circular;

// console.dir({
//   s: createResponse({ message: "Hello, world!" }),
//   e: createResponse(circular),
// });

const User = t.type({
  id: t.number,
  username: t.string,
});

type User = t.TypeOf<typeof User>;

// type User = Readonly<{
//   id: number;
//   username: string;
// }>;

type Base64DecodeError = {
  type: "Base64DecodeError";
  error: Error;
};

const base64DecodeError = (e: unknown): Base64DecodeError => ({
  type: "Base64DecodeError",
  error: toError(e),
});

const base64Decode = tryCatchK(decode, base64DecodeError);

const decodeUser = (encodedUser: string) =>
  pipe(encodedUser, base64Decode, flatMap(jsonParse), flatMap(User.decode));

const ecancinozarate = decodeUser(
  "eyJpZCI6MTk3NywidXNlcm5hbWUiOiJlY2FuY2lub3phcmF0ZSJ9",
);

const invalid = decodeUser("eyJmb28iOiJiYXIifQ==");

console.dir({
  ecancinozarate,
  invalid,
});
