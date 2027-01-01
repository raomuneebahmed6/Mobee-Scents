// Team and social window. Uses the helpers of admin.js (h, ic, toast, title, panelTitle, empty, when, nice).
let T = null
async function tapi(a, body) {
  const isForm = body instanceof FormData
  const opt = body === undefined ? {} : { method: 'POST', headers: { 'X-CSRF': csrf, ...(isForm ? {} : { 'Content-Type': 'application/json' }) }, body: isForm ? body : JSON.stringify(body) }
  const r = await fetch('/api/team.php?a=' + a, opt), d = await r.json().catch(() => ({ error: 'The server did not answer properly' }))
  if (r.status === 401) { boot(); throw new Error(d.error) }
  if (!r.ok) throw new Error(d.error || 'Something went wrong')
  return d
}
async function tact(a, body, done) { try { const d = await tapi(a, body); if (d.agents) T = d; else if (d.state) T = d.state; if (done) toast(done); return d } catch (e) { toast(e.message, true) } }

// each sidebar entry is its own page; they all share one data object (T)
const TEAM_GROUPS = {
  team: { title: 'Team and social', sub: 'Your content team in one window. They prepare, you approve, Meta posts.', tabs: [['approve', 'Waiting for you'], ['queue', 'Schedule'], ['reels', 'Reels and videos'], ['activity', 'Team activity']], showTabs: true, overview: true },
  teamchat: { title: 'Team chat', sub: 'Ask your team something and read what they asked each other.', tabs: [['chat', 'Team chat']] },
  metaads: { title: 'Meta Ads', sub: 'Your ads on Facebook and Instagram: turn them on or off and see the results.', tabs: [['ads', 'Ads on and off'], ['results', 'Meta results']], showTabs: true, refresh: true },
  metasetup: { title: 'Meta setup', sub: 'Connect Facebook, Instagram and your ad account.', tabs: [['setup', 'Meta setup']] }
}
const STATUS_LABEL = { idea: 'Idea', draft: 'Draft', rendering: 'Being made', review: 'Needs your OK', scheduled: 'Scheduled', posting: 'Posting now', published: 'Posted', failed: 'Failed', rejected: 'Sent back' }
const PF = { facebook: 'Facebook', instagram: 'Instagram' }
const ago = d => { if (!d) return 'never'; const s = (Date.now() - new Date(d)) / 1000; return s < 90 ? 'just now' : s < 5400 ? Math.round(s / 60) + ' min ago' : s < 129600 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' days ago' }
const toLocalInput = d => { if (!d) return ''; const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16) }
const statTag = s => h('span.tag.s-' + s, STATUS_LABEL[s] || s)
const lintOf = it => { // same rules as the server, so the warning shows before you press Approve
  const c = (it.title || '') + '\n' + (it.caption || ''), w = []
  if (/\b(rs\.?|pkr|rupees?)\s*\.?\s*\d|\d[\d,]*\s*(rs\b|rupees?|pkr)|\bprice\b|\bsasta\b/i.test(c)) w.push(['block', 'Shows a price. Mobee posts never show prices.'])
  if (/cash on delivery|\bcod\b/i.test(c)) w.push(['block', 'Mentions cash on delivery. Payment is advance only.'])
  if ((it.platforms || []).includes('instagram') && !(it.media || []).length) w.push(['block', 'Instagram needs a picture or a video.'])
  if (!(it.media || []).length) w.push(['warn', 'No picture or video attached yet.'])
  if (!it.scheduledAt) w.push(['warn', 'No posting time set (it will go out 5 minutes after you approve).'])
  return w
}
const isVid = u => /\.(mp4|mov)(\?|$)/i.test(u)
// A video with a cover shows the cover and downloads nothing until it is played: a list of reels stays quick.
const mediaEl = (u, cls, cover) => isVid(u) ? h('video' + (cls || ''), { src: u, muted: true, controls: true, ...(cover ? { poster: cover, preload: 'none' } : { preload: 'metadata' }) }) : h('img' + (cls || ''), { src: u, alt: '', loading: 'lazy' })

const tokenLeft = () => { const ti = T.meta?.tokenInfo; if (!ti || ti.error || ti.valid === undefined) return null; if (!ti.valid) return { days: -1, text: 'The Meta token no longer works. Make a new one in the Meta setup page.', bad: true }; if (!ti.expires) return { days: 9999, text: 'The Meta token does not expire.' }; const days = Math.ceil((ti.expires * 1000 - Date.now()) / 864e5), on = new Date(ti.expires * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); return { days, bad: days <= 10, text: days <= 0 ? 'The Meta token has expired (' + on + '). Make a new one in the Meta setup page.' : 'Meta token works until ' + on + ' (' + days + ' days left).' + (days <= 10 ? ' Make a new one soon.' : '') } }
const teamchat = (m, sub) => team(m, sub, 'teamchat'), metaads = (m, sub) => team(m, sub, 'metaads'), metasetup = (m, sub) => team(m, sub, 'metasetup')
async function team(m, sub, g = 'team') {
  const G = TEAM_GROUPS[g], mine = () => location.hash.split('/')[0] === '#' + g
  const tab = G.tabs.some(([k]) => k === sub) ? sub : G.tabs[0][0]
  if (!T) { try { T = await tapi('state') } catch (e) { toast(e.message, true); return } } else tapi('state').then(d => { T = d; if (mine()) paint() }).catch(() => 0)
  const body = h('div')
  const paint = () => {
    const waiting = T.items.filter(i => i.status === 'review'), sched = T.items.filter(i => i.status === 'scheduled')
    const wk = Date.now() - 7 * 864e5, out7 = T.items.filter(i => i.status === 'published' && new Date(i.publishedAt || i.updated) > wk)
    const ad = T.cache?.ads?.last_7d, tl = tokenLeft()
    const stat = (i, l, v, n) => h('div.stat', badge(i), h('small', l), h('b', String(v)), h('small', n))
    m.replaceChildren(
      title(G.title, G.sub, G.overview || G.refresh ? h('button', { onclick: async () => { await tact('meta_sync', {}, 'Meta results refreshed'); paint() } }, 'Refresh Meta results') : null),
      tl && tl.bad ? h('div.panel', h('b.bad', tl.text)) : '',
      G.overview ? h('div.stats',
        stat('chat', 'Waiting for your OK', waiting.length, waiting.length ? 'open the first tab' : 'nothing to approve'),
        stat('clock', 'Scheduled', sched.length, sched[0] ? 'next: ' + when(sched.sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))[0].scheduledAt) : 'nothing queued'),
        stat('eye', 'Posted, last 7 days', out7.length, T.items.filter(i => i.status === 'failed').length + ' failed'),
        stat('money', 'Ad spend, 7 days', ad ? 'Rs. ' + Math.round(ad.spend).toLocaleString('en-IN') : '-', ad ? ad.results + ' results, ' + ad.reach.toLocaleString('en-IN') + ' reach' : 'connect Meta Ads')) : '',
      G.overview ? h('div.agents', T.agents.map(a => h('div.agent.' + a.status, h('i.dot'), h('b', a.name), h('small', a.role), h('p', a.note || (a.status === 'idle' ? 'Idle' : nice(a.status))), h('small', 'seen ' + ago(a.seen))))) : '',
      G.showTabs ? h('div.tabs', G.tabs.map(([k, l]) => h('a' + (k === tab ? '.on' : ''), { href: '#' + g + '/' + k }, l, k === 'approve' && waiting.length ? h('b', String(waiting.length)) : null))) : '',
      body)
    body.replaceChildren(...[{ approve, queue, reels, chat, ads, results, activity, setup }[tab]()].flat(6).filter(x => x !== null && x !== undefined && x !== false))

  }
  paint()
}

