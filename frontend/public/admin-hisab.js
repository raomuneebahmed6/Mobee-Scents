// Hisab: vendor bills, cost of every perfume, website and WhatsApp orders, profit, and the two partners' 50/50 money.
let H = null, hTab = 'report', hMonth = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' }).slice(0, 7), hBill = null, hOrder = null, hPay = ''
const PARTNERS = { aman: 'Amman', muneeb: 'Muneeb' }
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' })
const pName = id => D.products.find(p => p.id === id)?.name || id
const money2 = n => rs(Math.round(n || 0))
const onHisab = () => /^#(hisab|aman|muneeb)/.test(location.hash)

async function hLoad(a = 'cost', body, done) {
  try {
    if (body instanceof FormData) body.set('month', hMonth)
    else if (body) body = { month: hMonth, ...body }
    const d = await api(a, body)
    H = d; hMonth = d.month
    if (d.open) hBill = structuredClone(d.bills.find(b => b.id === d.open) || null)
    else if (a === 'cost_save' || a === 'cost_delete') hBill = null
    if (a === 'cost_order' || a === 'cost_delete') hOrder = null
    if (a === 'cost_pay') hPay = ''
    if (done) toast(done)
    hDraw(); return d
  } catch (e) { toast(e.message, true) }
}
// fresh numbers each time one of these pages is opened again. Checked while drawing, so it does
// not matter whether this file or the portal hears about the page change first.
let hAt = ''
function hFresh() { const at = location.hash.split('/')[0]; if (at !== hAt) { hAt = at; H = null; hBill = null; hOrder = null; hPay = '' } }
window.addEventListener('hashchange', () => { if (!onHisab()) hAt = '' })
function hDraw() { if (onHisab()) draw() }

function hisab(m) {
  hFresh()
  if (!H) { m.append(title('Hisab', 'Loading...')); return void hLoad('cost&month=' + hMonth) }
  const tabs = [['report', 'Summary and 50/50'], ['bills', 'Vendor bills'], ['costs', 'Perfume costs'], ['settings', 'Settings']]
  m.append(title('Hisab', 'What every bottle costs, what you earned, and each partner\'s share.'),
    h('div.htabs', tabs.map(([k, l]) => h('button' + (hTab === k ? '.primary' : ''), { type: 'button', onclick: () => { hTab = k; hBill = null; draw() } }, l))))
  ;({ report: hReport, bills: hBills, costs: hCosts, settings: hSettings }[hTab] || hReport)(m)
}
const aman = m => partnerPage(m, 'aman'), muneeb = m => partnerPage(m, 'muneeb')

function hTable(head, rows, none) {
  if (!rows.length) return empty(none)
  return h('div.scroll', h('table.htable', h('thead', h('tr', head.map(t => h('th', t)))), h('tbody', rows.map(r => h('tr', r.map((c, i) => h('td', { 'data-l': head[i] }, c)))))))
}
const field = (label, input) => h('label.hfield', h('span', label), input)
const num = (v, onchange) => h('input', { type: 'number', min: 0, step: 'any', value: v || '', inputMode: 'decimal', oninput: e => onchange(+e.target.value || 0) })
const txt = (v, onchange, type = 'text') => h('input', { type, value: v || '', oninput: e => onchange(e.target.value) })
function pick(options, value, onchange) {
  const s = h('select', { onchange: e => onchange(e.target.value) }, options.map(([v, l]) => h('option', { value: v }, l)))
  s.value = String(value ?? ''); return s
}
const month = () => h('div.row.hmonth', h('span', 'Month'), h('input', { type: 'month', value: H.month, onchange: e => e.target.value && hLoad('cost&month=' + e.target.value) }))
const stat = (i, l, v, n) => h('div.stat', badge(i), h('small', l), h('b', v), h('small', n))
const button = (label, onclick, main) => h('button' + (main ? '.primary' : ''), { type: 'button', onclick }, label)
const partnerPick = (value, onchange) => pick(Object.entries(PARTNERS), value, onchange)
const perfumes = () => [['', 'Choose perfume'], ...[...D.products].sort((a, b) => a.name.localeCompare(b.name)).map(p => [p.id, p.name])]

