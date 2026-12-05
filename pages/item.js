import Story from "../components/Story.js";
import Comment from "../components/Comment.js";
import store from "../store.js";
import checkFavorite from "../utils/checkFavorite.js";
import { getStory } from "../utils/hackerNewsApi.js";
import { setLoading, showMessage, view } from "../utils/view.js";

let requestId = 0;

function isCurrentRoute() {
  return (window.location.hash.replace(/^#/, "").split("?")[0] || "/") === "/item";
}

export default async function Item() {
  const currentRequest = ++requestId;
  const params = new URLSearchParams(window.location.hash.split("?")[1] || "");
  const storyId = params.get("id");

  setLoading(true);
  view.replaceChildren();
  const loading = document.createElement("p");
  loading.className = "empty-state";
  loading.textContent = "Loading story…";
  view.append(loading);

  try {
    const story = await getStory(storyId);
    if (currentRequest !== requestId || !isCurrentRoute()) return;

    const fragment = document.createDocumentFragment();
    fragment.append(Story(story, {
      isFavorite: checkFavorite(store.getState().favorites, story),
      onFavorite: toggleFavorite,
    }));

    fragment.append(document.createElement("hr"));

    const comments = Array.isArray(story.comments) ? story.comments : [];
    if (comments.length) comments.forEach((comment) => fragment.append(Comment(comment)));
    else {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No comments yet.";
      fragment.append(empty);
    }

    view.replaceChildren(fragment);
    setLoading(false);
  } catch (error) {
    if (currentRequest !== requestId || !isCurrentRoute()) return;
    console.error("Could not load story:", error);
    showMessage(error.message || "Unable to load this story.", "error");
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = "Try again";
    retry.addEventListener("click", Item);
    view.append(retry);
  }
}

function toggleFavorite(story) {
  const isFavorite = checkFavorite(store.getState().favorites, story);
  store.dispatch({
    type: isFavorite ? "REMOVE_FAVORITE" : "ADD_FAVORITE",
    payload: isFavorite ? { id: story.id } : { favorite: story },
  });
  const button = view.querySelector(".favorite");
  if (button) {
    const nextIsFavorite = checkFavorite(store.getState().favorites, story);
    button.textContent = nextIsFavorite ? "Remove from Favorites" : "Add to Favorites";
    button.setAttribute("aria-pressed", String(nextIsFavorite));
  }
}
