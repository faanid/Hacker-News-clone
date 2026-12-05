import Stories from "./pages/stories.js";
import Item from "./pages/item.js";
import Favorites from "./pages/favorites.js";
import { view } from "./utils/view.js";

const routes = {
  "/": () => Stories("/"),
  "/new": () => Stories("/new"),
  "/ask": () => Stories("/ask"),
  "/show": () => Stories("/show"),
  "/favorites": () => Favorites(),
  "/item": () => Item(),
};

export default class RouterHandler {
  constructor() {
    this.handleRoute = this.handleRoute.bind(this);
  }

  start() {
    window.addEventListener("hashchange", this.handleRoute);
    this.handleRoute();
  }

  handleRoute() {
    const rawHash = window.location.hash.replace(/^#/, "") || "/";
    const [pathname] = rawHash.split("?");
    const path = pathname || "/";
    const render = routes[path];

    document.querySelectorAll(".header-link").forEach((link) => {
      const active = link.dataset.route === path ||
        (path === "/" && link.dataset.route === "/");
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    if (!render) {
      view.replaceChildren();
      const message = document.createElement("p");
      message.className = "error";
      message.textContent = "Page not found.";
      view.append(message);
      return;
    }

    Promise.resolve(render()).catch((error) => {
      console.error("Route rendering failed:", error);
      view.replaceChildren();
      const message = document.createElement("p");
      message.className = "error";
      message.textContent = "Something went wrong while opening this page.";
      view.append(message);
    });
  }
}
