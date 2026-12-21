import test from "node:test";
import assert from "node:assert/strict";
import { getStories, getStory } from "../utils/hackerNewsApi.js";

function mockBrowser(t, fetchImplementation) {
  const originalWindow = globalThis.window;
  const originalFetch = globalThis.fetch;

  globalThis.window = {
    setTimeout,
    clearTimeout,
  };
  globalThis.fetch = fetchImplementation;

  t.after(() => {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;

    if (originalFetch === undefined) delete globalThis.fetch;
    else globalThis.fetch = originalFetch;
  });
}

function jsonResponse(data, options = {}) {
  return {
    ok: options.ok ?? true,
    status: options.status ?? 200,
    json: async () => data,
  };
}

test("getStories requests the correct endpoint and filters invalid entries", async (t) => {
  let requestedUrl;
  let requestOptions;

  mockBrowser(t, async (url, options) => {
    requestedUrl = url;
    requestOptions = options;
    return jsonResponse([{ id: 1, title: "Valid story" }, null, {}, { id: 2 }]);
  });

  const stories = await getStories("/");

  assert.equal(requestedUrl, "https://node-hnapi.herokuapp.com/news");
  assert.equal(requestOptions.headers.Accept, "application/json");
  assert.deepEqual(stories, [{ id: 1, title: "Valid story" }, { id: 2 }]);
});

test("getStories supports each available category", async (t) => {
  const requestedUrls = [];

  mockBrowser(t, async (url) => {
    requestedUrls.push(url);
    return jsonResponse([]);
  });

  for (const path of ["/", "/new", "/ask", "/show"]) {
    await getStories(path);
  }

  assert.deepEqual(requestedUrls, [
    "https://node-hnapi.herokuapp.com/news",
    "https://node-hnapi.herokuapp.com/newest",
    "https://node-hnapi.herokuapp.com/ask",
    "https://node-hnapi.herokuapp.com/show",
  ]);
});

test("getStories rejects unsupported categories without making a request", async (t) => {
  let requestCount = 0;
  mockBrowser(t, async () => {
    requestCount += 1;
    return jsonResponse([]);
  });

  await assert.rejects(getStories("/unknown"), /Unsupported story category/);
  assert.equal(requestCount, 0);
});

test("getStories rejects a non-array API response", async (t) => {
  mockBrowser(t, async () => jsonResponse({ items: [] }));

  await assert.rejects(getStories("/"), /stories response was not valid/);
});

test("API errors include the HTTP status code", async (t) => {
  mockBrowser(t, async () => jsonResponse(null, { ok: false, status: 503 }));

  await assert.rejects(getStories("/"), /HTTP 503/);
});

test("getStory requests a valid story ID and returns the story", async (t) => {
  let requestedUrl;

  mockBrowser(t, async (url) => {
    requestedUrl = url;
    return jsonResponse({ id: 42, title: "Example story" });
  });

  const story = await getStory("42");

  assert.equal(requestedUrl, "https://node-hnapi.herokuapp.com/item/42");
  assert.deepEqual(story, { id: 42, title: "Example story" });
});

test("getStory rejects invalid IDs before making a request", async (t) => {
  let requestCount = 0;
  mockBrowser(t, async () => {
    requestCount += 1;
    return jsonResponse({});
  });

  await assert.rejects(getStory("not-a-number"), /story ID is invalid/);
  await assert.rejects(getStory(null), /story ID is invalid/);
  assert.equal(requestCount, 0);
});

test("getStory rejects an empty API result", async (t) => {
  mockBrowser(t, async () => jsonResponse(null));

  await assert.rejects(getStory("42"), /story could not be found/);
});

test("aborted requests return a user-friendly timeout error", async (t) => {
  mockBrowser(t, async () => {
    const error = new Error("Aborted");
    error.name = "AbortError";
    throw error;
  });

  await assert.rejects(getStories("/"), /request timed out/i);
});