function itemForm(it) {
  const isNew = !it, x = it || { type: 'post', platforms: ['facebook', 'instagram'], media: [], status: 'draft', agent: 'planner' }
  const f = { title: h('input', { value: x.title || '', placeholder: 'For example: Dior Sauvage, perfume photo' }), caption: h('textarea', { value: x.caption || '', rows: 6, placeholder: 'Caption (no prices, advance payment only)' }),
    type: h('select', ['post', 'carousel', 'reel', 'story'].map(t => h('option', { value: t }, nice(t)))), when: h('input', { type: 'datetime-local', value: toLocalInput(x.scheduledAt) }),
    fb: h('input', { type: 'checkbox', checked: x.platforms.includes('facebook') }), ig: h('input', { type: 'checkbox', checked: x.platforms.includes('instagram') }) }
  f.type.value = x.type
  let media = [...(x.media || [])]
  const strip = h('div.mstrip'), file = h('input', { type: 'file', multiple: true, accept: 'image/png,image/jpeg,image/webp,video/mp4,video/quicktime', onchange: async e => {
    for (const fl of e.target.files) { const fd = new FormData(); fd.append('file', fl); const d = await tact('upload', fd); if (d?.url) media.push(d.url); drawMedia() } e.target.value = '' } })
  const drawMedia = () => strip.replaceChildren(...media.map((u, i) => h('div.mi', mediaEl(u), h('button', { type: 'button', title: 'Remove', onclick: () => { media.splice(i, 1); drawMedia() } }, '×'))), h('label.btn', 'Add picture or video', file))
  drawMedia()
  const save = async status => {
    const d = await tact('item', { id: x.id || '', title: f.title.value, caption: f.caption.value, type: f.type.value, media, platforms: [f.fb.checked && 'facebook', f.ig.checked && 'instagram'].filter(Boolean),
      scheduledAt: f.when.value ? new Date(f.when.value).toISOString() : '', status, agent: x.agent || 'planner' }, status === 'review' ? 'Sent to the approval list' : 'Saved')
    if (d) { T = await tapi('state'); location.hash = status === 'review' ? 'team/approve' : 'team/queue'; draw() }
  }
  return h('div.panel', panelTitle('content', isNew ? 'New post, reel or story' : 'Edit: ' + x.title),
    h('div.form', h('label.field', h('span', 'Title (only for the team)'), f.title), h('label.field', h('span', 'Kind'), f.type), h('label.field.wide', h('span', 'Caption'), f.caption),
      h('label.field', h('span', 'Post at'), f.when), h('div.field', h('span', 'Where'), h('label.row', f.fb, 'Facebook'), h('label.row', f.ig, 'Instagram')), h('div.field.wide', h('span', 'Pictures and videos (first one is the main one)'), strip)),
    h('p.row', h('button.primary', { onclick: () => save('review') }, 'Send for approval'), h('button', { onclick: () => save('draft') }, 'Save as draft')))
}

function itemCard(it, mode) {
  const w = lintOf(it), blocked = w.some(([l]) => l === 'block'), when_ = h('input', { type: 'datetime-local', value: toLocalInput(it.scheduledAt), onchange: async e => { await tact('item', { id: it.id, scheduledAt: e.target.value ? new Date(e.target.value).toISOString() : '' }); } })
  const decide = async (d, extra) => { if (await tact('decide', { id: it.id, do: d, ...extra })) { toast(d === 'approve' ? 'Approved and scheduled' : d === 'now' ? (T.items.find(i => i.id === it.id)?.status === 'published' ? 'Posted' : 'Tried to post, see the result below') : 'Done'); location.hash.startsWith('#team') && draw() } }
  const edit = () => { document.querySelector('main').replaceChildren(title('Edit item', null, h('a.btn', { href: '#team/' + (mode || 'approve') }, 'Back')), itemForm(it)) }
  const posted = Object.keys(it.posted || {})
  return h('div.panel.item2', h('div.media', it.media?.length ? mediaEl(it.media[0], '', it.cover) : h('div.nomedia', ic('pictures'), h('small', 'No picture')), it.media?.length > 1 ? h('b.more', '+' + (it.media.length - 1)) : null),
    h('div.info', h('div.row', h('b', it.title), statTag(it.status), h('small', nice(it.type)), (it.platforms || []).map(p => h('span.chip', PF[p]))),
      h('p.cap', it.caption || h('i', 'No caption yet')),
      w.length ? h('ul.lint', w.map(([l, t]) => h('li.' + l, t))) : null,
      it.error ? h('p.bad', it.error) : null, it.note && it.status === 'rejected' ? h('p.note', 'You said: ' + it.note) : null,
      posted.length ? h('small', 'Posted on ' + posted.map(p => PF[p]).join(' and ') + (it.publishedAt ? ', ' + when(it.publishedAt) : '')) : null,
      h('small', 'Made by ' + (T.agents.find(a => a.id === it.agent)?.name || 'the team') + ', ' + ago(it.updated)),
      h('div.row', ['review', 'draft', 'idea', 'rejected', 'scheduled', 'failed'].includes(it.status) ? h('label.row', h('small', 'Post at'), when_) : null,
        it.status === 'review' ? [h('button.primary', { disabled: blocked, title: blocked ? 'Fix the red problems first' : '', onclick: () => decide('approve') }, 'Approve and schedule'), h('button', { disabled: blocked, onclick: () => confirm('Post this on ' + (it.platforms || []).map(p => PF[p]).join(' and ') + ' right now?') && decide('now') }, 'Post now'),
          h('button', { onclick: () => { const n = prompt('What should the team change?'); if (n !== null) decide('reject', { note: n }) } }, 'Send back')] : null,
        it.status === 'scheduled' ? [h('button', { onclick: () => confirm('Post it right now?') && decide('now') }, 'Post now'), h('button', { onclick: () => decide('unschedule') }, 'Pull back')] : null,
        it.status === 'failed' ? h('button.primary', { onclick: () => decide('now') }, 'Try again') : null,
        ['draft', 'idea', 'rejected'].includes(it.status) ? h('button', { onclick: async () => { if (await tact('item', { id: it.id, status: 'review' }, 'Sent to the approval list')) draw() } }, 'Send for approval') : null,
        it.status !== 'published' ? h('button', { onclick: edit }, 'Edit') : null,
        h('button.danger', { onclick: () => confirm('Delete "' + it.title + '"?') && decide('delete') }, 'Delete'))))
}

