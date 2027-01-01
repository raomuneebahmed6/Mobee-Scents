// Mobee admin panel. Plain JavaScript; all text goes in with textContent, never as HTML.
const app = document.getElementById('app')
let csrf = '', D = null, defaults = null, filter = { status: 'all', q: '' }

// h('div.a.b', {onclick}, child, 'text')
function h(sel, attrs, ...kids) {
  const [tag, ...cls] = sel.split('.'), e = document.createElement(tag || 'div')
  if (cls.length) e.className = cls.join(' ')
  if (attrs && (attrs instanceof Node || typeof attrs !== 'object' || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null }
  for (const [k, v] of Object.entries(attrs || {})) if (k.startsWith('on')) e[k] = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v)
  e.append(...kids.flat(3).filter(x => x !== null && x !== undefined && x !== false))
  return e
}
// line icons, drawn like the ones on the shop
const ICONS = {
  eyeoff: '<path d="M3 3l18 18M10.600 6.200A9.600 9.600 0 0 1 12 6c6 0 9.500 6 9.500 6a16 16 0 0 1-3.200 3.800M6.600 7.600A16 16 0 0 0 2.500 12S6 18 12 18c1.300 0 2.500-.3 3.600-.7M9.900 9.900a3 3 0 0 0 4.200 4.200"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  dashboard: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 8h6V4h-6z"/>',
  orders: '<path d="M6 8h12l1 12H5zM9 8V6a3 3 0 0 1 6 0v2"/>',
  reviews: '<path d="m12 3.500 2.600 5.300 5.900.9-4.3 4.100 1 5.800L12 16.900l-5.200 2.700 1-5.800-4.300-4.100 5.900-.9z"/>',
  bottle: '<path d="M9 3h6v4H9zM10 7v2.500M14 7v2.500M8 9.500h8a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-7.500a2 2 0 0 1 2-2zM9 13.500h6v4H9z"/>',
  content: '<path d="M5 3h9l5 5v13H5zM14 3v5h5M8.500 13h7M8.500 17h5"/>',
  pictures: '<path d="M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 17"/><circle cx="15.500" cy="9.500" r="1.500"/>',
  connect: '<path d="M10 13a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.700-5.700l-1.5 1.500M14 11a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.700 5.700l1.500-1.500"/>',
  security: '<path d="M12 3 5 6v6c0 4.500 3 7.500 7 9 4-1.500 7-4.500 7-9V6zM9 12l2 2 4-4"/>',
  view: '<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>',
  out: '<path d="M9 4H5v16h4M15 8l4 4-4 4M19 12H9"/>',
  money: '<path d="M3 7h16v12H3zM3 7l12-3v3M15 13h4"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.700"/><circle cx="17" cy="18" r="1.700"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
  phone: '<path d="M5 4h3.500l1.800 4.500L8 10a11 11 0 0 0 6 6l1.500-2.300L20 15.500V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  home: '<path d="m3 11 9-7 9 7M6 9.500V20h12V9.500M10 20v-5h4v5"/>',
  chat: '<path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5"/>',
  team: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.300"/><path d="M3.500 19c0-3.300 2.500-5.500 5.500-5.500s5.500 2.200 5.500 5.500M15 14c3 0 5.500 1.700 5.500 4.800"/>',
  drop: '<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',
}
function ic(n) { const e = document.createElement('span'); e.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`; return e.firstChild }
const badge = n => h('span.badge', ic(n))
const empty = (text, n = 'bottle') => h('div.empty', ic(n), h('div', text))
const thumb = id => h('img.thumb', { src: `/img/card/${id}.webp`, alt: '', loading: 'lazy' })
const withEye = inp => { const b = h('button.eye', { type: 'button', 'aria-label': 'Show password', onclick: () => { const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; b.replaceChildren(ic(show ? 'eyeoff' : 'eye')); b.setAttribute('aria-label', show ? 'Hide password' : 'Show password') } }, ic('eye')); return h('div.pw', inp, b) }
const logo = f => h('img', { src: `/img/logo-${f}.png`, alt: 'Mobee Scents' })
const panelTitle = (n, t) => h('h2', ic(n), t)
const rs = n => 'Rs. ' + Number(n || 0).toLocaleString('en-IN')
const when = d => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const nice = k => k.replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/^./, c => c.toUpperCase())
function toast(msg, bad) { document.querySelector('.toast')?.remove(); const t = h('div.toast' + (bad ? '.err' : ''), { role: 'status' }, msg); document.body.append(t); setTimeout(() => t.remove(), 4500) }

async function api(a, body) {
  const opt = body === undefined ? {} : { method: 'POST', headers: { 'X-CSRF': csrf, ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }) }, body: body instanceof FormData ? body : JSON.stringify(body) }
  const r = await fetch('/api/admin.php?a=' + a, opt), d = await r.json().catch(() => ({ error: 'The server did not answer properly' }))
  if (r.status === 401 && a !== 'login') { boot(); throw new Error(d.error) }
  if (!r.ok) throw new Error(d.error || 'Something went wrong')
  return d
}
// run a save, say what happened
async function act(a, body, done) { try { const d = await api(a, body); Object.assign(D, d); if (done) toast(done); return d } catch (e) { toast(e.message, true) } }

// new orders: look every 30 seconds while the portal is open, then ring, notify and count them
let polling
const canNotify = () => 'Notification' in window && Notification.permission === 'granted'
function beep() { try { const a = new AudioContext(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = .15; o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + .35) } catch {} }
async function pollOrders() {
  if (!D) return
  let d; try { d = await api('orders') } catch { return }
  const seen = new Set(D.orders.map(o => o.id)), fresh = d.orders.filter(o => !seen.has(o.id))
  D.orders = d.orders
  if (!fresh.length) return
  const o = fresh[0], text = o.customer.name + ', ' + o.customer.city + ', ' + rs(o.total) + (fresh.length > 1 ? ' and ' + (fresh.length - 1) + ' more' : '')
  toast('New order: ' + text); beep()
  if (canNotify()) navigator.serviceWorker?.ready.then(r => r.showNotification('New Mobee order', { body: text, icon: '/img/admin-icon-192.png', tag: o.id, data: '/admin#orders/' + o.id }))
  const page = location.hash.slice(1), typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)
  if (['', 'dashboard', 'orders'].includes(page) && !typing) return draw()
  const nav = app.querySelector('a.nav[href="#orders"]'), n = String(D.orders.filter(x => x.status === 'new').length)
  if (nav) (nav.querySelector('b') || nav.appendChild(h('b'))).textContent = n
}
async function boot() {
  let me
  try { me = await (await fetch('/api/admin.php?a=me')).json() } catch { app.replaceChildren(h('p.boot', 'The admin server is not answering. PHP must be running.')); return }
  if (!me.user) return login(me.ready)
  csrf = me.csrf
  try { [D, defaults] = await Promise.all([api('all'), fetch('/site-defaults.json', { cache: 'no-store' }).then(r => r.json())]) } catch (e) { toast(e.message, true); return }
  draw()
  polling ||= setInterval(pollOrders, 30000)
}
function login(ready) {
  const pass = h('input', { type: 'password', required: true, autocomplete: 'current-password', placeholder: 'Password' }), err = h('small.bad')
  app.replaceChildren(h('div.login', h('div.art', { role: 'img', 'aria-label': 'Mobee Scents perfume bottles' }), h('form', { onsubmit: async e => { e.preventDefault(); err.textContent = ''; try { const d = await api('login', { password: pass.value }); csrf = d.csrf; boot() } catch (x) { err.textContent = x.message } } },
    logo('black'), h('h1', 'Welcome back'), h('small', 'Sign in to run your perfume shop'),
    ready ? [withEye(pass), h('button.primary', 'Sign in'), err, h('small', 'Forgot it? In the Hostinger file manager delete data/admin.json and the password in data/admin-key.txt works again.')]
      : h('p', 'The password is not set yet. In the Hostinger file manager, open public_html/data, create a file named admin-key.txt, write your own password in it (8 characters or more) and save. Then reload this page.'))))
  pass.focus?.()
}

const PAGES = [['dashboard', 'Dashboard', 'dashboard'], ['ready', 'Ready to post', 'eye'], ['wastatus', 'WhatsApp status', 'pictures'], ['stats', 'Stats', 'eye'], ['gsearch', 'Google Search', 'eye'], ['ganalytics', 'Google Analytics', 'eye'], ['team', 'Team and social', 'team'], ['teamchat', 'Team chat', 'chat'], ['metaads', 'Meta Ads', 'money'], ['metasetup', 'Meta setup', 'connect'], ['hisab', 'Hisab', 'money'], ['aman', 'Amman orders', 'orders'], ['muneeb', 'Muneeb orders', 'orders'], ['orders', 'Orders', 'orders'], ['reviews', 'Reviews', 'reviews'], ['products', 'Perfumes and sale', 'bottle'], ['content', 'Website content', 'content'], ['pictures', 'Pictures', 'pictures'], ['connect', 'Connect and tracking', 'connect'], ['security', 'Security', 'security']]
window.addEventListener('hashchange', () => D && draw())
function draw() {
  const [page = 'dashboard', sub] = location.hash.slice(1).split('/')
  const count = { orders: D.orders.filter(o => o.status === 'new').length, reviews: D.reviews.filter(r => r.status === 'pending').length, teamchat: typeof T !== 'undefined' && T && T.chat && typeof chatWaiting === 'function' ? chatWaiting() : 0 }
  const main = h('main')
  // pages pass lists and empty slots; flatten them before they reach the page
  main.append = (...k) => Element.prototype.append.apply(main, k.flat(3).filter(x => x !== null && x !== undefined && x !== false))
  document.body.classList.remove('navopen')
  const here = PAGES.find(p => p[0] === page)
  app.replaceChildren(
    h('header.topbar', h('button.menu', { 'aria-label': 'Menu', onclick: () => document.body.classList.toggle('navopen') }, ic('menu')), h('b', here ? here[1] : 'Mobee Admin'), logo('white')),
    h('div.scrim', { onclick: () => document.body.classList.remove('navopen') }),
    h('nav.side', { 'aria-label': 'Admin' }, h('div.brand', logo('white'), h('span', 'Shop admin')),
      PAGES.map(([k, l, i]) => h('a.nav' + (k === page ? '.on' : ''), { href: '#' + k }, ic(i), h('span', l), count[k] ? h('b', String(count[k])) : null)),
      h('div.foot', h('a.btn', { href: '/', target: '_blank', rel: 'noreferrer' }, ic('view'), 'View website'), h('button', { onclick: async () => { await api('logout', {}); D = null; boot() } }, ic('out'), 'Sign out'))),
    main)
  ;({ dashboard, ...(typeof hisab === 'function' ? { hisab, aman, muneeb } : {}), ready, wastatus, stats, ...(typeof gsearch === 'function' ? { gsearch, ganalytics } : {}), team, teamchat, metaads, metasetup, orders, reviews, products, content, pictures, connect, security }[page] || dashboard)(main, sub)
}
const title = (t, p, ...right) => h('div.title', h('div', h('h1', t), p ? h('p', p) : null), h('div.row', right))
const tag = s => h('span.tag.' + s, s === 'new' ? 'new, unpaid' : s)

function dashboard(m) {
  const days = [...Array(14)].map((_, i) => new Date(Date.now() - (13 - i) * 864e5)).map(d => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' }))
  const st = days.map(d => D.stats[d] || {}), sum = k => st.reduce((a, d) => a + (d[k] || 0), 0)
  const paid = D.orders.filter(o => o.paidAt && o.status !== 'cancelled'), recent = paid.filter(o => Date.now() - new Date(o.paidAt) < 30 * 864e5)
  const top = key => { const all = {}; st.forEach(d => Object.entries(d[key] || {}).forEach(([k, v]) => all[k] = (all[k] || 0) + v)); return Object.entries(all).sort((a, b) => b[1] - a[1]).slice(0, 8) }
  const max = Math.max(1, ...st.map(d => d.visitors || 0))
  const stat = (i, l, v, n) => h('div.stat', badge(i), h('small', l), h('b', String(v)), h('small', n))
  const list = (i, t, rows, none) => h('div.panel', panelTitle(i, t), rows.length ? rows.map(([a, b]) => h('div.tr', h('span', a), h('span', String(b)))) : empty(none))
  m.append(h('div.hero', h('div', h('h1', 'Assalam o alaikum'), h('p', 'Here is how your perfume shop is doing today, ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + '.'))),
    h('div.stats',
      stat('money', 'Money received, 30 days', rs(recent.reduce((a, o) => a + o.total, 0)), recent.length + ' paid orders'),
      stat('clock', 'Waiting for payment', D.orders.filter(o => o.status === 'new').length, 'orders not marked paid'),
      stat('truck', 'To send out', D.orders.filter(o => o.status === 'paid' || o.status === 'packed').length, 'paid, not shipped yet'),
      stat('eye', 'Visitors, 14 days', sum('visitors'), sum('views') + ' page views')),
    h('div.panel', panelTitle('eye', 'Visitors per day'), h('div.chart', st.map((d, i) => h('i', { style: `height:${((d.visitors || 0) / max) * 100}%`, title: `${days[i]}: ${d.visitors || 0}` }))), h('div.axis', h('span', days[0]), h('span', 'today'))),
    h('div.cols',
      list('orders', 'From visit to order, 14 days', [['Visitors', sum('visitors')], ['Added to cart', sum('cart')], ['Opened checkout', sum('checkout')], ['Placed an order', sum('order')]], ''),
      list('connect', 'Where visitors come from', top('refs'), 'No outside links yet.'),
      list('content', 'Most viewed pages', top('pages'), 'Nothing counted yet.'),
      list('bottle', 'Latest orders', D.orders.slice(0, 6).map(o => [o.customer.name + ', ' + o.customer.city, rs(o.total)]), 'No orders yet.')))
}

function orders(m, id) {
  const o = id && D.orders.find(x => x.id === id)
  if (o) return order(m, o)
  const body = h('tbody')
  const fill = () => {
    const q = filter.q.toLowerCase()
    const list = D.orders.filter(o => (filter.status === 'all' || o.status === filter.status) && (!q || [o.id, o.customer.name, o.customer.phone, o.customer.city].join(' ').toLowerCase().includes(q)))
    body.replaceChildren(...list.map(o => h('tr', { onclick: () => location.hash = 'orders/' + o.id }, h('td', h('a', { href: '#orders/' + o.id }, o.id), h('br'), h('small', when(o.created))), h('td', o.customer.name, h('br'), h('small', o.customer.phone)), h('td', o.customer.city), h('td', o.payment), h('td', rs(o.total)), h('td', tag(o.status)))))
    if (!list.length) body.append(h('tr', h('td', { colSpan: 6 }, empty(D.orders.length ? 'No order matches.' : 'No orders yet. They appear here as soon as a customer checks out.'))))
  }
  const sel = h('select', { style: 'width:auto', onchange: e => { filter.status = e.target.value; fill() } }, ['all', 'new', 'paid', 'packed', 'shipped', 'delivered', 'cancelled'].map(s => h('option', { value: s }, s === 'all' ? 'All orders' : nice(s))))
  sel.value = filter.status
  const alerts = 'Notification' in window && Notification.permission === 'default' ? h('button', { onclick: async () => { await Notification.requestPermission(); draw() } }, 'Turn on order alerts') : null
  m.append(title('Orders', D.orders.length + ' in total', alerts, h('input', { style: 'width:220px', placeholder: 'Search name, phone, number', value: filter.q, oninput: e => { filter.q = e.target.value; fill() } }), sel, h('button', { onclick: csv }, 'Download CSV')),
    h('p.note', D.orderEmail ? 'Every new order is also emailed to ' + D.orderEmail + '.' : h('a', { href: '#metasetup' }, 'No email yet: add yours under Notification email on the Meta setup page to get every order by email.')),
    canNotify() ? h('p.note', 'Order alerts are on for this device while the portal is open.') : null,
    h('div.panel.scroll', h('table', h('thead', h('tr', ['Order', 'Customer', 'City', 'Payment', 'Total', 'Status'].map(t => h('th', t)))), body)))
  fill()
}
function csv() {
  // a leading quote stops a spreadsheet from running a customer's text as a formula
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"' }
  const rows = [['Order', 'Date', 'Status', 'Name', 'Phone', 'Address', 'City', 'Items', 'Total', 'Payment', 'Courier', 'Tracking'],
    ...D.orders.map(o => [o.id, o.created, o.status, o.customer.name, o.customer.phone, o.customer.address, o.customer.city, o.items.map(i => `${i.qty}x ${i.name} ${i.size || ''}`).join('; '), o.total, o.payment, o.courier, o.tracking])]
  const a = h('a', { href: URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })), download: 'mobee-orders.csv' })
  a.click(); URL.revokeObjectURL(a.href)
}
function order(m, o) {
  const c = o.customer, field = (l, el, wide) => h('label.field' + (wide ? '.wide' : ''), h('span', l), el)
  const status = h('select', ['new', 'paid', 'packed', 'shipped', 'delivered', 'cancelled'].map(s => h('option', { value: s }, s === 'new' ? 'New, waiting for payment' : nice(s))))
  status.value = o.status
  const courier = h('input', { value: o.courier || '', placeholder: 'TCS, Leopards, M&P...' }), tracking = h('input', { value: o.tracking || '' }), payref = h('input', { value: o.payref || '', placeholder: 'Easypaisa / JazzCash transaction id' }), note = h('textarea', { value: o.note || '' })
  const phone = c.phone.replace(/\D/g, '').replace(/^0/, '92')
  const msg = () => `Assalam o alaikum ${c.name}, your Mobee Scents order ${o.id} (${rs(o.total)}) is ${({ new: 'waiting for payment', paid: 'confirmed, payment received', packed: 'packed', shipped: 'on the way', delivered: 'delivered', cancelled: 'cancelled' })[status.value]}.${tracking.value ? ` Courier: ${courier.value}, tracking: ${tracking.value}.` : ''} Track it: https://mobeescents.com/track?order=${o.id}`
  const save = async () => { const d = await act('order', { id: o.id, status: status.value, courier: courier.value, tracking: tracking.value, payref: payref.value, note: note.value }, 'Saved'); if (d) { if (d.metaSent) toast('Saved, and the sale was sent to Meta'); draw() } }
  m.append(title(o.id, when(o.created), h('a.btn', { href: '#orders' }, 'Back'), h('button.wa', { onclick: () => window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg())}`, '_blank', 'noopener') }, ic('chat'), 'WhatsApp customer'), h('button.primary', { onclick: save }, 'Save')),
    h('div.cols',
      h('div.panel', panelTitle('phone', 'Customer'), [['Name', c.name], ['Phone', c.phone], ['Address', c.address], ['City', c.city], ['Postal code', c.pincode], ['Pays by', o.payment]].map(([a, b]) => h('div.tr', h('small', a), h('div', b || '-')))),
      h('div.panel', panelTitle('bottle', 'Items'), o.items.map(i => h('div.tr', h('div.name', D.products.some(p => p.id === i.id) ? thumb(i.id) : ic('bottle'), `${i.qty} × ${i.name}${i.size ? ', ' + i.size + ' ml' : ''}`), h('b', rs(i.price * i.qty)))), h('div.tr', h('b', 'Total'), h('b', rs(o.total))))),
    h('div.panel', { style: 'margin-top:16px' }, panelTitle('truck', 'Status and tracking'), h('p.note', 'The customer sees the status and tracking number on the Track order page.'),
      h('div.form', field('Status', status), field('Payment transaction id', payref), field('Courier', courier), field('Tracking number', tracking), field('Your note (only you see it)', note, true))),
    h('button.danger', { onclick: async () => { if (confirm('Delete order ' + o.id + ' for good?')) { if (await act('order', { id: o.id, delete: true }, 'Order deleted')) location.hash = 'orders' } } }, 'Delete this order'))
}

function editReview(panel, r, field, send) {
  const name = h('input', { value: r.name }), city = h('input', { value: r.city || '' }), text = h('textarea', { rows: 4 }), rating = h('select', [5, 4, 3, 2, 1].map(n => h('option', { value: n }, n + ' stars')))
  const prod = h('select', D.products.map(p => h('option', { value: p.id }, p.name)))
  text.value = r.text; rating.value = String(r.rating); prod.value = r.product
  panel.replaceChildren(panelTitle('chat', 'Edit review'), h('div.form', field('Customer name', name), field('City', city), field('Perfume', prod), field('Stars', rating), field('Their words', text, true)),
    h('p.row', h('button.primary', { onclick: () => send({ do: 'edit', key: r.key, name: name.value, city: city.value, product: prod.value, rating: rating.value, text: text.value }) }, 'Save changes'), h('button', { onclick: () => draw() }, 'Cancel')))
}
function reviews(m) {
  const field = (l, el, wide) => h('label.field' + (wide ? '.wide' : ''), h('span', l), el)
  const prod = h('select', h('option', { value: '' }, 'Choose perfume'), D.products.map(p => h('option', { value: p.id }, p.name)))
  const name = h('input'), city = h('input'), rating = h('select', [5, 4, 3, 2, 1].map(n => h('option', { value: n }, n + ' stars'))), text = h('textarea')
  const send = async body => { if (await act('review', body, 'Done')) draw() }
  m.append(title('Reviews', 'Only approved reviews show on the website'),
    h('div.panel', panelTitle('chat', 'Add a review a customer sent you'), h('p.note', 'Use the words of a real customer, for example from a WhatsApp message. Made-up reviews mislead buyers and can get ad accounts banned.'),
      h('div.form', field('Customer name', name), field('City', city), field('Perfume', prod), field('Stars', rating), field('Their words', text, true)),
      h('p', h('button.primary', { onclick: () => send({ do: 'add', name: name.value, city: city.value, product: prod.value, rating: rating.value, text: text.value }) }, 'Publish review'))),
    D.reviews.length ? D.reviews.map(r => h('div.panel', h('div.row', h('b', r.name), h('span.stars', '★'.repeat(r.rating)), h('small', [r.city, r.product, when(r.created)].filter(Boolean).join('  |  ')), tag(r.status === 'approved' ? 'approved' : 'pending')),
      h('p', r.text), h('div.row', h('button', { onclick: ev => editReview(ev.target.closest('.panel'), r, field, send) }, 'Edit'), r.status === 'approved' ? h('button', { onclick: () => send({ do: 'hide', key: r.key }) }, 'Hide') : h('button.primary', { onclick: () => send({ do: 'approve', key: r.key }) }, 'Approve'),
        h('button.danger', { onclick: () => confirm('Delete this review?') && send({ do: 'delete', key: r.key }) }, 'Delete')))) : h('div.panel', empty('No reviews yet.', 'reviews')))
}

function products(m, id) {
  const field = (l, el, wide) => h('label.field' + (wide ? '.wide' : ''), h('span', l), el)
  const p = id && D.products.find(x => x.id === id)
  if (p) {
    const inp = (k, type) => h('input', { value: p[k] ?? '', type: type || 'text' }), area = k => h('textarea', { value: p[k] ?? '' })
    const f = { name: inp('name'), tagline: inp('tagline'), price: inp('price', 'number'), price30: inp('price30', 'number'), t10: inp('t10', 'number'), t5: inp('t5', 'number'), badge: inp('badge'), family: inp('family'), gender: h('select', ['Men', 'Women', 'Unisex'].map(g => h('option', g))), story: area('story'), wear: area('wear'),
      top: h('input', { value: (p.top || []).join(', ') }), heart: h('input', { value: (p.heart || []).join(', ') }), base: h('input', { value: (p.base || []).join(', ') }), hidden: h('input', { type: 'checkbox', checked: !!p.hidden }) }
    f.gender.value = p.gender
    const save = async () => { const fields = Object.fromEntries(Object.entries(f).map(([k, e]) => [k, k === 'hidden' ? e.checked : ['top', 'heart', 'base'].includes(k) ? e.value.split(',').map(s => s.trim()).filter(Boolean) : e.value])); if (await act('catalog', { product: p.id, fields }, 'Saved. The website shows it now.')) draw() }
    m.append(title(p.name, 'Product', h('a.btn', { href: '#products' }, 'Back'), h('a.btn', { href: '/product/' + p.id, target: '_blank' }, 'View'), h('button.primary', { onclick: save }, 'Save')),
      h('div.panel', h('div.form', field('Name', f.name), field('Short line', f.tagline), field('50 ml price (Rs.)', f.price), field('30 ml price (Rs.)', f.price30), field('10 ml tester (Rs.)', f.t10), field('5 ml tester (Rs.)', f.t5), field('Badge', f.badge), field('Family (Fresh, Woody, Oriental, Musk)', f.family), field('For', f.gender),
        h('label.row', f.hidden, 'Hide from the shop'), field('Description', f.story, true), field('When to wear it', f.wear, true), field('Top notes (commas)', f.top, true), field('Heart notes', f.heart, true), field('Base notes', f.base, true))),
      h('p.note', 'Photos are changed on the Pictures page: search for ' + p.id + '.'),
      h('button.danger', { onclick: async () => { if (confirm('Go back to the original details of this perfume?') && await act('catalog', { product: p.id, reset: true }, 'Restored')) draw() } }, 'Restore original'))
    return
  }
  const active = h('input', { type: 'checkbox', checked: !!D.sale.active }), pct = h('input', { type: 'number', value: D.sale.percent, min: 0, max: 90 }), label = h('input', { value: D.sale.label || '' })
  m.append(title('Perfumes and sale', D.products.length + ' perfumes'),
    h('div.panel', panelTitle('money', 'Sale on the whole shop'), h('div.form', h('label.row', active, 'Sale is on'), field('Percent off', pct), field('Sale name', label, true)), h('p', h('button.primary', { onclick: () => act('catalog', { sale: { active: active.checked, percent: pct.value, label: label.value } }, 'Sale saved') }, 'Save sale'))),
    h('div.panel', panelTitle('drop', 'Tester packs'), D.boxes.map(b => { const price = h('input', { type: 'number', value: b.price, style: 'width:120px' }); return h('div.tr', h('span', b.name), h('span.row', price, h('button', { onclick: () => act('catalog', { box: b.id, price: price.value }, 'Saved') }, 'Save'))) })),
    h('div.panel.scroll', h('table', h('thead', h('tr', ['Perfume', 'For', '50 ml', '30 ml', 'Testers', ''].map(t => h('th', t)))), h('tbody', D.products.map(p => h('tr', { onclick: () => location.hash = 'products/' + p.id }, h('td', h('div.name', thumb(p.id), h('a', { href: '#products/' + p.id }, p.name))), h('td', p.gender), h('td', rs(p.price)), h('td', rs(p.price30)), h('td', `${rs(p.t5)} / ${rs(p.t10)}`), h('td', p.hidden ? tag('cancelled') : '')))))))
}

// ---- website content: every section of defaults, with the saved changes on top ----
const SECTIONS = { general: 'Phone, address, footer', payment: 'Payment numbers', ticker: 'Top moving bar', slides: 'Home slider', home: 'Home page', about: 'About page and story', trust: 'Trust block (25 + 25 ml)', making: 'How it is made', steps: 'Buying steps', faq: 'Questions and answers', shop: 'Shop page', reserve: 'Reserve page', testers: 'Testers page', custom: 'Customize page', contact: 'Contact page', product: 'Product page', collections: 'Collection pages', blog: 'Blog articles' }
const SECTION_ICON = { general: 'phone', payment: 'money', ticker: 'connect', slides: 'pictures', home: 'home', about: 'content', trust: 'security', making: 'drop', steps: 'orders', faq: 'chat', shop: 'bottle', reserve: 'reviews', testers: 'drop', custom: 'bottle', contact: 'phone', product: 'bottle', collections: 'dashboard', blog: 'content' }
const TUPLES = { picks: ['Perfume id', 'Line under it'], perfumes: ['Perfume id', 'Line under it'], steps: ['Title', 'Text'], making: ['Title', 'Text'], faq: ['Question', 'Answer'], points: ['Title', 'Text'], parts: ['Title', 'Text'], body: ['Heading', 'Text'] }
const LOCKED = ['collections', 'about.seo', 'contact.seo']
const merged = (base, over) => {
  if (over === undefined) return structuredClone(base)
  if (Array.isArray(over)) return over.map((v, i) => Array.isArray(base) && base[i] !== undefined ? merged(base[i], v) : structuredClone(v))
  if (over && typeof over === 'object') { const o = structuredClone(base || {}); for (const k in over) o[k] = merged(base?.[k], over[k]); return o }
  return over
}
const blank = v => Array.isArray(v) ? v.map(blank) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)])) : typeof v === 'number' ? 0 : ''
// an editor for any value; `set` writes the new value back into its parent
function editor(value, set, name, path) {
  const label = /^\d+$/.test(name) ? '' : nice(name)
  if (value === null || typeof value !== 'object') {
    const long = typeof value === 'string' && (value.length > 60 || value.includes('\n'))
    const e = h(long ? 'textarea' : 'input', { value: value ?? '', type: typeof value === 'number' ? 'number' : 'text', oninput: ev => set(typeof value === 'number' ? Number(ev.target.value) : ev.target.value) })
    if (!long && typeof value !== 'string' && typeof value !== 'number') e.value = String(value)
    return h('label.field' + (long ? '.wide' : ''), h('span', label || 'Text'), e)
  }
  if (Array.isArray(value)) {
    const box = h('div.group', label ? h('h3', label) : null), tuple = TUPLES[name]
    // short fixed pairs, such as a question and its answer
    if (value.every(x => typeof x === 'string') && /^\d+$/.test(name)) {
      const names = TUPLES[path.split('.').slice(-2)[0]] || []
      return h('div.form', value.map((x, i) => editor(x, v => value[i] = v, names[i] || String(i), path + '.' + i)).map((el, i) => { const s = el.querySelector('span'); if (names[i]) s.textContent = names[i]; return el }))
    }
    const list = h('div')
    const fill = () => list.replaceChildren(...value.map((x, i) => h('div.item', h('div.row', h('small', (label || 'Item') + ' ' + (i + 1)), LOCKED.includes(path) ? null : h('span.row',
      h('button', { type: 'button', title: 'Move up', disabled: !i, onclick: () => { value.splice(i - 1, 0, value.splice(i, 1)[0]); fill() } }, '↑'),
      h('button.danger', { type: 'button', onclick: () => { value.splice(i, 1); fill() } }, 'Remove'))), editor(x, v => value[i] = v, String(i), path + '.' + i))))
    fill()
    box.append(list, LOCKED.includes(path) || !value.length ? '' : h('button', { type: 'button', onclick: () => { value.push(blank(value[value.length - 1])); fill() } }, 'Add ' + (tuple ? tuple[0].toLowerCase() : 'another')))
    return box
  }
  const form = h('div.form', Object.keys(value).map(k => editor(value[k], v => value[k] = v, k, path ? path + '.' + k : k)))
  return label ? h('div.group', h('h3', label), form) : form
}
function content(m, section) {
  if (!SECTIONS[section]) {
    m.append(title('Website content', 'Pick a part of the website. Changes show as soon as you save.'),
      h('div.stats', Object.entries(SECTIONS).map(([k, l]) => h('a.stat', { href: '#content/' + k }, badge(SECTION_ICON[k]), h('b', l), h('small', D.content[k] ? 'Changed by you' : 'Original')))))
    return
  }
  const value = merged(defaults[section], D.content[section]), holder = { v: value }
  const save = async () => { if (await act('content', { section, value: holder.v }, 'Saved. Reload the website to see it.')) draw() }
  const reset = async () => { if (confirm('Throw away your changes in this section and use the original words?') && await act('content', { section, reset: true }, 'Original restored')) draw() }
  const wrap = Array.isArray(value) ? editor(value, v => holder.v = v, section, section) : editor(value, v => holder.v = v, '0', section)
  m.append(title(SECTIONS[section], section === 'blog' ? 'A new article needs its own slug (the end of its web address), for example oud-guide.' : null, h('a.btn', { href: '#content' }, 'Back'), h('button', { onclick: reset }, 'Restore original'), h('button.primary', { onclick: save }, 'Save')),
    h('div.panel', wrap))
}

async function pictures(m) {
  const grid = h('div.pics'), search = h('input', { style: 'width:240px', placeholder: 'Search: banners, slides, creed...' }), pick = h('select', { style: 'width:auto' })
  m.append(title('Pictures', 'Replace any picture on the website. The new one is cropped to the same shape.', search, pick),
    h('p.note', 'A banner has two files: name.webp for computers and name-m.webp for phones. Change both. Visitors who saw the old picture may need a refresh.'), grid)
  let list
  try { list = (await api('pictures')).pictures } catch (e) { toast(e.message, true); return }
  const folder = p => p.split('/').length > 2 ? p.split('/')[1] : 'bottles'
  pick.append(h('option', { value: '' }, 'All folders'), ...[...new Set(list.map(x => folder(x.path)))].sort().map(f => h('option', f)))
  pick.value = 'banners'
  const send = async body => { try { list = (await api('picture', body)).pictures; fill(); toast('Picture updated') } catch (e) { toast(e.message, true) } }
  const fill = () => {
    const q = search.value.toLowerCase()
    grid.replaceChildren(...list.filter(x => (!pick.value || folder(x.path) === pick.value) && x.path.toLowerCase().includes(q)).slice(0, 120).map(x => {
      const file = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', onchange: e => { const f = new FormData(); f.append('path', x.path); f.append('file', e.target.files[0]); send(f) } })
      return h('div.pic' + (x.changed ? '.changed' : ''), h('img', { loading: 'lazy', alt: x.path, src: (x.changed ? '/uploads/override/' + x.path + '?t=' + x.changed : '/' + x.path) }), h('small', x.path.slice(4)),
        h('div.row', h('label.btn', 'Replace', file), x.changed ? h('button', { onclick: () => send({ path: x.path, restore: true }) }, 'Original') : null))
    }))
  }
  search.oninput = pick.onchange = fill
  fill()
}

function connect(m) {
  const F = [
    ['Meta (Facebook and Instagram)', 'Events Manager, then your dataset: copy the Pixel ID. Under Settings you can create a Conversions API access token, so a sale is reported when you mark an order paid.', [['metaPixel', 'Pixel ID'], ['metaCapiToken', D.hasCapiToken ? 'Conversions API token (saved, write only to change it)' : 'Conversions API token'], ['metaTestCode', 'Test event code (only while testing)']]],
    ['Google', 'Analytics: Admin, Data streams, Measurement ID. Google Ads: the conversion ID and label of your order conversion.', [['ga4', 'Analytics ID (G-...)'], ['gtm', 'Tag Manager ID (GTM-...)'], ['googleAds', 'Google Ads ID (AW-...)'], ['googleAdsLabel', 'Ads conversion label']]],
    ['TikTok and Microsoft Clarity', 'Clarity is free and records how visitors move around the site.', [['tiktok', 'TikTok pixel ID'], ['clarity', 'Clarity project ID']]],
  ]
  const inputs = {}, verify = h('input', { placeholder: 'google1234abcd5678ef90.html' })
  const save = async body => { if (await act('settings', body, 'Saved')) { if (body.metaCapiToken) D.hasCapiToken = true; draw() } }
  m.append(title('Connect and tracking', 'Paste the IDs from your own accounts. The website starts sending visits, cart adds and orders to them.', h('button.primary', { onclick: () => {
      const body = Object.fromEntries(Object.entries(inputs).map(([k, e]) => [k, e.value.trim()]))
      if (!body.metaCapiToken) delete body.metaCapiToken
      save({ ...body, verifyFile: verify.value.trim() })
    } }, 'Save')),
    F.map(([t, help, list]) => h('div.panel', panelTitle('connect', t), h('p.note', help), h('div.form', list.map(([k, l]) => { inputs[k] = h('input', { value: D.settings[k] || '', type: k === 'metaCapiToken' ? 'password' : 'text', autocomplete: 'off' }); return h('label.field', h('span', l), inputs[k]) })))),
    D.hasCapiToken ? h('p', h('button.danger', { onclick: () => confirm('Remove the saved Meta token?') && save({ metaCapiToken: '' }).then(() => { D.hasCapiToken = false; draw() }) }, 'Remove Meta token')) : null,
    h('div.panel', panelTitle('security', 'Verify your domain (Google Search Console or Meta)'), h('p.note', 'Choose the "HTML file" method there, then write the file name it shows. The file is created for you; then press Verify on their page.'), verify))
}

function security(m) {
  const a = h('input', { type: 'password', autocomplete: 'new-password' }), b = h('input', { type: 'password', autocomplete: 'new-password' })
  m.append(title('Security'),
    h('div.panel', panelTitle('security', 'Change password'), h('div.form', h('label.field', h('span', 'New password (10 characters or more)'), withEye(a)), h('label.field', h('span', 'Write it again'), withEye(b))),
      h('p', h('button.primary', { onclick: async () => { if (a.value !== b.value) return toast('The two do not match', true); try { await api('password', { password: a.value }); a.value = b.value = ''; toast('Password changed') } catch (e) { toast(e.message, true) } } }, 'Change password'))),
    h('p.note', 'Five wrong tries lock sign-in for 15 minutes. Sign out on shared computers.'))
}

boot()
