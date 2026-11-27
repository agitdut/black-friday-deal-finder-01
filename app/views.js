// The two views: the deal board and one deal's detail page. Both render from
// the same deal data, so a card and its detail page can never disagree about
// a price, a verdict or a check time.

import { CATEGORIES, SOURCE_URLS, STORES, deals } from "./data.js";
import { applyFilters, SORTS } from "./filters.js";
import { discountOf, money, savingOf, verdictLabel } from "./verdict.js";

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function sourceLink(deal) {
  const url = SOURCE_URLS[deal.source];
  if (!url) return escapeHtml(deal.source);
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(deal.source)}</a>`;
}

function checkLine(deal) {
  const when = new Date(deal.checked).toUTCString().replace(" GMT", " UTC");
  return `Checked ${when} · Source: ${sourceLink(deal)}`;
}

function cardHtml(deal) {
  const off = discountOf(deal);
  const save = savingOf(deal);
  return `<li class="card">
    <span class="verdict ${escapeHtml(deal.verdict)}">${escapeHtml(verdictLabel(deal))}</span>
    <h3><a href="#/deal/${escapeHtml(deal.id)}">${escapeHtml(deal.title)}</a></h3>
    <div class="meta">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</div>
    <div class="price-row">
      <span class="now">${money(deal.price, deal.unit)}</span>
      <span class="was">${money(deal.was, deal.unit)}</span>
      <span class="off">−${off}%</span>
      <span class="save">Save ${money(save, deal.unit)}</span>
    </div>
    <p class="note">${escapeHtml(deal.note)}</p>
    <div class="checked">${checkLine(deal)}</div>
    <a class="store-btn" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} ↗</a>
  </li>`;
}

function statsHtml(list) {
  const totalSaved = list.reduce((sum, d) => sum + savingOf(d), 0);
  const best = list.reduce((top, d) => (discountOf(d) > discountOf(top) ? d : top), list[0]);
  const counts = {};
  for (const deal of list) counts[deal.verdict] = (counts[deal.verdict] ?? 0) + 1;
  return `<div class="stats">
    <span class="stat"><b>${list.length}</b> checked deals</span>
    <span class="stat"><b>${money(Math.round(totalSaved))}</b> total savings</span>
    <span class="stat"><b>−${discountOf(best)}%</b> deepest cut</span>
    <span class="stat"><b>${STORES.length}</b> stores</span>
  </div>
  <p class="board-note">All prices checked <strong>27 Nov 2026, 06:30 UTC</strong> at the stores named on each deal — verify at the store before you buy.</p>
  <div class="meter" aria-label="Verdict counts">
    <span><b>${counts["new-low"] ?? 0}</b> new lows</span>
    <span><b>${counts.strong ?? 0}</b> strong deals</span>
    <span><b>${counts.good ?? 0}</b> good deals</span>
    <span><b>${counts.routine ?? 0}</b> routine sales</span>
  </div>`;
}

export function listView(filters, onChange) {
  const shown = applyFilters(deals, filters);
  const chips = ["All", ...CATEGORIES]
    .map(
      (cat) =>
        `<button class="chip" type="button" data-category="${escapeHtml(cat)}" aria-pressed="${filters.category === cat}">${escapeHtml(cat)}</button>`,
    )
    .join("");
  const storeOptions = ["All", ...STORES]
    .map((s) => `<option ${filters.store === s ? "selected" : ""}>${escapeHtml(s)}</option>`)
    .join("");
  const sortOptions = Object.entries(SORTS)
    .map(([key, s]) => `<option value="${key}" ${filters.sort === key ? "selected" : ""}>${escapeHtml(s.label)}</option>`)
    .join("");
  const minOptions = [0, 20, 30, 40, 50]
    .map((m) => `<option value="${m}" ${filters.min === m ? "selected" : ""}>${m === 0 ? "Any discount" : `${m}% off or more`}</option>`)
    .join("");
  const body =
    shown.length === 0
      ? `<div class="empty"><p><strong>No deals match those filters.</strong></p><p>Try a lower discount, another store, or clear the search.</p></div>`
      : `<ul class="grid">${shown.map(cardHtml).join("")}</ul>`;
  return `${statsHtml(deals)}
  <div class="controls">
    <input type="search" id="q" placeholder="Search deals — try “airpods”, “tv” or “dyson”…" value="${escapeHtml(filters.q)}" aria-label="Search deals">
    <div class="chips" role="group" aria-label="Category">${chips}</div>
    <div class="row">
      <select id="store" aria-label="Store"><option value="All">All stores</option>${storeOptions}</select>
      <select id="min" aria-label="Minimum discount">${minOptions}</select>
      <select id="sort" aria-label="Sort deals">${sortOptions}</select>
    </div>
  </div>
  <p class="count">Showing <strong>${shown.length}</strong> of ${deals.length} deals</p>
  ${body}`;
}

export function detailView(id) {
  const deal = deals.find((d) => d.id === id);
  if (!deal) {
    return `<div class="empty"><p><strong>That deal is not on the board.</strong></p><p><a href="#/">Back to all deals</a></p></div>`;
  }
  const off = discountOf(deal);
  const save = savingOf(deal);
  const compareRows = (deal.compare ?? [])
    .map((row) => {
      const best = row.price < deal.price;
      return `<tr><td>${escapeHtml(row.store)}</td><td>${money(row.price, deal.unit)}</td><td>${best ? '<span class="best">Cheaper elsewhere</span>' : "This board's price"}</td></tr>`;
    })
    .join("");
  const compareTable = compareRows
    ? `<h2>Same product, other stores</h2>
    <table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Note</th></tr></thead><tbody>
    <tr><td>${escapeHtml(deal.store)}</td><td>${money(deal.price, deal.unit)}</td><td><span class="best">Best price we found</span></td></tr>
    ${compareRows}</tbody></table>`
    : "";
  return `<article class="detail">
    <a class="back" href="#/">← All deals</a>
    <h1>${escapeHtml(deal.title)}</h1>
    <p class="blurb">${escapeHtml(deal.blurb)}</p>
    <span class="verdict ${escapeHtml(deal.verdict)}">${escapeHtml(verdictLabel(deal))}</span>
    <div class="price-row" style="margin-top:12px">
      <span class="now">${money(deal.price, deal.unit)}</span>
      <span class="was">${money(deal.was, deal.unit)}</span>
      <span class="off">−${off}%</span>
      <span class="save">Save ${money(save, deal.unit)}</span>
    </div>
    <p class="note">${escapeHtml(deal.note)}</p>
    <div class="facts">
      <div class="fact"><b>Store</b>${escapeHtml(deal.store)}</div>
      <div class="fact"><b>Category</b>${escapeHtml(deal.category)}</div>
      <div class="fact"><b>Usual price</b>${money(deal.was, deal.unit)}</div>
      <div class="fact"><b>Checked</b>${checkLine(deal)}</div>
    </div>
    ${compareTable}
    <p class="checked">How we checked: the price was read at the store named above, or in a deals
    source naming that store, on 27 November 2026 at 06:30 UTC. Prices can move or
    sell out — verify at the store before you buy.</p>
    <a class="store-btn" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} ↗</a>
  </article>`;
}
