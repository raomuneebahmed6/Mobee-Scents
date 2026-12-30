// "Google Search" page: Search Console figures by date range (server side: api/search.php)
let gscRange = 7
const GSC_RANGES = [[1, 'Today'], [7, '7 days'], [14, '14 days'], [30, '30 days'], [90, '3 months']]
async function gsearch(m, sub) {
  if (GSC_RANGES.some(r => r[0] === +sub)) gscRange = +sub
  const box = h('div', h('p.boot', 'Asking Google...'))
  m.append(title('Google Search', 'How people find mobeescents.com on Google'),
    h('div.tabs', GSC_RANGES.map(([d, l]) => h('a' + (d === gscRange ? '.on' : ''), { href: '#gsearch/' + d }, l))), box)
  const range = gscRange
  let d
  try { d = await api('gsc&range=' + range) } catch (e) {
    const verify = /no access/.test(e.message) && h('div.panel', panelTitle('connect', 'Give the key access'),
      h('p', 'Search Console often refuses to add a new key email. This button puts a Google verification file on the website, so the key account proves ownership itself. It becomes an owner of mobeescents.com in Search Console.'),
      h('button.primary', { onclick: async ev => {
        ev.target.disabled = true
        try { await api('gscverify', {}); toast('Access given'); draw() } catch (x) { toast(x.message, true); ev.target.disabled = false }
      } }, 'Verify and give access'))
    box.replaceChildren(h('div.panel', h('p.bad', e.message)), ...(verify ? [verify] : []), gscSetup()); return
  }
  if (!box.isConnected) return
  if (!d.connected) { box.replaceChildren(gscSetup()); return }
  const pct = v => (v * 100).toFixed(1) + '%', pos = v => v ? v.toFixed(1) : '-'
  const card = (l, v, n) => h('div.stat', badge('eye'), h('small', l), h('b', v), h('small', n))
  const table = (head, rows, none) => rows.length
    ? h('div.scroll', h('table.gsct', h('thead', h('tr', [head, 'Clicks', 'Shown', 'Click rate', 'Position'].map(t => h('th', t)))),
      h('tbody', rows.map(([name, r]) => h('tr', h('td', name), h('td', String(r.clicks)), h('td', String(r.impressions)), h('td', pct(r.ctr)), h('td', pos(r.position)))))))
    : empty(none)
  const day = k => new Date(k + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', weekday: 'short' })
  const max = Math.max(1, ...d.dates.map(x => x.impressions))
  const t = d.total
  box.replaceChildren(
    h('div.stats',
      card('Clicks', String(t.clicks), 'visits from Google'),
      card('Impressions', String(t.impressions), 'times shown in results'),
      card('Click rate', pct(t.ctr), 'clicks out of times shown'),
      card('Average position', pos(t.position), '1 is the top')),
    h('div.panel', panelTitle('eye', 'Times shown, day by day'), d.dates.length
      ? [h('div.chart', d.dates.map(x => h('i', { style: `height:${x.impressions / max * 100}%`, title: `${day(x.key)}: ${x.impressions} shown, ${x.clicks} clicks` }))), h('div.axis', h('span', day(d.dates[0].key)), h('span', day(d.dates.at(-1).key)))]
      : empty('Google has no figures for these days yet. New sites take 2 to 3 days.')),
    h('div.panel', panelTitle('orders', 'Date wise'), table('Date', [...d.dates].reverse().map(x => [day(x.key), x]), 'Nothing yet.')),
    h('div.panel', panelTitle('eye', 'What people searched'), table('Search', d.queries.map(x => [x.key, x]), 'No searches yet.')),
    h('div.panel', panelTitle('connect', 'Pages people saw'), table('Page', d.pages.map(x => [x.key.replace('https://mobeescents.com', '') || '/', x]), 'No pages yet.')),
    h('p.note', 'From Google Search Console, ' + day(d.from) + ' to ' + day(d.to) + ', checked ' + when(d.at * 1000) + '. The newest days can still change.'),
    h('p.note', 'Connected with ' + d.email + '. ', h('button', { onclick: async () => { if (confirm('Disconnect Google Search from the portal?')) { await api('gsckey', { remove: true }); draw() } } }, 'Disconnect')))
}
function gscSetup() {
  const file = h('input', { type: 'file', accept: '.json,application/json' })
  return h('div.panel', panelTitle('connect', 'Connect Google Search Console'),
    h('ol', ['Open console.cloud.google.com, make or pick a project and enable "Google Search Console API".',
      'IAM and Admin, then Service Accounts: create one, then Keys, Add key, JSON. A file downloads.',
      'In Search Console open mobeescents.com, Settings, Users and permissions, Add user: paste the service account email (Restricted is enough).',
      'Choose the downloaded file below and press Connect.'].map(t => h('li', t))),
    h('div.row', file, h('button.primary', { onclick: async () => {
      const f = file.files[0]
      if (!f) return toast('Choose the key file first', true)
      try { await api('gsckey', { key: await f.text() }); toast('Connected'); draw() } catch (e) { toast(e.message, true) }
    } }, 'Connect')),
    h('p.note', 'Keep that file private. It is saved in the data folder, which visitors cannot open.'))
}

// "Google Analytics" page: visitors by date range, read with the same key
let gaRange = 7
async function ganalytics(m, sub) {
  if (GSC_RANGES.some(r => r[0] === +sub)) gaRange = +sub
  const box = h('div', h('p.boot', 'Asking Google...')), range = gaRange
  m.append(title('Google Analytics', 'Who visits mobeescents.com and where they come from'),
    h('div.tabs', GSC_RANGES.map(([d, l]) => h('a' + (d === range ? '.on' : ''), { href: '#ganalytics/' + d }, l))), box)
  const setup = t => h('div.panel', panelTitle('connect', 'Not connected yet'), h('p', t), h('a.btn', { href: '#gsearch' }, 'Open Google Search'))
  let d
  try { d = await api('gsca&range=' + range) } catch (e) { box.replaceChildren(h('div.panel', h('p.bad', e.message))); return }
  if (!box.isConnected) return
  if (!d.connected) { box.replaceChildren(setup('Connect the Google key file on the Google Search page first.')); return }
  const day = k => new Date(k.slice(0, 4) + '-' + k.slice(4, 6) + '-' + k.slice(6) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', weekday: 'short' })
  const card = (l, v, n) => h('div.stat', badge('eye'), h('small', l), h('b', String(v)), h('small', n))
  const table = (heads, rows, none) => rows.length
    ? h('div.scroll', h('table.gsct', h('thead', h('tr', heads.map(t => h('th', t)))), h('tbody', rows.map(([name, v]) => h('tr', h('td', name), v.map(n => h('td', String(n))))))))
    : empty(none)
  const days = [...d.dates].reverse(), max = Math.max(1, ...days.map(x => x.v[0]))
  box.replaceChildren(
    h('div.stats',
      card('Visitors', d.total[0], 'people on the website'),
      card('Visits', d.total[1], 'sessions'),
      card('Page views', d.total[2], 'pages opened')),
    h('div.panel', panelTitle('eye', 'Visitors, day by day'), days.length
      ? [h('div.chart', days.map(x => h('i', { style: `height:${x.v[0] / max * 100}%`, title: `${day(x.key)}: ${x.v[0]} visitors` }))), h('div.axis', h('span', day(days[0].key)), h('span', day(days.at(-1).key)))]
      : empty('Google has no visitors for these days yet. A new setup can take 24 to 48 hours.')),
    h('div.panel', panelTitle('orders', 'Date wise'), table(['Date', 'Visitors', 'Visits', 'Page views'], d.dates.map(x => [day(x.key), x.v]), 'Nothing yet.')),
    h('div.cols',
      h('div.panel', panelTitle('connect', 'Where they came from'), table(['Source', 'Visits', 'Visitors'], d.sources.map(x => [x.key, x.v]), 'Nothing yet.')),
      h('div.panel', panelTitle('eye', 'Cities'), table(['City', 'Visitors', 'Visits'], d.cities.map(x => [x.key, x.v]), 'Nothing yet.'))),
    h('div.panel', panelTitle('eye', 'Most opened pages'), table(['Page', 'Views', 'Visitors'], d.pages.map(x => [x.key, x.v]), 'Nothing yet.')),
    h('p.note', 'From Google Analytics, checked ' + when(d.at * 1000) + '.'))
}
