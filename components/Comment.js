import { appendSanitizedHtml } from "../utils/sanitizeHtml.js";

export default function Comment(comment, depth = 0) {
  const wrapper = document.createElement("article");
  wrapper.className = "comment";
  wrapper.style.setProperty("--comment-depth", String(Math.min(depth, 8)));

  const header = document.createElement("p");
  header.className = "comment-header";
  header.textContent = `${comment.user || "unknown"} | ${comment.time_ago || ""}`;
  wrapper.append(header);

  const content = document.createElement("div");
  content.className = "comment-text";
  appendSanitizedHtml(content, comment.content || "");
  wrapper.append(content);

  const children = Array.isArray(comment.comments) ? comment.comments : [];
  children.forEach((child) => wrapper.append(Comment(child, depth + 1)));
  return wrapper;
}
