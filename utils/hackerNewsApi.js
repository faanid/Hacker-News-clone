import baseUrl from "./baseUrl.js";

const REQUEST_TIMEOUT_MS = 15000;

async function request(path) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`Hacker News API returned HTTP ${response.status}.`);
    }

    return await response.json();
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("The request timed out. Please try again.");
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function getStories(path) {
  const endpoints = {
    "/": "/news",
    "/new": "/newest",
    "/ask": "/ask",
    "/show": "/show",
  };
  const endpoint = endpoints[path];

  if (!endpoint) throw new Error("Unsupported story category.");
  const data = await request(endpoint);
  if (!Array.isArray(data)) throw new Error("The stories response was not valid.");
  return data.filter((story) => story && story.id != null);
}

export async function getStory(id) {
  if (!id || !/^\d+$/.test(String(id))) {
    throw new Error("The story ID is invalid.");
  }

  const story = await request(`/item/${encodeURIComponent(id)}`);
  if (!story || story.id == null) throw new Error("This story could not be found.");
  return story;
}