function approve() {
  const list = T.items.filter(i => i.status === 'review')
  return [h('div.row', h('button.primary', { onclick: () => { document.querySelector('main').replaceChildren(title('New item', null, h('a.btn', { href: '#team' }, 'Back')), itemForm()) } }, 'New post or reel')),
    list.length ? list.map(i => itemCard(i, 'approve')) : h('div.panel', empty('Nothing is waiting. When the team finishes a post it shows up here for your OK.', 'chat')),
    T.items.some(i => ['draft', 'idea', 'rejected', 'failed'].includes(i.status)) ? h('div', h('h3', { style: 'margin:22px 0 10px' }, 'Not ready yet'), T.items.filter(i => ['draft', 'idea', 'rejected', 'failed'].includes(i.status)).map(i => itemCard(i, 'approve'))) : null]
}
function queue() {
  const s = T.items.filter(i => ['scheduled', 'posting'].includes(i.status)).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)), d = T.items.filter(i => i.status === 'published')
  return [s.length ? s.map(i => itemCard(i, 'queue')) : h('div.panel', empty('Nothing scheduled. Approve a post and it waits here for its time.', 'clock')),
    d.length ? h('div', h('h3', { style: 'margin:22px 0 10px' }, 'Already posted'), d.slice(0, 15).map(i => itemCard(i, 'queue'))) : null,
    h('p.note', T.hasCronKey ? 'Posts go out at their time through the hosting timer (cron). If a time passes and nothing posts, check the Meta setup page.' : 'Set up the timer in the Meta setup page, otherwise scheduled posts only go out when you open this page.')]
}
function reels() {
  const cols = [['idea', 'Ideas'], ['rendering', 'Being made'], ['review', 'Needs your OK'], ['scheduled', 'Scheduled'], ['published', 'Posted']]
  const vids = T.items.filter(i => i.type === 'reel' || i.media?.some(isVid))
  return [h('p.note', 'Every reel and video, from idea to posted. The Reel Editor updates this as it works.'), vids.length ? h('div.board', cols.map(([k, l]) => h('div.col', h('h3', l, h('small', ' ' + vids.filter(i => i.status === k).length)),
    vids.filter(i => i.status === k).map(i => h('div.kcard', i.media?.[0] ? mediaEl(i.media[0], '', i.cover) : null, h('b', i.title), h('small', i.scheduledAt ? when(i.scheduledAt) : 'no time set'), i.error ? h('small.bad', i.error) : null, h('a', { href: '#team/' + (k === 'review' ? 'approve' : 'queue') }, k === 'review' ? 'Open to approve' : 'Open'))))))
    : h('div.panel', empty('No reels yet. The Reel Editor will add them here.', 'pictures'))]
}
function results() {
  const c = T.cache || {}
  if (!c.at) return [h('div.panel', empty(T.meta.connected ? 'No results yet. Press "Refresh Meta results" at the top.' : 'Connect Meta first (Meta setup page).', 'connect'))]
  const pr = (a, b) => h('div.tr', h('span', a), h('b', String(b)))
  const post = (p, k) => h('div.tr', h('span', h('a', { href: p.url, target: '_blank', rel: 'noreferrer' }, p.text || '(no text)'), h('br'), h('small', when(p.at))), h('small', k.map(([n, v]) => v + ' ' + n).join(' · ')))
  const dead = (c.errors || []).some(e => /code 190|access token|session has expired/i.test(e))
  return [dead ? h('div.panel', h('b.bad', 'The Meta token has expired, so Meta will not give any results.'), h('p', 'Make a new long token and save it on the ', h('a', { href: '#metasetup' }, 'Meta setup page'), '. Posts will not go out until then.'), h('details', h('summary', 'What Meta said'), c.errors.map(e => h('p.bad', e)))) : c.errors?.length ? h('div.panel', h('b', 'Meta said:'), c.errors.map(e => h('p.bad', e))) : null,
    h('div.cols',
      h('div.panel', panelTitle('chat', 'Facebook page'), c.page ? [pr('Page', c.page.name), pr('Followers', (c.page.followers_count ?? c.page.fan_count ?? 0).toLocaleString('en-IN'))] : h('small', 'No data'), (c.fbPosts || []).map(p => post(p, [['reactions', p.reactions], ['comments', p.comments], ['shares', p.shares]]))),
      h('div.panel', panelTitle('pictures', 'Instagram'), c.ig ? [pr('Account', '@' + c.ig.username), pr('Followers', (c.ig.followers_count || 0).toLocaleString('en-IN')), pr('Posts', c.ig.media_count || 0)] : h('small', 'No data'), (c.igPosts || []).map(p => post(p, [['likes', p.likes], ['comments', p.comments]])))),
    h('div.panel', panelTitle('money', 'Meta ads'), c.ads && Object.keys(c.ads).length ? h('div.cols', Object.values(c.ads).map(a => h('div', h('h3', 'Last ' + a.label), pr('Spent', 'Rs. ' + Math.round(a.spend).toLocaleString('en-IN')), pr('Reach', a.reach.toLocaleString('en-IN')), pr('Clicks', a.clicks.toLocaleString('en-IN')), pr('Click rate', a.ctr + '%'), pr('Results (chats, leads, orders)', a.results)))) : h('small', 'No ads data. Add the ad account number in Meta setup.'),
      c.campaigns?.length ? [h('h3', { style: 'margin-top:14px' }, 'Campaigns, last 7 days'), c.campaigns.map(x => h('div.tr', h('span', x.name), h('small', 'Rs. ' + Math.round(x.spend).toLocaleString('en-IN') + ' · reach ' + x.reach.toLocaleString('en-IN') + ' · ' + x.clicks + ' clicks')))] : null),
    h('small', 'Updated ' + ago(c.at))]
}

