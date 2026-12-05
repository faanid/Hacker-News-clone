function safeExternalUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function createText(tag, text, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text == null ? "" : String(text);
  return element;
}

export default function Story(story, { isFavorite = false, onFavorite } = {}) {
  const article = document.createElement("article");
  article.className = "story";

  const headline = document.createElement("div");
  headline.className = "story-headline";
  if (story.index != null) headline.append(createText("span", `${story.index}.`, "gray story-index"));
  headline.append(createText("span", "▲", "upvote"));

  const externalUrl = safeExternalUrl(story.url);
  if (externalUrl) {
    const title = createText("a", story.title || "Untitled story");
    title.href = externalUrl;
    title.target = "_blank";
    title.rel = "noopener noreferrer";
    headline.append(title);
  } else {
    headline.append(createText("span", story.title || "Untitled story"));
  }

  if (story.domain) headline.append(createText("span", `(${story.domain})`, "domain"));
  article.append(headline);

  const meta = document.createElement("div");
  meta.className = "gray story-meta";
  const points = story.points ?? 0;
  const author = story.user || "unknown";
  meta.append(document.createTextNode(`${points} points by ${author} ${story.time_ago || ""} | `));

  const comments = createText("a", `${story.comments_count ?? 0} comments`);
  comments.href = `#/item?id=${encodeURIComponent(story.id)}`;
  meta.append(comments, document.createTextNode(" | "));

  const favoriteButton = createText("button", isFavorite ? "Remove from Favorites" : "Add to Favorites", "favorite");
  favoriteButton.type = "button";
  favoriteButton.setAttribute("aria-pressed", String(isFavorite));
  favoriteButton.addEventListener("click", () => onFavorite?.(story));
  meta.append(favoriteButton);

  article.append(meta);
  return article;
}
