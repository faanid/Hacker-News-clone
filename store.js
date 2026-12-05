const STORAGE_KEY = "hacker-news-clone:favorites";

function readFavorites() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => item && item.id != null) : [];
  } catch {
    return [];
  }
}

export function favoritesReducer(state = { favorites: [] }, action = {}) {
  switch (action.type) {
    case "ADD_FAVORITE": {
      const favorite = action.payload?.favorite;
      if (!favorite || favorite.id == null) return state;
      if (state.favorites.some((item) => String(item.id) === String(favorite.id))) return state;
      return { ...state, favorites: [...state.favorites, favorite] };
    }
    case "REMOVE_FAVORITE": {
      const id = action.payload?.id ?? action.payload?.favorite?.id;
      if (id == null) return state;
      return {
        ...state,
        favorites: state.favorites.filter((item) => String(item.id) !== String(id)),
      };
    }
    case "HYDRATE_FAVORITES":
      return { ...state, favorites: Array.isArray(action.payload) ? action.payload : [] };
    default:
      return state;
  }
}

export function createStore(reducer, initialState) {
  let state = initialState ?? reducer(undefined, { type: "@@INIT" });
  const listeners = new Set();

  return {
    getState: () => state,
    dispatch(action) {
      const nextState = reducer(state, action);
      if (nextState === state) return action;
      state = nextState;
      listeners.forEach((listener) => listener());
      return action;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

const store = createStore(favoritesReducer, { favorites: readFavorites() });

store.subscribe(() => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store.getState().favorites));
  } catch (error) {
    console.warn("Favorites could not be saved in this browser:", error);
  }
});

export default store;