function hReport(m) {
  const r = H.report, half = r.profit / 2
  m.append(month(),
    r.missing.length ? h('div.panel.hwarn', h('h3', 'This profit is not complete yet'), h('p', 'No bill cost is saved for: ' + r.missing.join(', ') + '. Add the vendor bill for these and the profit will correct itself.')) : null,
    h('div.stats',
      stat('money', 'Sales', money2(r.revenue), `${r.orders} orders: website ${money2(r.website)}, WhatsApp ${money2(r.manual)}`),
      stat('drop', 'Cost of bottles sold', money2(r.cogs), 'from your vendor bills'),
      stat('truck', 'Courier and other spending', money2(r.courier + r.expenses), `courier ${money2(r.courier)}, other ${money2(r.expenses)}`),
      stat('money', r.profit < 0 ? 'Loss' : 'Profit', money2(Math.abs(r.profit)), `Amman ${money2(Math.abs(half))}, Muneeb ${money2(Math.abs(half))}`)),
    hShares(), hDue(),
    h('div.panel', panelTitle('bottle', 'Sold this month'), hTable(['Item', 'Sold', 'Sales', 'Cost', 'Earned'],
      r.rows.map(x => [x.name, x.qty, money2(x.revenue), x.complete ? money2(x.cost) : 'cost missing', x.complete ? money2(x.revenue - x.cost) : '-']),
      'Nothing sold in this month yet. Website orders appear here once you mark them paid.')),
    hSpending())
}

// the partners' money since the start, and the one payment that makes it 50/50 again
function hShares() {
  const P = H.partners, e = P.each, loose = P.loose
  const row = (label, k, minus) => [label, ...Object.keys(PARTNERS).map(p => (minus && e[p][k] ? '- ' : '') + money2(e[p][k]))]
  const t = { date: today(), from: P.from, amount: P.owes, note: '' }
  return h('div.panel', panelTitle('team', '50/50 between Amman and Muneeb'),
    h('p.hbig', P.owes ? `${PARTNERS[P.from]} has to give ${PARTNERS[P.from === 'aman' ? 'muneeb' : 'aman']} ${money2(P.owes)}` : 'Both are even. Nobody owes anything.'),
    h('p', 'Counted from the start: money each one received, minus what each one paid from their pocket.'),
    loose.website || loose.bills ? h('p.bad', [loose.website ? `Website money ${money2(loose.website)} is not counted: choose who receives it in Settings.` : '', loose.bills ? `Vendor bills of ${money2(loose.bills)} have no "Paid by": open them and choose.` : ''].join(' ')) : null,
    hTable(['', 'Amman', 'Muneeb'], [row('Money received', 'received'), row('Vendor bills paid', 'bills', true), row('Courier paid', 'courier', true), row('Other spending', 'expenses', true), row('Given to partner', 'sent', true), row('Got from partner', 'got'), ['Cash with each (minus: from own pocket)', money2(e.aman.holds), money2(e.muneeb.holds)]], ''),
    h('form.hform', { onsubmit: ev => { ev.preventDefault(); hLoad('cost_transfer', t, 'Saved') } },
      field('Date', txt(t.date, v => t.date = v, 'date')), field('Who paid the other', partnerPick(t.from, v => t.from = v)), field('Amount Rs.', num(t.amount, v => t.amount = v)), field('Note', txt('', v => t.note = v)),
      h('button', 'Record this payment')),
    H.transfers.length ? hTable(['Date', 'From', 'To', 'Amount', 'Note', ''], H.transfers.map(x => [x.date, PARTNERS[x.from], PARTNERS[x.from === 'aman' ? 'muneeb' : 'aman'], money2(x.amount), x.note || '-', hRemove('transfers', x.id)]), '') : null)
}

// customers who still have to pay
function hDue(who) {
  const list = H.sales.filter(s => s.due > 0 && (!who || s.by === who))
  const web = !who || H.settings.webTo === who ? H.webUnpaid : []
  const total = list.reduce((a, s) => a + s.due, 0) + web.reduce((a, s) => a + s.total, 0)
  return h('div.panel', panelTitle('money', 'Payments still to come: ' + money2(total)),
    hTable(['Date', 'Customer', 'Order', 'Total', 'Still to get', ''], [
      ...list.map(s => [s.date, `${s.customer || '-'} ${s.phone}`, (who ? '' : PARTNERS[s.by] + ': ') + orderText(s), money2(s.total), h('b', money2(s.due)), hPay === s.id ? payForm(s) : button('Money received', () => { hPay = s.id; draw() })]),
      ...web.map(o => [o.date, `${o.customer} ${o.phone}`, 'Website ' + o.id, money2(o.total), h('b', money2(o.total)), h('a.btn', { href: '#orders' }, 'Open orders')])],
      'Nothing is pending.'))
}
const orderText = s => s.items.map(i => `${i.qty} x ${pName(i.product)} ${i.size} ml`).join(', ')
function payForm(s) {
  const p = { id: s.id, date: today(), amount: s.due, to: 'aman', method: 'Easypaisa' }
  return h('form.hpay', { onsubmit: e => { e.preventDefault(); hLoad('cost_pay', p, 'Payment saved') } },
    txt(p.date, v => p.date = v, 'date'), num(p.amount, v => p.amount = v), partnerPick(p.to, v => p.to = v),
    pick(['Easypaisa', 'JazzCash', 'Bank', 'Cash'].map(x => [x, x]), p.method, v => p.method = v),
    h('button.primary', 'Save'), button('Cancel', () => { hPay = ''; draw() }))
}

