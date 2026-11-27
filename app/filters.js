// Search, filter and sort for the deal board. Everything here is pure: it
// takes the deal list and a filter state and returns the deals to show, so the
// list view and the counts always agree with each other.

import { compareDeals, discountOf, savingOf } from "./verdict.js";

export const SORTS = {
  best: { label: "Best deals first", run: (list) => [...list].sort(compareDeals) },
  discount: {
    label: "Biggest discount",
    run: (list) => [...list].sort((a, b) => discountOf(b) - discountOf(a)),
  },
  saving: {
    label: "Biggest saving",
    run: (list) => [...list].sort((a, b) => savingOf(b) - savingOf(a)),
  },
  low: {
    label: "Lowest price",
    run: (list) => [...list].sort((a, b) => a.price - b.price),
  },
  high: {
    label: "Highest price",
    run: (list) => [...list].sort((a, b) => b.price - a.price),
  },
};

export function emptyFilters() {
  return { q: "", category: "All", store: "All", min: 0, sort: "best" };
}

export function applyFilters(deals, filters) {
  const needle = filters.q.trim().toLowerCase();
  const kept = deals.filter((deal) => {
    if (filters.category !== "All" && deal.category !== filters.category) return false;
    if (filters.store !== "All" && deal.store !== filters.store) return false;
    if (discountOf(deal) < filters.min) return false;
    if (needle) {
      const haystack = `${deal.title} ${deal.store} ${deal.category} ${deal.blurb}`.toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });
  const sort = SORTS[filters.sort] ?? SORTS.best;
  return sort.run(kept);
}
