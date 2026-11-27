// The wiring: hash routing plus the board's controls.
//
// Routes: "#/" is the board (with optional "?category=&store=&min=&sort=&q="
// so a filtered view is shareable), "#/deal/<id>" is one deal's detail page.
// Changing a control re-renders the board in place; the route hash keeps the
// filters, so the back button and a shared link both restore the same view.

import { deals } from "./data.js";
import { applyFilters, emptyFilters } from "./filters.js";
import { detailView, listView } from "./views.js";

const app = document.getElementById("app");

function readRoute() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query ?? "");
  const filters = emptyFilters();
  if (params.get("q")) filters.q = params.get("q");
  if (params.get("category")) filters.category = params.get("category");
  if (params.get("store")) filters.store = params.get("store");
  if (params.get("min")) filters.min = Number(params.get("min")) || 0;
  if (params.get("sort")) filters.sort = params.get("sort");
  return { path, filters };
}

function writeRoute(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category !== "All") params.set("category", filters.category);
  if (filters.store !== "All") params.set("store", filters.store);
  if (filters.min) params.set("min", String(filters.min));
  if (filters.sort !== "best") params.set("sort", filters.sort);
  const query = params.toString();
  history.replaceState(null, "", `#/${query ? `?${query}` : ""}`);
}

function bindControls(filters) {
  const search = document.getElementById("q");
  const store = document.getElementById("store");
  const min = document.getElementById("min");
  const sort = document.getElementById("sort");
  const rerender = (patch) => {
    Object.assign(filters, patch);
    writeRoute(filters);
    render();
  };
  search?.addEventListener("input", () => rerender({ q: search.value }));
  store?.addEventListener("change", () => rerender({ store: store.value }));
  min?.addEventListener("change", () => rerender({ min: Number(min.value) }));
  sort?.addEventListener("change", () => rerender({ sort: sort.value }));
  for (const chip of document.querySelectorAll("[data-category]")) {
    chip.addEventListener("click", () => rerender({ category: chip.dataset.category }));
  }
  // Keep the caret in the search box while typing re-renders the list.
  if (document.activeElement === search) {
    const box = document.getElementById("q");
    box?.focus();
    box?.setSelectionRange(box.value.length, box.value.length);
  }
}

function render(focusMain = false) {
  const { path, filters } = readRoute();
  if (path.startsWith("/deal/")) {
    app.innerHTML = detailView(path.slice("/deal/".length));
    document.title = "Deal Lantern — Deal detail";
  } else {
    app.innerHTML = listView(filters);
    bindControls(filters);
    document.title = "Deal Lantern — Real Black Friday Deals, Checked Today";
  }
  // Moving between pages moves keyboard focus with it; typing in the search
  // box re-renders the list in place, so it never steals focus there.
  if (focusMain) app.focus({ preventScroll: true });
}

window.addEventListener("hashchange", () => render(true));
render();

// A tiny self-check for the console: the board never renders empty by mistake.
if (applyFilters(deals, emptyFilters()).length !== deals.length) {
  console.warn("Deal Lantern: default filters hide deals");
}
