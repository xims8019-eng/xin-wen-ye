// Unit tests for the last-good persistence helpers (client/src/lastGood.ts).
// Run: bun test client/src/lastGood.test.ts
// The helpers must never throw: corrupted storage, version drift and quota
// errors all degrade to "no last-good data", never a broken page.

import { beforeEach, describe, expect, test } from "bun:test";
import { lastGoodKey, readLastGood, writeLastGood } from "./lastGood";

type Sample = { asOf: string; items: Array<{ title: string }> };

const KEY = "learning";
const SAMPLE: Sample = { asOf: "2026-12-05T11:05:00.000Z", items: [{ title: "a" }, { title: "b" }] };

function installStorageStub() {
  const store = new Map<string, string>();
  const stub = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
    get length() {
      return store.size;
    },
    key: (i: number) => [...store.keys()][i] ?? null,
  };
  Object.defineProperty(globalThis, "localStorage", { value: stub, configurable: true });
  return { store, stub };
}

describe("lastGood", () => {
  let ctx: ReturnType<typeof installStorageStub>;

  beforeEach(() => {
    ctx = installStorageStub();
  });

  test("round-trip: write then read returns the same payload", () => {
    writeLastGood(KEY, SAMPLE);
    expect(readLastGood<Sample>(KEY)).toEqual(SAMPLE);
  });

  test("read with nothing stored returns undefined", () => {
    expect(readLastGood<Sample>(KEY)).toBeUndefined();
  });

  test("corrupted stored JSON returns undefined and does not throw", () => {
    ctx.store.set(lastGoodKey(KEY), "{not json");
    expect(() => readLastGood(KEY)).not.toThrow();
    expect(readLastGood<Sample>(KEY)).toBeUndefined();
  });

  test("stored JSON with a non-object payload returns undefined", () => {
    ctx.store.set(lastGoodKey(KEY), JSON.stringify("just a string"));
    expect(readLastGood<Sample>(KEY)).toBeUndefined();
  });

  test("version mismatch returns undefined", () => {
    ctx.store.set(lastGoodKey(KEY), JSON.stringify({ v: 99, data: SAMPLE }));
    expect(readLastGood<Sample>(KEY)).toBeUndefined();
  });

  test("payload without a version returns undefined", () => {
    ctx.store.set(lastGoodKey(KEY), JSON.stringify({ data: SAMPLE }));
    expect(readLastGood<Sample>(KEY)).toBeUndefined();
  });

  test("quota error on write does not throw and leaves nothing readable", () => {
    ctx.stub.setItem = () => {
      throw new Error("QuotaExceededError");
    };
    expect(() => writeLastGood(KEY, SAMPLE)).not.toThrow();
    expect(readLastGood<Sample>(KEY)).toBeUndefined();
  });

  test("oversized payload (>1MB) is not written", () => {
    writeLastGood(KEY, { blob: "x".repeat(2 * 1024 * 1024) });
    expect(ctx.store.get(lastGoodKey(KEY))).toBeUndefined();
  });

  test("read and write do not throw when localStorage itself is unavailable", () => {
    Object.defineProperty(globalThis, "localStorage", { value: undefined, configurable: true });
    expect(() => readLastGood(KEY)).not.toThrow();
    expect(() => writeLastGood(KEY, SAMPLE)).not.toThrow();
    expect(readLastGood<Sample>(KEY)).toBeUndefined();
  });
});