function hSpending(who) {
  const e = { date: today(), label: '', amount: 0, by: who || 'aman' }
  const list = H.expenses.filter(x => !who || x.by === who)
  return h('div.panel', panelTitle('money', 'Other spending this month'),
    h('form.hform', { onsubmit: ev => { ev.preventDefault(); hLoad('cost_expense', e, 'Saved') } },
      field('Date', txt(e.date, v => e.date = v, 'date')), field('What for (ads, packing, labels)', txt('', v => e.label = v)), field('Amount Rs.', num(0, v => e.amount = v)),
      who ? null : field('Who paid', partnerPick(e.by, v => e.by = v)), h('button.primary', 'Add')),
    hTable(['Date', 'What for', 'Amount', 'Paid by', ''], list.map(x => [x.date, x.label, money2(x.amount), PARTNERS[x.by], hRemove('expenses', x.id)]), 'No other spending added.'))
}

const blankOrder = who => ({ id: '', date: today(), by: who, customer: '', phone: '', address: '', items: [{ product: '', size: 50, qty: 1 }], total: 0, courier: H.settings.courier || 0, status: 'pending', note: '', paidNow: 0, paidTo: 'aman', method: 'Easypaisa', files: [], added: [], text: '' })
const listPriceOf = i => { const p = D.products.find(x => x.id === i.product); return p ? Math.round(({ 50: p.price, 30: p.price30, 10: p.t10, 5: p.t5 }[i.size] || 0) * (1 - (D.sale?.percent || 0) / 100)) : 0 }

function partnerPage(m, who) {
  hFresh()
  const name = PARTNERS[who]
  if (!H) { m.append(title(name, 'Loading...')); return void hLoad('cost&month=' + hMonth) }
  if (hOrder) return orderForm(m)
  const mine = H.sales.filter(s => s.by === who), inMonth = mine.filter(s => s.date.startsWith(H.month) && s.status !== 'cancelled')
  const P = H.partners
  m.append(title(name, `Orders ${name} takes by hand, and the money for them.`, button('Add order', () => { hOrder = blankOrder(who); draw() }, true)),
    month(),
    h('div.stats',
      stat('orders', 'Orders this month', String(inMonth.length), money2(inMonth.reduce((a, s) => a + s.total, 0))),
      stat('money', 'Still to get from customers', money2(mine.reduce((a, s) => a + s.due, 0)), mine.filter(s => s.due > 0).length + ' orders'),
      stat('money', P.each[who].holds < 0 ? name + ' spent from own pocket' : name + ' should be holding', money2(Math.abs(P.each[who].holds)), 'received minus paid, from the start'),
      stat('team', '50/50', money2(P.owes), P.owes ? (P.from === who ? `${name} has to give` : `${name} has to get`) : 'even')),
    hDue(who),
    h('div.panel', panelTitle('orders', `${name}'s orders of ${H.month}`), hTable(['Date', 'Customer', 'Order', 'Total', 'Received', 'State', ''],
      mine.filter(s => s.date.startsWith(H.month)).map(s => [s.date, `${s.customer || '-'} ${s.phone}`, orderText(s), money2(s.total), s.due ? `${money2(s.paid)}, ${money2(s.due)} pending` : money2(s.paid), h('span.tag.' + (s.status === 'cancelled' ? 'cancelled' : s.status === 'delivered' ? 'paid' : 'new'), s.status),
        button('Open', () => { hOrder = { ...structuredClone(s), paidNow: 0, paidTo: 'aman', method: 'Easypaisa', added: [], text: '' }; draw() })]),
      'No orders added for this month.')),
    hSpending(who))
}

