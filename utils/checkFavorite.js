export default function checkFavorite(favorites = [], story) {
  if (!story || story.id == null) return false;
  return favorites.some((favorite) => String(favorite.id) === String(story.id));
}
