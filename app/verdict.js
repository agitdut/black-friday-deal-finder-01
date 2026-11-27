// The verdict: whether a deal is really a deal, and how the board ranks them.
// A verdict is assigned per deal in data.js from the evidence its source gave
// (a reported all-time low, the size of the cut, whether the "usual" price is
// a real selling price). The board sorts by verdict first, then by discount,
// so the truest bargains sit at the top instead of the loudest markdowns.

export const VERDICTS = {
  "new-low": { label: "★ New low", rank: 0 },
  strong: { label: "Strong deal", rank: 1 },
  good: { label: "Good deal", rank: 2 },
  routine: { label: "Routine sale", rank: 3 },
};

export function discountOf(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savingOf(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function verdictLabel(deal) {
  return VERDICTS[deal.verdict]?.label ?? "Deal";
}

export function verdictRank(deal) {
  return VERDICTS[deal.verdict]?.rank ?? 2;
}

export function money(amount, unit = "") {
  const text = amount % 1 === 0 ? `$${amount}` : `$${amount.toFixed(2)}`;
  return unit ? `${text}${unit}` : text;
}

// Best deals first: truest verdict, then biggest discount, then biggest saving.
export function compareDeals(a, b) {
  const byVerdict = verdictRank(a) - verdictRank(b);
  if (byVerdict !== 0) return byVerdict;
  const byDiscount = discountOf(b) - discountOf(a);
  if (byDiscount !== 0) return byDiscount;
  return savingOf(b) - savingOf(a);
}