function orderForm(m) {
  const o = hOrder
  const addFiles = h('input', { type: 'file', accept: 'image/*,application/pdf', multiple: true, hidden: true, onchange: async e => { for (const f of e.target.files) o.added.push(await shrink(f)); draw() } })
  const send = (a, form, done) => { o.added.forEach(f => form.append('files[]', f)); return hLoad(a, form, done) }
  const read = async () => {
    toast('Reading. This can take a minute...')
    const form = new FormData(); form.append('text', o.text)
    const d = await send('cost_scan', form)
    const x = d?.draft; if (!x || hOrder !== o) return
    for (const k of ['customer', 'phone', 'address', 'note']) if (x[k]) o[k] = x[k]
    if (/^\d{4}-\d\d-\d\d$/.test(x.date)) o.date = x.date
    const items = (x.items || []).map(i => ({ product: D.products.some(p => p.id === i.product) ? i.product : '', size: [5, 10, 30, 50].includes(i.size) ? i.size : 50, qty: i.qty || 1 }))
    if (items.length) o.items = items
    if (x.total) o.total = x.total
    if (x.courier) o.courier = x.courier
    if (x.paid) o.paidNow = x.paid
    if (['Easypaisa', 'JazzCash', 'Bank', 'Cash'].includes(x.method)) o.method = x.method
    draw(); toast('Check every box, then press Save order')
  }
  // pasted chat or notes: fills the boxes, free and without any key
  const fill = () => {
    const x = mobeeText.order(o.text, D.products)
    if (!x.items.length && !x.phone && !x.total) return toast('Nothing to fill from this text. Write lines like: Name: Ali, Sauvage 30ml 2, Total 2700', true)
    for (const k of ['customer', 'phone', 'address', 'date', 'total', 'courier', 'method']) if (x[k]) o[k] = x[k]
    if (x.items.length) o.items = x.items
    if (x.paid) o.paidNow = x.paid
    if (!x.total) o.total = o.items.reduce((a, i) => a + listPriceOf(i) * i.qty, 0) || o.total
    const check = [x.total ? '' : 'Total price list se lagaya hai.', x.unread.length ? 'Ye lines form mein nahi gayin: ' + x.unread.join(' | ') : ''].filter(Boolean).join(' ')
    if (check) o.note = (o.note ? o.note + ' | ' : '') + check.slice(0, 600)
    draw(); toast('Filled in. Check every box, then press Save order')
  }
  const suggest = () => { const t = o.items.reduce((a, i) => a + listPriceOf(i) * i.qty, 0); if (t) { o.total = t; total.value = t } }
  const total = num(o.total, v => o.total = v)
  const line = (i, k) => h('div.hline', h('div.hgrid',
    field('Perfume', pick(perfumes(), i.product, v => { i.product = v; suggest() })),
    field('Size', pick([[50, '50 ml'], [30, '30 ml'], [10, '10 ml'], [5, '5 ml']], i.size, v => { i.size = +v; suggest() })),
    field('Bottles', num(i.qty, v => { i.qty = Math.round(v) || 1; suggest() })),
    field('Oil ml in each (empty = usual)', num(i.oilMl, v => i.oilMl = v))),
    o.items.length > 1 ? button('Remove', () => { o.items.splice(k, 1); draw() }) : null)
  const save = e => {
    e.preventDefault()
    const { added, text, files, payments, ...order } = o
    const form = new FormData(); form.append('order', JSON.stringify(order))
    send('cost_order', form, 'Order saved')
  }
  m.append(
    h('div.row', button('Back', () => { hOrder = null; draw() })),
    h('div.panel', panelTitle('phone', 'Screenshots of the chat and payment'),
      h('p', H.hasKey ? 'Paste the chat and press Fill from text, or add screenshots and press Read for me. Check what was filled in before saving.' : 'Paste the chat and press Fill from text. Screenshots are kept with the order; to have them read too, add the free key in Hisab, Settings.'),
      o.files.length ? h('div.row', o.files.map((f, n) => h('a.btn', { href: `/api/admin.php?a=cost_file&order=${o.id}&n=${n}`, target: '_blank', rel: 'noreferrer' }, 'Saved file ' + (n + 1)))) : null,
      o.added.length ? h('p', o.added.length + ' file(s) ready to be saved with this order.') : null,
      h('textarea', { rows: 3, placeholder: 'Or paste the chat text or your notes here', oninput: e => o.text = e.target.value }, o.text),
      h('div.row', button('Fill from text', fill, true), button('Choose screenshots', () => addFiles.click()), H.hasKey ? button('Read for me', read, true) : null, addFiles)),
    h('form', { onsubmit: save },
      h('div.panel', panelTitle('team', 'Customer'), h('div.hgrid',
        field('Order date', txt(o.date, v => o.date = v, 'date')), field('Taken by', partnerPick(o.by, v => { o.by = v })),
        field('Name', txt(o.customer, v => o.customer = v)), field('Phone', txt(o.phone, v => o.phone = v, 'tel')), field('Address', txt(o.address, v => o.address = v)),
        field('Parcel', pick([['pending', 'Not sent yet'], ['sent', 'Sent'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled or returned']], o.status, v => o.status = v)))),
      h('div.panel', panelTitle('bottle', 'Perfumes'), o.items.map(line), button('Add a perfume', () => { o.items.push({ product: '', size: 50, qty: 1 }); draw() })),
      h('div.panel', panelTitle('money', 'Money'), h('div.hgrid',
        field('Order total Rs.', total), field('Courier you pay Rs.', num(o.courier, v => o.courier = v)),
        field(o.id ? 'New payment to add Rs.' : 'Received so far Rs.', num(o.paidNow, v => o.paidNow = v)),
        field('Received by', partnerPick(o.paidTo, v => o.paidTo = v)),
        field('How', pick(['Easypaisa', 'JazzCash', 'Bank', 'Cash'].map(x => [x, x]), o.method, v => o.method = v))),
        o.payments?.length ? hTable(['Date', 'Amount', 'Received by', 'How', ''], o.payments.map(p => [p.date, money2(p.amount), PARTNERS[p.to], p.method || '-',
          button('Remove', () => confirm('Remove this payment?') && hLoad('cost_unpay', { id: o.id, payment: p.id }, 'Removed').then(d => { if (d) { o.payments = d.sales.find(s => s.id === o.id).payments; draw() } }))]), '') : null,
        field('Note', txt(o.note, v => o.note = v))),
      h('div.panel.hsave', h('span', o.payments ? 'Received before: ' + money2(o.payments.reduce((a, p) => a + p.amount, 0)) : ''), h('div.row',
        h('button.primary', 'Save order'),
        o.id ? button('Delete order', () => confirm('Delete this order, its payments and screenshots? This cannot be undone.') && hLoad('cost_delete', { kind: 'sales', id: o.id }, 'Deleted')) : null))))
}

const hRemove = (kind, id) => h('button', { type: 'button', onclick: () => confirm('Delete this entry? This cannot be undone.') && hLoad('cost_delete', { kind, id }, 'Deleted') }, 'Delete')

// phone photos are large: make them smaller before sending, keeping the writing readable
async function shrink(file) {
  if (!file.type.startsWith('image/')) return file
  try {
    const img = await createImageBitmap(file), k = Math.min(1, 2000 / Math.max(img.width, img.height))
    const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    const blob = await new Promise(done => c.toBlob(done, 'image/jpeg', .88))
    return blob ? new File([blob], 'bill.jpg', { type: 'image/jpeg' }) : file
  } catch { return file }
}
const blankLine = () => ({ written: '', product: '', size: 50, qty: 1, oilMl: 0, oil: 0, solution: 0, bottle: 0, other: 0 })
const blankBill = () => ({ paid: null, previous: 0, paidBy: 'aman', id: '', vendor: H.bills[0]?.vendor || '', date: today(), billNo: '', total: 0, items: [blankLine()], extra: { delivery: 0, oil: 0, solution: 0, bottle: 0, other: 0 }, note: '', warnings: [] })

// the vendor's bill pasted as text: fills the form, free and without any key
let hText = ''
function billFromText() {
  const x = mobeeText.bill(hText, D.products)
  if (!x.items.length) return toast('No perfume line found. Write one perfume per line, for example: Sauvage 30ml x4: oil 800, bottle 400', true)
  const b = blankBill()
  Object.assign(b, { vendor: x.vendor || b.vendor, date: x.date || b.date, billNo: x.billNo, total: x.total, paid: x.paid, previous: x.previous, items: x.items, extra: x.extra })
  b.note = x.unread.length ? 'Ye lines samajh nahi ayin, khud check karein: ' + x.unread.join(' | ') : ''
  hBill = b; hText = ''; draw(); toast('Filled in. Check every box, then press Confirm bill')
}

function hBills(m) {
  if (hBill) return hEditor(m)
  const up = h('input', { type: 'file', accept: 'image/*,application/pdf', hidden: true, onchange: async e => {
    const f = e.target.files[0]; if (!f) return
    toast(H.hasKey ? 'Reading the bill. This can take a minute...' : 'Uploading...')
    const form = new FormData(); form.append('file', await shrink(f))
    await hLoad('cost_upload', form)
    if (!hBill) hLoad('cost&month=' + H.month) // the file is kept even when reading it failed
  } })
  m.append(
    h('div.panel', panelTitle('chat', 'Paste the bill as text'),
      h('p', 'One perfume on each line. The form is filled for you; nothing is saved until you confirm it.'),
      h('textarea', { rows: 6, placeholder: 'Sauvage 30ml x4: oil 800, solution 200, bottle 400\nAventus 50ml x2: oil 1000, solution 200, bottle 300\nDelivery 300\nTotal 3200', oninput: e => hText = e.target.value }, hText),
      h('div.row', button('Fill the form', billFromText, true))),
    h('div.panel', panelTitle('content', 'Add a vendor bill'),
      h('p', H.hasKey ? 'Upload a photo or PDF. It is read for you, then you check it and press Confirm.' : 'Upload a photo or PDF to keep it, then type its amounts. Automatic reading starts when you add the AI key in Settings.'),
      h('div.row', h('button.primary', { type: 'button', onclick: () => up.click() }, 'Upload bill'), h('button', { type: 'button', onclick: () => { hBill = blankBill(); draw() } }, 'Type a bill'), up)),
    hVendor(),
    h('div.panel', panelTitle('orders', 'All bills'), hTable(['Date', 'Vendor', 'Total', 'State', 'Check', ''],
      H.bills.map(b => [b.date || '-', b.vendor || '-', money2(b.total), h('span.tag.' + (b.status === 'confirmed' ? 'paid' : 'new'), b.status === 'confirmed' ? 'confirmed' : 'to check'),
        b.warnings.length ? h('span.tag.cancelled', b.warnings.length + ' warning' + (b.warnings.length > 1 ? 's' : '')) : h('span.tag.paid', 'ok'),
        h('button', { type: 'button', onclick: () => { hBill = structuredClone(b); draw() } }, 'Open')]),
      'No bills yet.')))
}

// what is owed to the vendor, and payments made apart from a bill
function hVendor() {
  const v = { date: today(), amount: 0, by: 'aman', note: '' }
  return h('div.panel', panelTitle('money', 'Vendor account'),
    h('p.hbig', H.vendorOwed >= 0 ? 'Still to pay the vendor: ' + money2(H.vendorOwed) : 'Paid in advance to the vendor: ' + money2(-H.vendorOwed)),
    h('form.hform', { onsubmit: e => { e.preventDefault(); hLoad('cost_vendorpay', v, 'Payment saved') } },
      field('Date', txt(v.date, x => v.date = x, 'date')), field('Amount Rs.', num(0, x => v.amount = x)), field('Who paid', partnerPick(v.by, x => v.by = x)), field('Note', txt('', x => v.note = x)),
      h('button.primary', 'Record payment')),
    H.vendorPays.length ? hTable(['Date', 'Amount', 'Paid by', 'Note', ''], H.vendorPays.map(x => [x.date, money2(x.amount), PARTNERS[x.by], x.note || '-', hRemove('vendorpays', x.id)]), '') : null)
}

function hEditor(m) {
  const b = hBill, sum = h('b'), recount = () => {
    let t = Object.values(b.extra).reduce((a, v) => a + v, 0)
    b.items.forEach(i => t += i.oil + i.solution + i.bottle + i.other)
    sum.textContent = money2(t) + (b.total && Math.abs(t - b.total) > 1 ? '  (the bill says ' + money2(b.total) + ')' : '')
    sum.className = b.total && Math.abs(t - b.total) > 1 ? 'bad' : ''
  }
  const n = (o, k) => num(o[k], v => { o[k] = v; recount() })
  const save = confirmIt => hLoad('cost_save', { bill: b, confirm: confirmIt, month: H.month }, confirmIt ? 'Bill confirmed' : 'Saved')
  const line = (i, k) => h('div.hline',
    i.written ? h('small', 'Written on the bill: ' + i.written) : null,
    h('div.hgrid',
      field('Perfume', pick(perfumes(), i.product, v => i.product = v)),
      field('Size ml', pick([[50, '50 ml'], [30, '30 ml'], [10, '10 ml'], [5, '5 ml']], i.size, v => i.size = +v)),
      field('Bottles', num(i.qty, v => i.qty = Math.round(v))),
      field('Oil ml', n(i, 'oilMl')), field('Oil Rs.', n(i, 'oil')), field('Solution Rs.', n(i, 'solution')), field('Bottle Rs.', n(i, 'bottle')), field('Other Rs.', n(i, 'other'))),
    h('button', { type: 'button', onclick: () => { b.items.splice(k, 1); draw() } }, 'Remove line'))
  m.append(
    h('div.row', h('button', { type: 'button', onclick: () => { hBill = null; draw() } }, 'Back to bills'),
      b.file ? h('a.btn', { href: '/api/admin.php?a=cost_file&id=' + b.id, target: '_blank', rel: 'noreferrer' }, 'See the uploaded bill') : null,
      b.file && H.hasKey ? h('button', { type: 'button', onclick: () => { toast('Reading again. This can take a minute...'); hLoad('cost_read', { id: b.id, month: H.month }) } }, 'Read again') : null),
    b.warnings?.length ? h('div.panel.hwarn', h('h3', 'Check these before you pay or confirm'), h('ul', b.warnings.map(w => h('li', w)))) : null,
    b.note ? h('div.panel', h('p', b.note)) : null,
    h('div.panel', h('div.hgrid',
      field('Vendor', txt(b.vendor, v => b.vendor = v)), field('Bill date', txt(b.date, v => b.date = v, 'date')), field('Bill number', txt(b.billNo, v => b.billNo = v)),
      field('Total written on the bill Rs.', n(b, 'total')),
      field('Paid to vendor now Rs. (empty = all)', h('input', { type: 'number', min: 0, step: 'any', inputMode: 'decimal', value: b.paid ?? '', oninput: e => b.paid = e.target.value === '' ? null : +e.target.value })),
      field('Old balance written on the bill Rs.', n(b, 'previous')),
      field('Paid by', pick([['', 'Choose'], ...Object.entries(PARTNERS)], b.paidBy, v => b.paidBy = v)))),
    h('div.panel', panelTitle('bottle', 'Perfumes on this bill'), h('p', 'Amounts are for the whole line (all its bottles), not for one bottle.'), b.items.map(line),
      h('button', { type: 'button', onclick: () => { b.items.push(blankLine()); draw() } }, 'Add a perfume line')),
    h('div.panel', panelTitle('truck', 'Written once for the whole bill'), h('p', 'These are divided over all the bottles for you.'), h('div.hgrid',
      field('Delivery Rs.', n(b.extra, 'delivery')), field('Oil Rs.', n(b.extra, 'oil')), field('Solution Rs.', n(b.extra, 'solution')), field('Bottles Rs.', n(b.extra, 'bottle')), field('Other Rs.', n(b.extra, 'other')))),
    h('div.panel.hsave', h('span', 'Lines add up to ', sum), h('div.row',
      h('button.primary', { type: 'button', onclick: () => save(true) }, 'Confirm bill'),
      h('button', { type: 'button', onclick: () => save(false) }, 'Save, check later'),
      b.id ? h('button', { type: 'button', onclick: () => confirm('Delete this bill and its picture? This cannot be undone.') && hLoad('cost_delete', { kind: 'bills', id: b.id, month: H.month }, 'Deleted') }, 'Delete bill') : null)))
  recount()
}

// every perfume as a card: the vendor's oil rate, and what each size costs, sells for and earns
let hFind = ''
const usualOil = (p, ml) => ml === 50 ? (p.price >= 3500 ? 25 : p.price >= 3000 ? 20 : 15) : ml === 30 ? (p.price >= 3500 ? 15 : p.price >= 3000 ? 12 : 9) : ml / 2
function costCard(p) {
  const r = H.rates[p.id], off = 1 - (D.sale?.percent || 0) / 100
  const stock = [50, 30, 10, 5].reduce((a, ml) => { const s = H.stock[p.id + '|' + ml] || {}; return { bought: a.bought + (s.bought || 0), sold: a.sold + (s.sold || 0) } }, { bought: 0, sold: 0 })
  const line = ml => {
    const list = { 50: p.price, 30: p.price30, 10: p.t10, 5: p.t5 }[ml], price = Math.round((list || 0) * off)
    const bottle = ml >= 30 ? H.settings['bottle' + ml] : 0
    const cost = h('td'), earn = h('td')
    const count = oil => {
      const c = r ? r.rate * oil + bottle + H.delivery : H.costs[p.id + '|' + ml]?.avg
      cost.textContent = c ? money2(c) : '-'
      earn.textContent = c && price ? money2(price - c) : '-'
      earn.className = c && price && price < c ? 'bad' : ''
    }
    const oil = usualOil(p, ml)
    count(oil)
    return h('tr', h('td', ml + ' ml'), h('td', h('input', { type: 'number', min: 0, step: 'any', inputMode: 'decimal', value: oil, disabled: !r, oninput: e => count(+e.target.value || 0) })), cost, h('td', price ? money2(price) : '-'), earn)
  }
  return h('article.hcard' + (r ? '' : '.norate'),
    h('header', h('img', { src: `/img/card/${p.id}.webp?v=4`, alt: '', loading: 'lazy' }),
      h('div', h('h4', p.name), h('small', { luxury: 'Luxury', classic: 'Classic' }[p.tier] || 'Premium'),
        h('b', r ? `Oil: ${money2(r.rate)} / ml` : 'Oil rate: waiting for a bill'),
        r ? h('small', `25 ml = ${money2(r.rate * 25)}. Bill of ${r.date}` + (r.tester ? '. Estimate only: taken from a tester, whose price includes its bottle.' : '')) : null)),
    h('table', h('thead', h('tr', ['Size', 'Oil ml', 'Cost', 'Sale', 'Profit'].map(t => h('th', t)))), h('tbody', [50, 30, 10].map(line))),
    h('footer', `Bought ${stock.bought}, sold ${stock.sold}, left ${stock.bought - stock.sold}`))
}
function hCosts(m) {
  const all = [...D.products].sort((a, b) => (H.rates[b.id] ? 1 : 0) - (H.rates[a.id] ? 1 : 0) || a.name.localeCompare(b.name))
  const grid = h('div.hcards')
  const show = () => { grid.replaceChildren(...all.filter(p => p.name.toLowerCase().includes(hFind.toLowerCase())).map(costCard)) }
  m.append(h('div.panel', panelTitle('drop', `Cost of every perfume (${Object.keys(H.rates).length} of ${all.length} have a rate)`),
    h('p', `Cost = oil used x the vendor's rate, plus the empty bottle (50 ml ${money2(H.settings.bottle50)}, 30 ml ${money2(H.settings.bottle30)}) and ${money2(H.delivery)} delivery. Solution has no rate. Change "Oil ml" to see another strength.`),
    h('input', { type: 'search', placeholder: 'Find a perfume', value: hFind, oninput: e => { hFind = e.target.value; show() } })), grid)
  show()
}

function hSettings(m) {
  const s = { bottle50: H.settings.bottle50, bottle30: H.settings.bottle30, vendorOpening: H.settings.vendorOpening, courier: H.settings.courier, rate50: H.settings.rate50, rate30: H.settings.rate30, webTo: H.settings.webTo }
  const key = h('input', { type: 'password', placeholder: H.hasKey ? 'A key is saved. Paste a new one to replace it.' : 'Paste your Google AI Studio key', autocomplete: 'off' })
  m.append(
    h('div.panel', panelTitle('truck', 'Numbers used in the hisab'),
      h('form.hform', { onsubmit: e => { e.preventDefault(); hLoad('cost_settings', s, 'Saved') } },
        field('Who receives website order money', pick([['', 'Choose'], ...Object.entries(PARTNERS)], s.webTo, v => s.webTo = v)),
        field('Owed to vendor from before the portal Rs.', num(s.vendorOpening, v => s.vendorOpening = v)),
        field('Empty 50 ml bottle Rs.', num(s.bottle50, v => s.bottle50 = v)),
        field('Empty 30 ml bottle Rs.', num(s.bottle30, v => s.bottle30 = v)),
        field('Courier you pay per website parcel Rs.', num(s.courier, v => s.courier = v)),
        field('Agreed vendor rate, one 50 ml bottle Rs.', num(s.rate50, v => s.rate50 = v)),
        field('Agreed vendor rate, one 30 ml bottle Rs.', num(s.rate30, v => s.rate30 = v)),
        h('button.primary', 'Save')),
      h('p', 'If a bill charges more than the agreed rate for a bottle, you get a warning. Leave 0 for no rate.')),
    h('div.panel', panelTitle('security', 'Free automatic reading of bills and screenshots'),
      h('p', 'Uses Google Gemini on its free plan. Open aistudio.google.com/apikey, press Create API key and paste it here yourself. Do not turn on billing: then it can never charge you. It has a daily limit, and when that is used up you type by hand. On the free plan Google may use what is sent to improve its products, so it can see the bills and chats you ask it to read.'),
      h('form.row', { onsubmit: e => { e.preventDefault(); if (key.value) hLoad('cost_settings', { aiKey: key.value }, 'Key saved') } }, key, h('button.primary', 'Save key'),
        H.hasKey ? button('Remove key', () => confirm('Remove the saved key? Nothing will be read automatically.') && hLoad('cost_settings', { removeKey: true }, 'Key removed')) : null)))
}
