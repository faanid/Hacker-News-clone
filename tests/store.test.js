import test from "node:test";
import assert from "node:assert/strict";
import { createStore, favoritesReducer } from "../store.js";

test("adding the same favorite twice does not create duplicates", () => {
  const store = createStore(favoritesReducer);
  const story = { id: 10, title: "Example" };
  store.dispatch({ type: "ADD_FAVORITE", payload: { favorite: story } });
  store.dispatch({ type: "ADD_FAVORITE", payload: { favorite: story } });
  assert.equal(store.getState().favorites.length, 1);
});

test("removing a favorite uses its id", () => {
  const store = createStore(favoritesReducer);
  store.dispatch({ type: "ADD_FAVORITE", payload: { favorite: { id: 10 } } });
  store.dispatch({ type: "REMOVE_FAVORITE", payload: { id: 10 } });
  assert.deepEqual(store.getState().favorites, []);
});

test("subscribers are notified only when state changes", () => {
  const store = createStore(favoritesReducer);
  let notifications = 0;
  store.subscribe(() => notifications++);
  store.dispatch({ type: "ADD_FAVORITE", payload: { favorite: { id: 1 } } });
  store.dispatch({ type: "ADD_FAVORITE", payload: { favorite: { id: 1 } } });
  assert.equal(notifications, 1);
});
