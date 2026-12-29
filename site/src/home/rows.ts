/**
 * The made-up rows of the home page: a year of three shops, by month, then the orders behind these
 * figures, one by one.
 */

export const SHOPS = ['Port', 'Park', 'Market'] as const
type Shop = (typeof SHOPS)[number]

/** The port lives in summer, the market in winter, and the park loses a few in August. */
const CUPS: Record<Shop, number[]> = {
  Port: [62, 60, 68, 84, 108, 132, 148, 151, 126, 97, 76, 70],
  Park: [88, 90, 97, 110, 118, 116, 104, 96, 108, 114, 106, 101],
  Market: [70, 64, 56, 44, 33, 24, 18, 16, 27, 45, 64, 82],
}

/** The most cups of an order. */
const LARGEST: Record<Shop, number> = { Port: 3, Park: 4, Market: 5 }

const twoDigits = (value: number) => String(value).padStart(2, '0')

/** Cups of each shop, month by month. */
export const MONTHS = CUPS.Port.flatMap((_, at) =>
  SHOPS.map((shop) => ({ month: `2026-${twoDigits(at + 1)}`, shop, cups: CUPS[shop][at]! })),
)

/** Cups of each shop, all year long. */
export const TOTALS = SHOPS.map((shop) => ({
  shop,
  cups: CUPS[shop].reduce((sum, cups) => sum + cups, 0),
}))

/** The same numbers at each visit, between 0 and 1. */
function numbers(): () => number {
  let seed = 7
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

/** Orders, by date: their cups add up to those of the months. Most are sold at the weekend. */
function ordersOf(months: typeof MONTHS) {
  const next = numbers()
  return months
    .flatMap(({ month, shop, cups }) => {
      const days = new Date(Date.UTC(2026, Number(month.slice(5)), 0)).getUTCDate()
      const orders = []
      for (let left = cups; left > 0;) {
        const sold_at = `${month}-${twoDigits(1 + Math.floor(next() * days))}`
        const isWeekend = [0, 6].includes(new Date(sold_at).getUTCDay())
        if (!isWeekend && next() < 0.35) continue
        const own = Math.min(left, 1 + Math.floor(next() * LARGEST[shop]))
        left -= own
        orders.push({ sold_at, shop, cups: own })
      }
      return orders
    })
    .toSorted((a, b) => a.sold_at.localeCompare(b.sold_at))
}

export const ORDERS = ordersOf(MONTHS)
