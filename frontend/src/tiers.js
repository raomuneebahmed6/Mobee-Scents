// The three collections: ml of pure perfume oil and of solution in each bottle size.
export const TIERS = {
  luxury: { name: 'Mobee Luxury', 50: [25, 25], 30: [15, 15] },
  premium: { name: 'Mobee Premium', 50: [20, 30], 30: [12, 18] },
  classic: { name: 'Mobee Classic', 50: [15, 35], 30: [9, 21] },
}
export const tierOf = p => TIERS[p?.tier] || TIERS.premium
