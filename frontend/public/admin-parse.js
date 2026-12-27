// Turns pasted text (a vendor's bill, or a WhatsApp chat) into the boxes of a form. No AI, no key, no limit:
// plain rules for English and Roman Urdu. It only fills the form; the owner checks it before saving.
(function (root) {
  // words that mean the same thing
  const PART = { oil: 'oil|tel|تیل', solution: 'solution|solution|soluton|ethanol|محلول', bottle: 'bottles?|botal|botl|shishi|بوتل', delivery: 'delivery|dilivery|courier|kiraya|kirya|dc|ڈیلیوری|کرایہ', other: 'other|packing|box|label|labels|misc' }
  const TOTAL = 'grand total|total|totel|tootal|kul|ٹوٹل|کل'
  const NUM = '(\\d+(?:\\.\\d+)?)'
  const IGNORE = new Set(['for', 'men', 'women', 'no', 'the', 'e', 'de', 'd', 'of', 'and', 'perfume', 'ml'])

  // Urdu digits, 1,200 written with commas, and the time stamps WhatsApp adds when you copy a chat
  const tidy = text => String(text)
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/(\d),(?=\d{3}\b)/g, '$1')
    .replace(/^\s*\[[^\]\n]*\d[^\]\n]*\]\s*[^:\n]{0,40}:\s*/gm, '')
    .replace(/^\s*\d{1,2}\/\d{1,2}\/\d{2,4},\s*[^-\n]{3,12}-\s*[^:\n]{0,40}:\s*/gm, '')

  const words = s => s.toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean)
  // one letter wrong, missing or extra ("savage" for "sauvage")
  function near(a, b) {
    if (a === b) return true
    if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1) return false
    let i = 0, j = 0, miss = 0
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue }
      if (++miss > 1) return false
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++ }
    }
    return miss + (a.length - i) + (b.length - j) <= 1
  }

  // which perfume a line names; '' when it could be more than one
  function perfume(line, products) {
    const names = products.map(p => ({ id: p.id, words: words(p.name).filter(w => !IGNORE.has(w)) }))
    const used = {}
    names.forEach(n => new Set(n.words).forEach(w => used[w] = (used[w] || 0) + 1))
    const said = words(line), joined = ' ' + said.join(' ') + ' '
    const scored = names.map(n => {
      let score = 0, letters = false
      for (const w of n.words) if (said.some(s => near(s, w))) { score += 1 / used[w]; if (/[a-z]/.test(w)) letters = true }
      const whole = n.words.length && joined.includes(' ' + n.words.join(' ') + ' ')
      return { id: n.id, score: letters ? score + (whole ? 2 + n.words.length : 0) : 0, whole }
    }).filter(n => n.score >= .5).sort((a, b) => b.score - a.score)
    if (!scored.length || (scored[1] && scored[1].score === scored[0].score)) return { id: '', whole: false }
    return scored[0]
  }

  // takes "30ml", "x4", "4 pcs" out of a line and says what they were
  function sizeAndQty(line) {
    let size = 0, qty = 0
    const take = (re, use) => { line = line.replace(re, (...m) => { use(+m[1]); return ' ' }) }
    take(/(\d+)\s*(?:ml|m\.l\.?|ایم ایل)(?![a-z])/i, v => size = v)
    take(/(?:^|\s)[x×*]\s*(\d{1,4})(?![\d.])/i, v => qty = qty || v)
    take(/(\d{1,4})\s*[x×](?![a-z])/i, v => qty = qty || v)
    take(/\b(?:qty|quantity|tadad)\s*[:=]?\s*(\d{1,4})/i, v => qty = qty || v)
    take(/(\d{1,4})\s*(?:pcs|pc|pieces?|adad|bottles|botlain|botlein|عدد)(?![a-z])/i, v => qty = qty || v)
    return { size, qty, rest: line }
  }

  // a bare small number before the name ("2 sauvage 30ml") or after it ("sauvage 30ml 2") is how many
  function bareQty(line, id, products) {
    const name = words(products.find(p => p.id === id)?.name || '')
    const m = line.match(/^\s*(\d{1,2})\s+(?=[a-z])/i) || line.match(/\s(\d{1,2})\s*$/)
    return m && +m[1] > 0 && !name.includes(m[1]) ? { qty: +m[1], rest: line.replace(m[0], ' ') } : { qty: 0, rest: line }
  }

  // "oil 800", "oil: Rs. 800", "800 oil"
  function amountFor(line, names) {
    let m = line.match(new RegExp('(?:^|[^a-z])(?:' + names + ')(?:\\s+(?:charges?|ka|ki|ke))?\\s*[:=\\-]?\\s*(?:rs\\.?|pkr)?\\s*' + NUM, 'i'))
    if (!m) m = line.match(new RegExp(NUM + '\\s*(?:rs\\.?|rupees?|rupay|/-)?\\s*(?:ka|ki|ke)?\\s*(?:' + names + ')(?![a-z])', 'i'))
    return m ? { value: +m[1], at: m[0] } : null
  }

  function dateIn(text) {
    let m = text.match(/\b(20\d\d)-(\d{1,2})-(\d{1,2})\b/)
    if (!m) { const d = text.match(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](20\d\d|\d\d)\b/); if (d) m = [0, d[3].length === 2 ? '20' + d[3] : d[3], d[2], d[1]] }
    if (!m || +m[2] < 1 || +m[2] > 12 || +m[3] < 1 || +m[3] > 31) return ''
    return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`
  }

  function bill(text, products) {
    const out = { vendor: '', date: '', billNo: '', total: 0, paid: null, previous: 0, items: [], extra: { delivery: 0, oil: 0, solution: 0, bottle: 0, other: 0 }, unread: [] }
    for (let raw of tidy(text).split('\n')) {
      raw = raw.trim(); if (!raw) continue
      let m
      if ((m = raw.match(/^(?:vendor|supplier)\s*(?:name)?\s*[:=\-]\s*(.+)$/i))) { out.vendor = m[1].trim(); continue }
      if ((m = raw.match(/^(?:bill|invoice|inv)\s*(?:no|number|#)\.?\s*[:=#\-]?\s*([\w\-\/]+)/i))) { out.billNo = m[1]; continue }
      if (/^(?:date|tareekh|tarikh|تاریخ)\b/i.test(raw) || /^[\d\/.\-]{6,10}$/.test(raw)) { const d = dateIn(raw); if (d) { out.date = d; continue } }
      if ((m = raw.match(new RegExp('^(?:previous|sabqa|sabiqa|pichla|old balance|سابقہ)\\D{0,20}' + NUM, 'i')))) { out.previous = +m[1]; continue }
      if ((m = raw.match(new RegExp('^(?:paid|cash|naqad|nakad|advance|نقد)\\D{0,20}' + NUM, 'i')))) { out.paid = +m[1]; continue }
      if (/^(?:balance|baqaya|bakaya|remaining|بقایا)/i.test(raw)) continue
      // "oil 25ml 2400", or "25ml oil" on a line that also names the bottle size
      let oilMl = 0, told = raw
      const oilAt = raw.match(/(?:oil|tel|تیل)\s*[:(]?\s*(\d+(?:\.\d+)?)\s*ml\b\)?/i) || ((raw.match(/\d\s*ml\b/gi) || []).length > 1 ? raw.match(/\(?\s*(\d+(?:\.\d+)?)\s*ml\s*(?:oil|tel|تیل)\s*\)?/i) : null)
      if (oilAt) { oilMl = +oilAt[1]; told = raw.replace(oilAt[0], ' oil ') }
      let { size, qty, rest } = sizeAndQty(told)
      if (!size && !qty && (m = raw.match(new RegExp('^(?:' + TOTAL + ')\\s*(?:bill|amount)?\\s*[:=\\-]?\\s*(?:rs\\.?|pkr)?\\s*' + NUM, 'i')))) { out.total = +m[1]; continue }
      const found = perfume(rest, products)
      const isPerfume = size || qty || found.whole
      if (isPerfume && !qty) ({ qty, rest } = bareQty(rest, found.id, products))
      let left = rest, any = false
      const each = /(?:\b(?:each|per|fi|har|rate)\b|فی)/i.test(rest)
      const parts = {}
      for (const [key, names] of Object.entries(PART)) {
        const a = amountFor(left, names)
        if (a) { parts[key] = a.value; left = left.replace(a.at, ' '); any = true }
      }
      if (isPerfume) {
        const count = qty || 1
        const item = { written: raw, product: found.id, size: size || 50, qty: count, oilMl, oil: 0, solution: 0, bottle: 0, other: 0 }
        for (const [key, value] of Object.entries(parts)) item[key === 'delivery' ? 'other' : key] += value * (each ? count : 1)
        if (!any) { // only one amount on the line: the last number that is not part of the name
          const nums = left.replace(new RegExp('\\b(?:' + TOTAL + ')\\b', 'ig'), ' ').match(/\d+(?:\.\d+)?/g)
          const last = nums && +nums[nums.length - 1]
          if (last >= 50) item.other = last * (each ? count : 1)
          else out.unread.push(raw)
        }
        if (!size) out.unread.push(raw + '  (size not written, 50 ml assumed)')
        out.items.push(item)
      } else if (any) {
        for (const [key, value] of Object.entries(parts)) out.extra[key] += value
      } else out.unread.push(raw)
    }
    return out
  }

  function order(text, products) {
    const out = { customer: '', phone: '', address: '', date: '', items: [], total: 0, courier: 0, paid: 0, method: '', unread: [] }
    const clean = tidy(text)
    const phone = clean.match(/(?:\+?92[\s\-]?|0)3\d{2}[\s\-]?\d{7}/)
    if (phone) out.phone = phone[0].replace(/[\s\-]/g, '').replace(/^\+?92/, '0')
    const method = clean.match(/easy\s*-?paisa|jazz\s*-?cash|\bbank\b|meezan|\bhbl\b|\bcash\b/i)
    if (method) out.method = /easy/i.test(method[0]) ? 'Easypaisa' : /jazz/i.test(method[0]) ? 'JazzCash' : /^cash$/i.test(method[0]) ? 'Cash' : 'Bank'
    for (let raw of clean.split('\n')) {
      raw = raw.trim(); if (!raw) continue
      let m, hit = false
      if ((m = raw.match(/^(?:name|naam|customer|نام)\s*[:=\-]\s*(.+)$/i))) { out.customer = m[1].trim(); continue }
      if ((m = raw.match(/^(?:address|adress|addres|pata|پتہ)\s*[:=\-]\s*(.+)$/i))) { out.address = m[1].trim(); continue }
      if (/^(?:date|tareekh|tarikh)\b/i.test(raw)) { out.date = dateIn(raw); continue }
      const line = phone ? raw.replace(phone[0], ' ') : raw
      let { size, qty, rest } = sizeAndQty(line)
      const found = perfume(rest, products)
      if (size || (found.id && (qty || found.whole))) {
        if (!qty) ({ qty, rest } = bareQty(rest, found.id, products))
        out.items.push({ product: found.id, size: size || 50, qty: qty || 1 })
        if (!found.id) out.unread.push(raw + '  (which perfume?)')
        hit = true
      }
      if ((m = rest.match(new RegExp('(?:advance|paid|received|recived|bhej\\s*diy[ae]|send\\s*kiy[ae])\\s*(?:payment)?\\s*[:=\\-]?\\s*(?:rs\\.?|pkr)?\\s*' + NUM, 'i'))) || (m = rest.match(new RegExp(NUM + '\\s*(?:rs\\.?)?\\s*(?:advance|paid|received|bhej\\s*diy[ae]|send\\s*kiy[ae])', 'i')))) { out.paid += +m[1]; hit = true }
      if ((m = rest.match(new RegExp('(?:' + TOTAL + '|price|amount)\\s*[:=\\-]?\\s*(?:rs\\.?|pkr)?\\s*' + NUM, 'i')))) { out.total = +m[1]; hit = true }
      const courier = amountFor(rest, 'courier|delivery(?:\\s+charges)?|dc')
      if (courier && courier.value >= 50) { out.courier = courier.value; hit = true }
      if (!hit && !(phone && raw.includes(phone[0])) && !out.address && /\b(?:street|st|house|road|block|phase|town|colony|gali|mohalla|sector|lahore|karachi|islamabad|rawalpindi|multan|faisalabad)\b/i.test(raw)) { out.address = raw; hit = true }
      if (!hit && !(phone && raw.includes(phone[0]))) out.unread.push(raw)
    }
    return out
  }

  root.mobeeText = { bill, order }
})(typeof window === 'undefined' ? globalThis : window)
