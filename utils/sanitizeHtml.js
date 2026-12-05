const ALLOWED_TAGS = new Set([
  "A", "B", "BLOCKQUOTE", "BR", "CODE", "EM", "I", "LI", "OL", "P",
  "PRE", "STRONG", "UL",
]);

function safeHref(value) {
  try {
    const url = new URL(value, window.location.origin);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function appendSanitizedHtml(container, html = "") {
  const template = document.createElement("template");
  template.innerHTML = String(html);
  const clean = document.createDocumentFragment();

  function copyNode(source, target) {
    if (source.nodeType === Node.TEXT_NODE) {
      target.append(document.createTextNode(source.textContent ?? ""));
      return;
    }
    if (source.nodeType !== Node.ELEMENT_NODE) return;

    const tag = source.tagName;
    if (!ALLOWED_TAGS.has(tag)) {
      source.childNodes.forEach((child) => copyNode(child, target));
      return;
    }

    const element = document.createElement(tag.toLowerCase());
    if (tag === "A") {
      const href = safeHref(source.getAttribute("href") || "");
      if (href) {
        element.href = href;
        element.target = "_blank";
        element.rel = "noopener noreferrer";
      }
      const title = source.getAttribute("title");
      if (title) element.title = title;
    }

    source.childNodes.forEach((child) => copyNode(child, element));
    target.append(element);
  }

  template.content.childNodes.forEach((node) => copyNode(node, clean));
  container.append(clean);
}
