// Everything the owner can change from /admin, grouped by section. These are the built-in words;
// the panel saves changes on the server and they are merged in before the site draws.
import { ABOUT, MAKING, STEPS } from './content.js'
import { ABOUT_SEO, STORY_TITLE, STORY, ABOUT_PARTS, CONTACT_SEO } from './about.js'
import { FAQ } from './seo.js'
import { POSTS } from './posts.js'
import { COLLECTIONS } from './collections.js'
import { RESERVE } from './reserve.js'

export const S = {
  general: {
    whatsapp: '923006622266', phone: '+92 300 6622266', phone2: '+92 333 1322717', email: 'support@mobeescents.com',
    address: 'Gulberg III, Lahore, Pakistan', freeShip: 3500,
    instagram: 'https://www.instagram.com/mobeescents/', facebook: 'https://www.facebook.com/profile.php?id=61593584866396',
    disclaimer: 'Mobee Scents offers impressions: fragrances inspired by the style of popular designer and niche perfumes. Brand names are used only to describe a scent style. We are not affiliated with, or endorsed by, the original brands.',
    footer: 'Mobee Scents is a perfume brand from Lahore. We make impression Eau de Parfum inspired by the scents you already love, in 5 ml, 10 ml, 30 ml and 50 ml, delivered all over Pakistan.',
  },
  payment: { numbers: ['0300 6622266', '0326 7427474'], accountName: '', methods: ['Easypaisa', 'JazzCash'] },
  ticker: ['Pay in advance by Easypaisa or JazzCash', 'Free shipping above Rs. 3,500', 'Testers from Rs. 350', 'Lahore, Karachi and Islamabad in 1–3 days'],
  slides: [
    { id: 'winter-sale', name: 'Winter Sale', line: '10% off everything', text: 'Warm scents for cold evenings', to: '/shop', cta: 'Shop the sale', left: true },
    { id: 'christmas-sale', name: 'Christmas Gifts', line: '10% off gift boxes too', text: 'Fill a box with the scents they love', to: '/gifts', cta: 'Make a gift box', left: true },
    { id: 'tuscan-leather', name: 'Tuscan Leather', line: 'Wear it like your own', text: 'Saffron, raspberry and dark leather' },
    { id: 'gucci-flora', name: 'Gucci Flora', line: 'Wear it like your own', text: 'A sweet white floral for her' },
    { id: 'creed-aventus', name: 'Creed Aventus', line: 'Wear it like your own', text: 'Smoky pineapple for him' },
    { id: 'miss-dior', name: 'Miss Dior', line: 'Wear it like your own', text: 'Peony, rose and soft vanilla' },
  ],
  home: {
    seoTitle: 'Mobee Scents: Impression Perfumes in Pakistan from Rs. 350',
    seoDesc: 'Long-lasting impression perfumes for men and women, made in Lahore. 5 ml to 50 ml, delivery all over Pakistan.',
    heroTitle: 'Wear it like', heroAccent: 'your own', heroText: 'Impression perfumes from Lahore, inspired by the scents you already love.',
    finderTitle: 'Not sure which one is you?', finderText: 'Answer five questions and get your three perfumes.',
    productsTitle: 'Our perfumes', customTitle: 'Make your own perfume', customText: 'Pick the bottle, the oil strength and the notes. We blend it for you.',
    picksTitle: 'Our best picks', picks: [['creed-aventus', 'For the office and daytime'], ['tuscan-leather', 'For evenings and winter'], ['gucci-rush', 'For her, any celebration']],
    makingTitle: 'How your perfume is made', stepsTitle: 'Buy in four steps', reviewsTitle: 'Customer reviews',
    reviewsAsk: 'Worn a Mobee perfume? Tell us how it lasted and how it smells, and we will share it here.',
    bannerTitle: 'Not sure what to pick?', bannerText: 'Tell us what you like and we will suggest a perfume.',
    blogTitle: 'From the blog', faqTitle: 'Questions, answered',
  },
  about: { heading: ABOUT.title, homeText: ABOUT.text, seo: ABOUT_SEO, bannerTitle: 'About Mobee Scents', bannerText: 'Long lasting perfumes you can wear every day, without saving them for one occasion.', storyTitle: STORY_TITLE, story: STORY, signature: 'The bhanja and his mamo, Mobee Scents', parts: ABOUT_PARTS },
  trust: {
    oil: '25 ml', oilLabel: 'pure perfume oil', solution: '25 ml', solutionLabel: 'solution', caption: 'in every 50 ml bottle',
    points: [
      ['You know what is inside', 'A 50 ml bottle holds 25 ml pure perfume oil in Luxury, 20 ml in Premium and 15 ml in Classic. The rest is solution.'],
      ['Every order has a number', 'Order here, pay by Easypaisa or JazzCash, then send us the screenshot with your order number. Track the parcel any time.'],
      ['Test before the big bottle', '5 ml testers from Rs. 350. Wear it for a day, then decide.'],
      ['Quick dispatch, 7 day returns', 'Packed in 24 to 48 hours after payment. Unopened bottles can come back within 7 days.'],
    ],
  },
  making: MAKING, steps: STEPS, faq: FAQ,
  shop: { bannerTitle: 'All perfumes', bannerText: 'Long lasting Eau de Parfum from Lahore. Delivery all over Pakistan.', heading: 'Pick your scent', seoHeading: 'Buy impression perfumes online in Pakistan', seoText: 'Mobee Scents is a Lahore-based fragrance brand making impressions: affordable perfumes inspired by popular designer and niche scents. Choose fresh, woody, oriental or musk in 5 ml, 10 ml, 30 ml and 50 ml. Orders are paid in advance, and orders above Rs. 3,500 get free shipping.' },
  reserve: { bannerTitle: 'Mobee Scents premium perfumes', bannerText: 'Mobee Reserve: six perfumes we put our name behind first.', perfumes: RESERVE },
  testers: { bannerTitle: 'Testers and tester packs', bannerText: 'Try it on your own skin before you buy the full bottle.', intro: 'Live with a scent for a few days before you commit to a full bottle. Fill a pack with six 5 ml testers or five 10 ml testers, and choose every perfume yourself.', singleTitle: 'Single testers' },
  custom: { bannerTitle: 'Make your own perfume', bannerText: 'Choose what goes in it. We will confirm the price and time on WhatsApp before we make it.', note: 'Custom perfumes are made after advance payment.' },
  contact: { seo: CONTACT_SEO, bannerTitle: 'Contact us', bannerText: 'Questions about a scent, an order or a return? Write to us and a person will answer.', formTitle: 'Send a message', followTitle: 'Follow us', visitNote: 'Delivery all over Pakistan' },
  product: {
    assure: ['50 ml holds 25 ml perfume oil', 'Dispatched in 24–48 hours', 'Free shipping above Rs. 3,500', '7 day returns, unopened'],
    delivery: 'Dispatched in 24–48 hours. 1–3 business days to Lahore, Karachi, Islamabad and Rawalpindi, 3–5 days elsewhere. Payment is in advance. Unopened bottles can be returned within 7 days.',
  },
  collections: COLLECTIONS,
  blog: POSTS,
}

const isObj = v => v && typeof v === 'object'
// merge in place, so modules holding the same arrays see the change
function merge(to, from) {
  for (const k of Object.keys(from)) {
    if (isObj(from[k]) && isObj(to[k]) && Array.isArray(from[k]) === Array.isArray(to[k])) merge(to[k], from[k])
    else to[k] = from[k]
  }
  if (Array.isArray(from)) to.length = from.length
}
export function applySite(content) { if (isObj(content)) for (const k of Object.keys(content)) if (isObj(S[k]) && isObj(content[k])) merge(S[k], content[k]) }
