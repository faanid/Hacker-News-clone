import Story from "../components/Story.js";
import store from "../store.js";
import checkFavorite from "../utils/checkFavorite.js";
import { getStories } from "../utils/hackerNewsApi.js";
import { setLoading, showMessage, view } from "../utils/view.js";

let requestId = 0;

function isCurrentRoute(path) {
  return (window.location.hash.replace(/^#/, "").split("?")[0] || "/") === path;
}

export default async function Stories(path) {
  const currentRequest = ++requestId;
  setLoading(true);
  view.replaceChildren();
  const loading = document.createElement("p");
  loading.className = "empty-state";
  loading.textContent = "Loading stories…";
  view.append(loading);

  try {
    const stories = await getStories(path);
    if (currentRequest !== requestId || !isCurrentRoute(path)) return;

    if (!stories.length) {
      showMessage("No stories are available right now.");
      return;
    }

    const fragment = document.createDocumentFragment();
    stories.forEach((story, index) => {
      fragment.append(Story(
        { ...story, index: index + 1 },
        {
          isFavorite: checkFavorite(store.getState().favorites, story),
          onFavorite: toggleFavorite,
        },
      ));
    });
    view.replaceChildren(fragment);
    setLoading(false);
  } catch (error) {
    if (currentRequest !== requestId || !isCurrentRoute(path)) return;
    console.error("Could not load stories:", error);
    showMessage(error.message || "Unable to load stories.", "error");
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = "Try again";
    retry.addEventListener("click", () => Stories(path));
    view.append(retry);
  }
}

function toggleFavorite(story) {
  const isFavorite = checkFavorite(store.getState().favorites, story);
  store.dispatch({
    type: isFavorite ? "REMOVE_FAVORITE" : "ADD_FAVORITE",
    payload: isFavorite ? { id: story.id } : { favorite: story },
  });

  const button = [...view.querySelectorAll(".favorite")].find((item) =>
    item.closest(".story")?.querySelector('a[href^="#/item"]')?.getAttribute("href") ===
    `#/item?id=${encodeURIComponent(story.id)}`,
  );
  if (button) {
    const nextIsFavorite = checkFavorite(store.getState().favorites, story);
    button.textContent = nextIsFavorite ? "Remove from Favorites" : "Add to Favorites";
    button.setAttribute("aria-pressed", String(nextIsFavorite));
  }
}
