import Story from "../components/Story.js";
import store from "../store.js";
import { setLoading, showMessage, view } from "../utils/view.js";

export default function Favorites() {
  setLoading(false);
  const favorites = store.getState().favorites;

  if (!favorites.length) {
    showMessage("Add some favorites to see them here.");
    return;
  }

  const fragment = document.createDocumentFragment();
  favorites.forEach((story, index) => {
    fragment.append(Story(
      { ...story, index: index + 1 },
      { isFavorite: true, onFavorite: removeFavorite },
    ));
  });
  view.replaceChildren(fragment);
}

function removeFavorite(story) {
  store.dispatch({ type: "REMOVE_FAVORITE", payload: { id: story.id } });
  Favorites();
}
