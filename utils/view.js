export const view = document.querySelector("#router-outlet");

if (!view) {
  throw new Error('Required application element "#router-outlet" was not found.');
}

export function setLoading(isLoading) {
  view.setAttribute("aria-busy", String(isLoading));
}

export function showMessage(message, type = "empty") {
  const element = document.createElement("p");
  element.className = type === "error" ? "error" : "empty-state";
  element.textContent = message;
  view.replaceChildren(element);
  setLoading(false);
}
