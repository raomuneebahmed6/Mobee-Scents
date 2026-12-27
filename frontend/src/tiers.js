// The three collections, top range first: ml of pure perfume oil and of solution in each bottle size.
export const TIERS = {
  premium: { name: 'Mobee Premium', 50: [25, 25], 30: [15, 15] },
  luxury: { name: 'Mobee Luxury', 50: [20, 30], 30: [12, 18] },
  classic: { name: 'Mobee Classic', 50: [15, 35], 30: [9, 21] },
}
// The mix follows the price: a few perfumes are listed in a collection at another collection's price.
export const tierOf = p => {
  const own = TIERS[p?.tier] || TIERS.luxury, mix = !p?.price ? own : p.price >= 3500 ? TIERS.premium : p.price >= 3000 ? TIERS.luxury : TIERS.classic
  return { ...mix, name: own.name }
}
