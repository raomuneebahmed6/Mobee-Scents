// Visitor tracking: our own simple counter for /admin, plus the pixels the owner connects there.
let T = {}
const load = src => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s) }
export function startTags(tags) {
  T = tags || {}
  const w = window
  if (T.metaPixel) {
    const f = w.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments) }
    f.push = f; f.loaded = true; f.version = '2.0'; f.queue = []; w._fbq = f
    load('https://connect.facebook.net/en_US/fbevents.js'); w.fbq('init', T.metaPixel)
  }
  if (T.ga4 || T.googleAds) {
    w.dataLayer = w.dataLayer || []; w.gtag = function () { w.dataLayer.push(arguments) }
    w.gtag('js', new Date()); if (T.ga4) w.gtag('config', T.ga4, { send_page_view: false }); if (T.googleAds) w.gtag('config', T.googleAds)
    load('https://www.googletagmanager.com/gtag/js?id=' + (T.ga4 || T.googleAds))
  }
  if (T.gtm) { w.dataLayer = w.dataLayer || []; w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); load('https://www.googletagmanager.com/gtm.js?id=' + T.gtm) }
  if (T.tiktok) {
    const q = w.ttq = w.ttq || []
    for (const m of ['page', 'track', 'identify']) q[m] = q[m] || function () { q.push([m, ...arguments]) }
    w.TiktokAnalyticsObject = 'ttq'; q._i = { [T.tiktok]: [] }; q._t = { [T.tiktok]: Date.now() }; q._o = { [T.tiktok]: {} }
    load('https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=' + T.tiktok + '&lib=ttq')
  }
  if (T.clarity) { w.clarity = w.clarity || function () { (w.clarity.q = w.clarity.q || []).push(arguments) }; load('https://www.clarity.ms/tag/' + T.clarity) }
}
const count = body => { try { navigator.sendBeacon('/api/hit.php', JSON.stringify(body)) } catch {} }
export function pageView(path) {
  count({ p: path, r: document.referrer })
  window.fbq?.('track', 'PageView'); window.ttq?.page?.()
  if (T.ga4) window.gtag('event', 'page_view', { page_path: path })
}
const NAMES = { view: ['ViewContent', 'view_item', 'ViewContent'], cart: ['AddToCart', 'add_to_cart', 'AddToCart'], checkout: ['InitiateCheckout', 'begin_checkout', 'InitiateCheckout'], order: ['Lead', 'generate_lead', 'PlaceAnOrder'] }
export function track(kind, data = {}) {
  const [fb, ga, tt] = NAMES[kind], v = { value: data.value, currency: 'PKR', content_name: data.name }
  if (kind !== 'view') count({ e: kind })
  window.fbq?.('track', fb, v, data.id ? { eventID: data.id } : undefined); window.ttq?.track?.(tt, v)
  window.gtag?.('event', ga, { value: data.value, currency: 'PKR' })
  if (kind === 'order' && T.googleAds && T.googleAdsLabel) window.gtag?.('event', 'conversion', { send_to: T.googleAds + '/' + T.googleAdsLabel, value: data.value, currency: 'PKR', transaction_id: data.id })
}
