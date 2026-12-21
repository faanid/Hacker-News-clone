import test from "node:test";
import assert from "node:assert/strict";
import checkFavorite from "../utils/checkFavorite.js";

test("matches numeric and string story IDs consistently", () => {
  assert.equal(checkFavorite([{ id: 42 }], { id: "42" }), true);
  assert.equal(checkFavorite([{ id: "42" }], { id: 42 }), true);
});

test("returns false when a story is not in favorites", () => {
  assert.equal(checkFavorite([{ id: 1 }], { id: 2 }), false);
});

test("handles missing favorites and invalid stories safely", () => {
  assert.equal(checkFavorite(undefined, { id: 1 }), false);
  assert.equal(checkFavorite([{ id: 1 }], null), false);
  assert.equal(checkFavorite([{ id: 1 }], {}), false);
});
