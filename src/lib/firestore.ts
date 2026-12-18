import { Firestore } from "@google-cloud/firestore";

const globalForFirestore = globalThis as unknown as {
  firestore?: Firestore;
};

export const firestore =
  globalForFirestore.firestore ??
  new Firestore({
    ignoreUndefinedProperties: true,
  });

if (process.env.NODE_ENV !== "production") {
  globalForFirestore.firestore = firestore;
}