// Views and followers from Facebook and Instagram, side by side.
let STATS = null, statsBusy = false
async function stats(m) {
  const n = v => v === null || v === undefined ? '-' : Number(v).toLocaleString('en-IN')
  const card = (name, d) => d ? h('div.panel', panelTitle(name === 'Facebook' ? 'chat' : 'pictures', name + ' · last 28 days'),
    [['Followers', d.followers], ['Views', d.totals.views], ['People who saw', d.totals.viewers], ['Likes, comments, shares', d.totals.interactions], ['Profile visits', d.totals.visits]].map(([l, v]) => h('div.tr', h('span', l), h('b', n(v))))) : h('div.panel', empty(name + ' is not connected.', 'connect'))
  const list = (title, d, kind) => { const L = (d?.items || []).filter(x => x.kind === kind); return h('div.panel', h('h3', title), L.length ? L.map(x => h('div.tr', x.img ? h('a', { href: x.url, target: '_blank', rel: 'noreferrer', style: 'flex:none' }, h('img', { src: x.img, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', style: 'display:block;width:52px;height:' + (kind === 'Reel' ? 92 : 65) + 'px;object-fit:cover;border-radius:6px' })) : null, h('span', { style: 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }, h('a', { href: x.url, target: '_blank', rel: 'noreferrer' }, x.text || '(no text)'), h('br'), h('small', when(x.at))), h('small', h('b', n(x.views) + ' views'), ' · ' + n(x.likes) + ' likes · ' + n(x.comments) + ' comments'))) : h('small', 'Nothing to show yet.')) }
  const paint = () => {
    const s = STATS
    m.replaceChildren(
      title('Stats', 'Views on Facebook and Instagram. Meta can be a day behind.', h('button', { disabled: statsBusy, onclick: () => load(true) }, statsBusy ? 'Getting numbers…' : 'Refresh')),
      ...(!s ? [h('div.panel', empty(statsBusy ? 'Asking Meta for the numbers. This can take a minute.' : 'No numbers yet. Press Refresh.', 'chat'))] : [
        h('div.cols', card('Facebook', s.fb), card('Instagram', s.ig)),
        h('div.cols', list('Facebook reels', s.fb, 'Reel'), list('Instagram reels', s.ig, 'Reel')),
        h('div.cols', list('Facebook posts', s.fb, 'Post'), list('Instagram posts', s.ig, 'Post')),
        s.errors?.length ? h('details', h('summary', 'Meta did not give some numbers (' + s.errors.length + ')'), s.errors.map(e => h('p.bad', e))) : '',
        h('small', 'Updated ' + ago(s.at))].filter(Boolean)))
  }
  const load = async refresh => {
    statsBusy = true; paint()
    try { STATS = await tapi('stats', { refresh }) } catch (e) { toast(e.message, true) }
    statsBusy = false; if (location.hash.startsWith('#stats')) paint()
  }
  if (statsBusy) paint(); else load(false)
}

// Simple review page: what is ready to post, what the team made, what is done.
const READY_TABS = [['ready', 'Ready to post'], ['scheduled', 'Scheduled'], ['done', 'Posted'], ['made', 'Made by the team']]
const tagsOf = t => [...new Set((t || '').match(/#[\p{L}\p{N}_]+/gu) || [])]
function readyCard(it) {
  const w = lintOf(it).filter(([, t]) => !/posting time/.test(t)), blocked = w.some(([l]) => l === 'block'), tags = tagsOf(it.caption), plats = (it.platforms || []).map(p => PF[p]).join(' and ') || 'nowhere yet'
  const go = async () => { if (!confirm('Post this now on ' + plats + '?')) return; const d = await tact('decide', { id: it.id, do: 'now' }); if (d) { const r = T.items.find(i => i.id === it.id); toast(r?.status === 'published' ? 'Posted' : 'Tried to post, see the message on the card'); draw() } }
  const back = async () => { const n = prompt('What should the team change?'); if (n !== null && await tact('decide', { id: it.id, do: 'reject', note: n })) draw() }
  const edit = () => { document.querySelector('main').replaceChildren(title('Edit', null, h('a.btn', { href: '#ready' }, 'Back')), itemForm(it)) }
  return h('div.panel.rcard',
    h('div.rmedia', it.media?.length ? mediaEl(it.media[0], '', it.cover) : h('div.nomedia', ic('pictures'), h('small', 'No picture')), it.media?.length > 1 ? h('b.more', '+' + (it.media.length - 1)) : null),
    h('div.rinfo', h('div.row', h('b', it.title), h('small', nice(it.type))),
      h('div.rline', h('small', 'Posts on'), h('b', plats)),
      h('div.rline', h('small', 'When'), h('b', it.scheduledAt ? when(it.scheduledAt) : 'Right away when you press Post')),
      h('small', 'Caption'), h('p.cap.full', it.caption || h('i', 'No caption yet')),
      tags.length ? h('div.tags', tags.map(t => h('span.chip', t))) : h('small', 'No hashtags in the caption'),
      w.length ? h('ul.lint', w.map(([l, t]) => h('li.' + l, t))) : null, it.error ? h('p.bad', it.error) : null,
      h('small', 'Made by ' + (T.agents.find(a => a.id === it.agent)?.name || 'the team') + ', ' + ago(it.updated)),
      h('div.row', h('button.primary.big', { disabled: blocked || !it.media?.length && (it.platforms || []).includes('instagram'), title: blocked ? 'Fix the red problems first' : '', onclick: go }, 'Post'), h('button', { onclick: back }, 'Send back'), h('button', { onclick: edit }, 'Edit'), shareBtn(it))))
}
// reels on top, posts and stories as thumbnail grids, one item opens in a popup
const READY_SIZE = { post: 18, story: 16, reel: 12 }
let readyShown = { ...READY_SIZE }, readyKind = 'all'
const kindOf = it => it.type === 'story' ? 'story' : it.type === 'reel' || (it.media?.[0] && isVid(it.media[0])) ? 'reel' : 'post'
const pday = d => d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }) : 'No time'
// send a post or reel to WhatsApp (chat or status): the phone's share sheet gets the real file and the caption
function shareBtn(it) {
  let files = null
  const b = h('button.share', { onclick: async () => {
    const urls = it.media || []; if (!urls.length) return toast('No picture or video to share', true)
    try {
      if (!files) {
        b.textContent = 'Getting the file...'
        files = await Promise.all(urls.map(async (u, n) => { const r = await fetch(u); if (!r.ok) throw new Error('Could not read the file'); const x = await r.blob(); return new File([x], 'mobee-' + it.id + '-' + (n + 1) + '.' + u.split('.').pop().split('?')[0], { type: x.type }) }))
      }
      if (navigator.canShare?.({ files })) {
        if (it.caption) navigator.clipboard?.writeText(it.caption).catch(() => 0)
        await navigator.share({ files, text: it.caption || '' })
      } else {
        files.forEach(f => { const a = h('a', { href: URL.createObjectURL(f), download: f.name }); document.body.append(a); a.click(); a.remove() })
        toast('File downloaded. Attach it in WhatsApp (on the phone this button opens WhatsApp directly).')
      }
      b.textContent = 'Share on WhatsApp'
    } catch (e) {
      if (e.name === 'NotAllowedError' && files) { b.textContent = 'Ready: press again'; return }
      b.textContent = 'Share on WhatsApp'; if (e.name !== 'AbortError') toast(e.message, true)
    }
  } }, 'Share on WhatsApp')
  return b
}
function shortCard(it, done) {
  const act = async (d, q) => { if (confirm(q) && await tact('decide', { id: it.id, do: d })) done() }
  const edit = () => { done(true); document.querySelector('main').replaceChildren(title('Edit', null, h('button', { onclick: () => draw() }, 'Back')), itemForm(it)) }
  return h('div.panel.rcard',
    h('div.rmedia', it.media?.length ? mediaEl(it.media[0], '', it.cover) : h('div.nomedia', ic('pictures'))),
    h('div.rinfo', h('div.row', h('b', it.title), statTag(it.status)),
      h('div.rline', h('small', 'Posts on'), h('b', (it.platforms || []).map(p => PF[p]).join(' and '))),
      h('div.rline', h('small', it.status === 'published' ? 'Posted' : 'Goes out'), h('b', when(it.status === 'published' ? it.publishedAt : it.scheduledAt))),
      h('p.cap.full', it.caption || h('i', 'No caption')), it.error ? h('p.bad', it.error) : null, h('div.row', shareBtn(it)),
      it.status === 'scheduled' ? h('div.row', h('button.primary', { onclick: () => act('now', 'Post it right now?') }, 'Post now'), h('button', { onclick: () => act('unschedule', 'Take it off the schedule?') }, 'Pull back'), h('button', { onclick: edit }, 'Edit')) : null))
}
function openItem(id, repaint) {
  const it = T.items.find(i => i.id === id); if (!it) return
  const close = () => { box.remove(); removeEventListener('hashchange', close); document.removeEventListener('keydown', key) }
  const key = e => e.key === 'Escape' && close()
  const done = leave => { close(); if (!leave) repaint() }
  const inner = it.status === 'scheduled' || it.status === 'published' || it.status === 'posting' ? shortCard(it, done) : readyCard(it)
  const box = h('div.pop', { onclick: e => { if (e.target === box) close(); else if (e.target.closest('button')?.textContent === 'Edit') close(); else if (e.target.closest('button') && it.status === 'review') setTimeout(() => { const now = T.items.find(i => i.id === id); if (!now || now.status !== it.status) done(); else if (!box.isConnected) close() }, 1500) } },
    h('div.popbox', h('button.popx', { onclick: close }, 'Close'), inner))
  addEventListener('hashchange', close); document.addEventListener('keydown', key); document.body.append(box)
}
function rthumb(it, repaint) {
  const u = it.media?.[0]
  return h('button.rt.' + kindOf(it), { onclick: () => openItem(it.id, repaint), title: it.title },
    u ? (isVid(u) && it.cover ? h('img', { src: it.cover, alt: it.title, loading: 'lazy' }) : isVid(u) ? h('video', { src: u + '#t=1', muted: true, preload: 'metadata' }) : h('img', { src: u, alt: it.title, loading: 'lazy' })) : h('div.nomedia', ic('pictures')),
    h('span', it.title.replace(' (Instagram story)', '')), h('small', pday(it.status === 'published' ? it.publishedAt : it.scheduledAt)))
}
async function ready(m, sub) {
  if (!T) { try { T = await tapi('state') } catch (e) { toast(e.message, true); return } } else tapi('state').then(d => { T = d; if (location.hash.startsWith('#ready')) paint() }).catch(() => 0)
  const by = (...st) => T.items.filter(i => st.includes(i.status)), body = h('div')
  const paint = () => {
    const lists = { ready: by('review'), scheduled: by('scheduled', 'posting'), done: by('published'), made: by('idea', 'draft', 'rendering', 'rejected', 'failed') }
    const tab = lists[sub] ? sub : lists.ready.length ? 'ready' : 'scheduled'
    const time = i => new Date((tab === 'done' ? i.publishedAt : i.scheduledAt) || i.updated || 0).getTime()
    const L = [...lists[tab]].sort((a, b) => tab === 'done' ? time(b) - time(a) : time(a) - time(b))
    const groups = [['reel', 'Reels'], ['post', 'Posts'], ['story', 'Stories']].map(([k, l]) => [k, l, L.filter(i => kindOf(i) === k)])
    const section = ([k, l, list]) => list.length ? h('div.gsec', h('h3', l + ' (' + list.length + ')'),
      h('div.tgrid', list.slice(0, readyShown[k]).map(i => rthumb(i, paint))),
      list.length > readyShown[k] ? h('button.more', { onclick: () => { readyShown[k] += READY_SIZE[k] * 2; paint() } }, 'Show more ' + l.toLowerCase() + ' (' + (list.length - readyShown[k]) + ' left)') : null) : null
    m.replaceChildren(title('Ready to post', 'Reels are on top, then posts and stories. Press a picture to open it.'),
      h('div.tabs', READY_TABS.map(([k, l]) => h('a' + (k === tab ? '.on' : ''), { href: '#ready/' + k }, l, lists[k].length ? h('b', String(lists[k].length)) : null))), body)
    body.replaceChildren(...(L.length ? [
      h('div.kinds', [['all', 'All', L], ...groups].map(([k, l, list]) => h('button' + (k === readyKind ? '.on' : ''), { onclick: () => { readyKind = k; paint() } }, l + ' ' + list.length))),
      ...groups.filter(([k]) => readyKind === 'all' || readyKind === k).map(section).filter(Boolean)
    ] : [h('div.panel', empty(tab === 'ready' ? 'Nothing to approve right now. New posts from the team appear here.' : tab === 'made' ? 'No drafts at the moment.' : tab === 'scheduled' ? 'Nothing is scheduled.' : 'Nothing posted yet.', 'chat'))]))
  }
  paint()
}
// What has already gone out, to download for WhatsApp status: the reels and the middle (bottle) picture of each grid.
// Items posted from Meta Business Suite carry "Business Suite" in their note and count once their time has passed.
const wentOut = i => i.status === 'published' || (/Business Suite/.test(i.note || '') && i.scheduledAt && new Date(i.scheduledAt) <= new Date())
const outAt = i => new Date(i.publishedAt || i.scheduledAt || i.updated)
const forStatus = i => i.media?.length && (i.type === 'reel' || i.type === 'post' && /perfume photo|· bottle|^VS ·/.test(i.title))
let waShown = 24
async function wastatus(m, sub) {
  if (!T) { try { T = await tapi('state') } catch (e) { toast(e.message, true); return } } else tapi('state').then(d => { T = d; if (location.hash.startsWith('#wastatus')) paint() }).catch(() => 0)
  const paint = () => {
    const all = T.items.filter(i => forStatus(i) && wentOut(i)).sort((a, b) => outAt(b) - outAt(a))
    const tab = sub === 'reels' ? 'reels' : 'posts', L = all.filter(i => (i.type === 'reel') === (tab === 'reels'))
    const count = k => all.filter(i => (i.type === 'reel') === (k === 'reels')).length
    const card = i => { const u = i.media[0], name = 'mobee-' + i.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.' + u.split('.').pop().split('?')[0]
      return h('div.panel.wacard', mediaEl(u, '', i.cover), h('b', i.title.replace(/ · .*/, '').replace(/ \((saaf|naya|nayi)\)/, '')), h('small', pday(outAt(i))),
        h('div.row', h('a.btn.primary', { href: u, download: name }, 'Download'), shareBtn(i))) }
    m.replaceChildren(title('WhatsApp status', 'Perfume pictures and reels that are already posted. Download them and put them on your status.'),
      h('div.tabs', [['posts', 'Pictures'], ['reels', 'Reels']].map(([k, l]) => h('a' + (k === tab ? '.on' : ''), { href: '#wastatus/' + k }, l, h('b', String(count(k)))))),
      L.length ? h('div.wagrid', L.slice(0, waShown).map(card)) : h('div.panel', empty('Nothing posted yet.', 'pictures')),
      L.length > waShown ? h('button.more', { onclick: () => { waShown += 24; paint() } }, 'Show more (' + (L.length - waShown) + ' left)') : '')
  }
  paint()
}
let ADS = null, adsRange = 'last_7d', adsOpen = {}
const RANGES = [['today', 'Today'], ['yesterday', 'Yesterday'], ['last_7d', '7 days'], ['last_30d', '30 days'], ['maximum', 'All time']]
function ads() {
  const box = h('div'), load = async () => { box.replaceChildren(h('div.panel', h('small', 'Asking Meta...'))); const d = await tact('ads_list', { range: adsRange }); if (d) { ADS = d; draw() } else box.replaceChildren(h('div.panel', empty('Could not read the ads. Check the Meta setup page.', 'connect'))) }
  const live = x => x.effective === 'ACTIVE', label = x => ({ ACTIVE: 'Running', PAUSED: 'Off', CAMPAIGN_PAUSED: 'Off (campaign)', ADSET_PAUSED: 'Off (ad set)', IN_PROCESS: 'Being reviewed', PENDING_REVIEW: 'Being reviewed', DISAPPROVED: 'Rejected by Meta', WITH_ISSUES: 'Has problems', ARCHIVED: 'Archived', DELETED: 'Deleted' }[x.effective] || nice(x.effective || x.status))
  const toggle = x => h('button' + (x.status === 'ACTIVE' ? '.on' : ''), { disabled: ['ARCHIVED', 'DELETED'].includes(x.effective), onclick: async () => { const to = x.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE'; if (!confirm((to === 'PAUSED' ? 'Turn OFF "' : 'Turn ON "') + x.name + '"?' + (to === 'ACTIVE' ? '\nMeta will start spending your budget.' : ''))) return; if (await tact('ads_toggle', { id: x.id, status: to }, to === 'ACTIVE' ? 'Turned on' : 'Turned off')) load() } }, x.status === 'ACTIVE' ? 'Turn off' : 'Turn on')
  const nums = x => h('small', rs(x.spend) + ' spent · reach ' + x.reach.toLocaleString('en-IN') + ' · ' + x.clicks + ' clicks · ' + x.ctr + '% click rate' + (x.cpc ? ' · Rs. ' + x.cpc + ' per click' : '') + ' · ' + x.chats + ' chats' + (x.results ? ' · ' + x.results + ' orders/leads' : ''))
  const budget = x => x.daily ? 'Rs. ' + x.daily.toLocaleString('en-IN') + ' a day' : x.lifetime ? 'Rs. ' + x.lifetime.toLocaleString('en-IN') + ' in total' : null
  const row = (x, kids, kind) => h('div.adrow', h('div.tr', h('span', h('i.dot' + (live(x) ? '.on' : '')), ' ', h('b', x.name || '(no name)'), h('br'), h('small', [label(x), budget(x), x.objective && nice(x.objective.replace(/^OUTCOME_/, '').toLowerCase())].filter(Boolean).join(' · '))), h('span.row', kids.length ? h('button', { onclick: () => { adsOpen[x.id] = !adsOpen[x.id]; draw() } }, adsOpen[x.id] ? 'Hide ' + kind : 'Show ' + kids.length + ' ' + kind) : null, toggle(x))), nums(x), adsOpen[x.id] ? h('div', { style: 'margin:8px 0 0 18px' }, kids) : null)
  const draw = () => {
    const put = (...k) => box.replaceChildren(...k.filter(x => x !== null && x !== undefined && x !== false))
    const A = ADS, tot = A.campaigns.reduce((s, c) => ({ spend: s.spend + c.spend, reach: s.reach + c.reach, clicks: s.clicks + c.clicks, chats: s.chats + c.chats }), { spend: 0, reach: 0, clicks: 0, chats: 0 })
    put(
      A.errors?.length ? h('div.panel', h('b', 'Meta said:'), A.errors.map(e => h('p.bad', e))) : null,
      h('div.panel', h('div.tr', h('span', h('b', A.account?.name || 'Ad account'), h('br'), h('small', A.account?.error || ('Spent so far ' + rs((A.account?.amount_spent || 0) / 100) + ' · ' + (A.account?.account_status === 1 ? 'account active' : 'check account status in Meta')))), h('span.row', RANGES.map(([k, l]) => h('button' + (k === adsRange ? '.primary' : ''), { onclick: () => { adsRange = k; load() } }, l)))),
        h('div.tr', h('b', 'All campaigns, ' + RANGES.find(r => r[0] === A.range)[1].toLowerCase()), h('small', rs(tot.spend) + ' spent · reach ' + tot.reach.toLocaleString('en-IN') + ' · ' + tot.clicks + ' clicks · ' + tot.chats + ' chats'))),
      A.campaigns.length ? h('div.panel', panelTitle('money', 'Campaigns'), A.campaigns.map(c => row(c, A.adsets.filter(s => s.parent === c.id).map(s => row(s, A.ads.filter(a => a.parent === s.id).map(a => row(a, [], '')), 'ads')), 'ad sets'))) : (A.errors?.length ? null : h('div.panel', empty('No campaigns in this ad account yet.', 'money'))),
      h('small', 'Updated ' + ago(A.at) + '. Turning something off stops it right away in Meta. Turning it on starts spending.'))
  }
  if (ADS) draw(); else load()
  const top = h('div', h('p.row', h('button', { onclick: load }, 'Refresh from Meta')))
  return [top, box]
}
// ---- Team chat: who asked whom what, and what came back ----
let chatView = 'waiting'
const chatName = id => id === 'owner' ? 'You' : id === 'all' ? 'Everyone' : (T.agents.find(a => a.id === id)?.name || nice(id))
function chatThreads() {
  const by = {}
  for (const c of T.chat || []) (by[c.thread] = by[c.thread] || []).push(c)
  return Object.values(by).map(msgs => {
    const root = msgs[0], last = msgs[msgs.length - 1], open = last.from === root.from
    return { id: root.id, msgs, root, last, open, onYou: open && (last.to === 'owner') }
  }).sort((a, b) => new Date(b.last.t) - new Date(a.last.t))
}
const chatWaiting = () => (T.chat ? chatThreads().filter(x => x.onYou).length : 0)
function chat() {
  const box = h('div'), draw = () => {
    const all = chatThreads(), shown = chatView === 'waiting' ? all.filter(x => x.open) : all
    const to = h('select', {}, T.agents.map(a => h('option', { value: a.id }, a.name)), h('option', { value: 'all' }, 'Everyone')), txt = h('textarea', { rows: 3, placeholder: 'Ask your team something, or give an instruction...', maxlength: 2000 })
    const send = async () => { if (!txt.value.trim()) { toast('Write a message first', true); return } if (await tact('chat_send', { to: to.value, text: txt.value }, 'Sent')) draw() }
    const reply = th => {
      const r = h('input', { placeholder: 'Write a reply...', maxlength: 2000 }), who = th.last.from === 'owner' ? th.last.to : th.last.from
      const go = async () => { if (!r.value.trim()) return; if (await tact('chat_send', { to: who, text: r.value, replyTo: th.last.id }, 'Sent')) draw() }
      r.onkeydown = e => { if (e.key === 'Enter') go() }
      return h('div.row', r, h('button.primary', { onclick: go }, 'Reply'))
    }
    box.replaceChildren(
      h('div.panel', panelTitle('chat', 'Ask the team'), h('div.chatform', h('label.field', h('span', 'To'), to), h('label.field.wide', h('span', 'Message'), txt)), h('p.row', h('button.primary', { onclick: send }, 'Send message'), h('small', 'Agents read this when they start work and answer here.'))),
      h('div.tabs', [['waiting', 'Waiting for an answer'], ['all', 'All conversations']].map(([k, l]) => h('a' + (k === chatView ? '.on' : ''), { href: 'javascript:void 0', onclick: e => { e.preventDefault(); chatView = k; draw() } }, l))),
      shown.length ? h('div', shown.map(th => h('div.panel.thread', h('div.tr', h('span', h('b', chatName(th.root.from)), ' asked ', h('b', chatName(th.root.to))), h('span.row', h('span.tag.' + (th.open ? 's-review' : 's-published'), th.open ? 'Waiting for ' + chatName(th.last.to) : 'Answered'), h('small', ago(th.last.t)))),
        th.msgs.map(c => h('div.msg' + (c.from === 'owner' ? '.mine' : ''), h('small', chatName(c.from) + ' to ' + chatName(c.to) + ' · ' + ago(c.t)), h('p', c.text))),
        reply(th)))) : h('div.panel', empty(chatView === 'waiting' ? 'No open questions. Nothing is waiting for an answer.' : 'No conversations yet. Send the first message above.', 'chat')),
      h('small', 'When agents talk to each other they write it here too, so you can follow who asked what and what came back.'))
  }
  draw()
  return [box]
}
function activity() {
  return [h('div.panel', T.log.length ? T.log.map(l => h('div.tr', h('span', h('b', T.agents.find(a => a.id === l.who)?.name || nice(l.who)), ' ' + l.text), h('small', ago(l.t)))) : empty('Nothing yet.', 'clock'))]
}
function setup() {
  const M = T.meta, f = {}
  const inp = (k, l, ph, secret) => { f[k] = h('input', { value: secret ? '' : (M[k] || ''), placeholder: ph || '', type: secret ? 'password' : 'text', autocomplete: 'off' }); return h('label.field' + (secret ? '.wide' : ''), h('span', l), f[k]) }
  const rep = M.checked?.report
  const show = r => !r ? null : r.error ? h('small.bad', r.error) : h('small.good', 'Connected: ' + (r.name || '@' + r.username))
  const keyBox = h('div'), showKey = (t, k) => keyBox.replaceChildren(h('div.panel.keybox', h('b', t), h('code', k), h('button', { onclick: () => navigator.clipboard?.writeText(k).then(() => toast('Copied')) }, 'Copy'), h('small', 'Shown once. Save it where you keep passwords.')))
  const brief = () => `You are part of the Mobee Scents content team. Work only through the Team API of mobeescents.com. Never post anything yourself: add items for the owner to approve.\n\nBase: https://mobeescents.com/api/team.php\nHeader on every call: Authorization: Bearer <TEAM TOKEN>\n\n- GET ?a=state  (see everything)\n- POST ?a=item  {"title","type":"post|carousel|reel|story","caption","media":["/uploads/team/x.jpg"],"platforms":["facebook","instagram"],"scheduledAt":"2026-12-20T13:00:00+05:00","status":"draft|rendering|review","agent":"planner|designer|video|publisher|ads"}  (send an "id" to update an item; status "review" puts it in the owner's approval list)\n- POST ?a=upload  multipart file=@picture.jpg or reel.mp4 -> {"url"}\n- POST ?a=agent  {"id":"video","status":"idle|working|waiting|blocked","note":"short line","log":"what you just did"}\n\nBrand rules: no prices, advance payment only (never cash on delivery), never invent customer reviews, bottle and label must match the real ones. Report your status often so the owner sees it in the Team window.`
  return [h('div.panel', panelTitle('connect', '1. Connect Meta (official)'), h('p.note', 'You create this once in Meta for Developers. Choose "Other" > "Business" app, add Facebook Login for Business or use Graph API Explorer to make a long-lived Page access token with these permissions: pages_manage_posts, pages_read_engagement, pages_show_list, instagram_basic, instagram_content_publish, ads_read. Then paste the IDs and token here. The token is stored only on your server and never shown again.'),
    h('div.form', inp('pageId', 'Facebook Page ID', '61593584866396'), inp('igId', 'Instagram business account ID', 'numbers only'), inp('adAccount', 'Ad account number (optional)', 'numbers only, without act_'), inp('notifyEmail', 'Email me when a post or video is ready and when it is posted', 'you@example.com'), inp('token', M.connected ? 'Page access token (saved, paste a new one to replace)' : 'Page access token', '', true), inp('adsToken', M.hasAdsToken ? 'Ads token (saved)' : 'Ads token (only if the page token cannot read ads)', '', true)),
    h('p.row', h('button.primary', { onclick: async () => { const b = Object.fromEntries(Object.entries(f).map(([k, e]) => [k, e.value.trim()]).filter(([k, v]) => v !== '' || !['token', 'adsToken'].includes(k))); if (await tact('meta_save', b, 'Saved')) draw() } }, 'Save'),
      h('button', { onclick: async () => { if (await tact('meta_check', {}, 'Checked')) draw() } }, 'Test the connection')),
    tokenLeft() ? h('p' + (tokenLeft().bad ? '.bad' : '.good'), h('b', tokenLeft().text)) : null,
    rep ? h('div', rep.page ? h('div', h('small', 'Facebook: '), show(rep.page)) : null, rep.instagram ? h('div', h('small', 'Instagram: '), show(rep.instagram)) : null, rep.ads ? h('div', h('small', 'Ads: '), rep.ads.error ? h('small.bad', rep.ads.error) : h('small.good', 'Connected: ' + rep.ads.name)) : null, h('small', 'Checked ' + ago(M.checked.at))) : null),
    h('div.panel', panelTitle('team', '2. Let your chat agents use the window'), h('p.note', 'Make a key for your agents. Give them the brief below. They can add drafts, upload pictures and videos and report their status. They cannot approve or post.'),
      h('p.row', h('button', { onclick: async () => { if (T.hasAgentToken && !confirm('This replaces the old key. Agents using it must get the new one. Continue?')) return; const d = await tact('keys', { kind: 'token' }); if (d) showKey('Agent key', d.key) } }, T.hasAgentToken ? 'Make a new agent key' : 'Make the agent key'), h('button', { onclick: () => navigator.clipboard?.writeText(brief()).then(() => toast('Brief copied, paste it into your agents')) }, 'Copy the agent brief')), keyBox),
    h('div.panel', panelTitle('clock', '3. Timer for scheduled posts'), h('p.note', 'In Hostinger hPanel > Advanced > Cron Jobs add one job every 5 minutes with the command shown after you press the button. Without it, scheduled posts go out only when you open this page.'),
      h('p.row', h('button', { onclick: async () => { const d = await tact('keys', { kind: 'cron' }); if (d) showKey('Cron command', `curl -s "https://mobeescents.com/api/team.php?a=cron&key=${d.key}" > /dev/null`) } }, T.hasCronKey ? 'Show a new timer command' : 'Make the timer command')))]
}
