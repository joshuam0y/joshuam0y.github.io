const $ = s => document.querySelector(s)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

// Name: letters near the cursor get wider, the rest get narrower, so the word keeps its length.
const words = [...document.querySelectorAll('.stretch')].map(w => { w.innerHTML = [...w.textContent].map(c => `<i>${c}</i>`).join(''); return [...w.children] })
const stretch = f => words.forEach(ls => { const g = ls.map((_, i) => f((i + .5) / ls.length)), avg = g.reduce((a, b) => a + b) / g.length; ls.forEach((l, i) => l.style.setProperty('--wd', Math.max(50, Math.min(150, 100 + (g[i] - avg) * 90)).toFixed(1))) })
if (!calm) {
  let t0 = 0; const intro = t => { t0 = t0 || t; const k = Math.min(1, (t - t0) / 1600), c = -.3 + 1.6 * k; stretch(x => Math.exp(-(((x - c) / .25) ** 2))); if (k < 1) requestAnimationFrame(intro); else stretch(() => 0) }
  requestAnimationFrame(intro)
  if (matchMedia('(hover:hover)').matches) $('#hero').addEventListener('pointermove', e => { const r = $('h1').getBoundingClientRect(), c = (e.clientX - r.left) / Math.min(r.width, innerWidth * .4); stretch(x => Math.exp(-(((x - c) / .3) ** 2))) })
}

// Power mix: 100 dots
$('#mix').innerHTML = Array.from({ length: 100 }, (_, i) => `<i class="${i < 57 ? 'g' : i < 67 ? 'r' : ''}"></i>`).join('')

// Baseball simulator. Runs follow a negative binomial, which spreads out more than a coin-flip model, like real scores do.
const cdf = m => { const v = 1.1, r = m / v, p = 1 / (1 + v); let q = p ** r, s = q; const out = [s]; for (let k = 1; k < 40; k++) { q *= (k - 1 + r) / k * (1 - p); s += q; out.push(s) } return out }
const pick = c => { const u = Math.random(); let k = 0; while (k < 39 && u > c[k]) k++; return k }
let run = 0
function draw(b, n) {
  const max = Math.max(...b, 1), w = 620 / 21
  $('#hist').innerHTML = b.map((v, i) => { if (i === 10) return ''; const h = v / max * 145; return `<rect x="${i * w + 2}" y="${150 - h}" width="${w - 4}" height="${h}" rx="3" fill="${i > 10 ? '#ff7b39' : '#9fe3dc'}"/>` }).join('') +
    '<text x="0" y="178">Away wins by 10+</text><text x="310" y="178" text-anchor="middle">1-run games</text><text x="620" y="178" text-anchor="end">Home wins by 10+</text>'
}
function play() {
  const id = ++run, H = +$('#h').value, A = +$('#a').value, ch = cdf(H), ca = cdf(A), xh = cdf(H / 9), xa = cdf(A / 9), b = Array(21).fill(0), T = 100000; let n = 0, win = 0
  const step = () => {
    if (id !== run) return
    for (let i = 0; i < (calm ? T : 2500); i++) { let d = pick(ch) - pick(ca); while (!d) d = pick(xh) - pick(xa); if (d > 0) win++; b[Math.max(-10, Math.min(10, d)) + 10]++; n++ }
    draw(b, n)
    if (n < T) { $('#res').textContent = `${n.toLocaleString()} games played`; requestAnimationFrame(step) }
    else $('#res').textContent = `Home wins ${(win / T * 100).toFixed(1)}%, away wins ${(100 - win / T * 100).toFixed(1)}%.`
  }
  step()
  if (window.FIELD) FIELD.set($('#mlb'), 'games', .9)
}
$('#sim').addEventListener('submit', e => { e.preventDefault(); play() })
for (const k of ['h', 'a']) $('#' + k).addEventListener('input', e => { $('#' + k + 'o').textContent = (+e.target.value).toFixed(1) })

// Well-rounded ball: each side is something real.
const SIDES = [
  ['Code', 'Where I started. Five live projects on this page, from a multiplayer game to a baseball simulator.'],
  ['AI', 'I put Gemini to work sorting 4,500+ news stories at my co-op and answering questions on my NFL site. My master\'s will be in AI.'],
  ['Basketball', 'I play it, coach it, referee it and build games about it.'],
  ['Baseball', 'I tested whether hot hitters stay hot. They didn\'t: .232 the next game, against .241 for everyone in between. So I took hot streaks out of my model.'],
  ['Teaching', 'I helped teach intro data science to 240+ students. Explaining something is how I find out if I really get it.'],
  ['Business', 'I led a team of 4 interns at a startup and learned to email people who hadn\'t asked to hear from me.'],
]
const on = [1, 0, 0, 0, 0, 0]
$('#sides').innerHTML = SIDES.map(([n], i) => `<button type="button" aria-pressed="${!i}" data-i="${i}">${n}</button>`).join('')
$('#say').textContent = SIDES[0][1]
$('#sides').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return
  const i = +b.dataset.i; on[i] ^= 1; b.setAttribute('aria-pressed', !!on[i])
  const n = on.reduce((a, c) => a + c)
  $('#say').textContent = (on[i] ? SIDES[i][1] : `Without ${SIDES[i][0] === 'AI' ? 'AI' : SIDES[i][0].toLowerCase()}, that side caves in.`) + (n === 6 ? ' That\'s all six, and now it rolls.' : '')
  if (window.FIELD) FIELD.set($('#round'), 'round:' + on.join(''), .06)
})

// Experience: [title, place, dates, start, end, details]. Dates are decimal years; the bar marks the full months worked.
const Y0 = 2019.5, Y1 = 2027, m = (y, mo) => y + mo / 12
const JOBS = [
  ['AI Research Assistant Co-op', 'Northeastern Sustainability Incubator', 'Jun to Dec 2026', m(2026, 5), m(2026, 12), 'Built data tools for the university\'s sustainability office: a public map of 506 faculty and staff, a map of 7,800+ courses, an hourly news tracker, and a model trained on about 5,000 courses that suggests sustainability labels for staff to check.'],
  ['Teaching Assistant, Foundations of Data Science', 'Khoury College, Northeastern', 'Jan to May 2026', m(2026, 0), m(2026, 5), 'Taught, graded and proctored for 240+ students across 3 sections, covering Python and linear algebra.'],
  ['Intramural Sports Official', 'Northeastern', 'May 2025 to now', m(2025, 4), Y1, 'Referee basketball and flag football, make the calls in real time, and keep games running.'],
  ['Business Development Intern', 'Growth Street', 'Jun to Aug 2024', m(2024, 5), m(2024, 8), 'Researched 700 possible school and university clients, reached out to 150+, and led a team of 4 interns at an early-stage startup.'],
  ['Recreational Sports Production Manager', 'Trojan Event Services, USC', 'Dec 2023 to May 2024', m(2023, 11), m(2024, 5), 'Scheduled 330+ events on USC\'s courts and fields for 800 clients, and helped run 5 special events.'],
  ['Volunteer Assistant Coach', 'Boston Hurricanes youth basketball', 'Sep 2019 to now', m(2019, 8), Y1, 'Help run free clinics in Malden, Quincy and Chinatown, coach players ages 10 to 18, and help organize 1 to 3 tournaments a year. Coaching since 2021.'],
]
const pc = y => (y - Y0) / (Y1 - Y0) * 100
$('#years').innerHTML = [2020, 2022, 2024, 2026].map(y => `<span style="left:${pc(y)}%">${y}</span>`).join('')
$('#jobs').innerHTML = JOBS.map(([t, p, d, a, b, x], i) => `<details${i ? '' : ' open'}><summary><div><h3>${t}</h3><small>${p}, ${d}</small></div><div class="track"><i style="left:${pc(a)}%;width:${pc(b) - pc(a)}%"></i></div></summary><p><span>${x}</span></p></details>`).join('')

// Photos
if (SITE.PHOTOS.length) { const g = $('#gallery'); g.hidden = false; for (const { src, text } of SITE.PHOTOS) { const f = document.createElement('figure'), im = new Image(), c = document.createElement('figcaption'); im.src = src; im.alt = text; im.loading = 'lazy'; c.textContent = text; f.append(im, c); g.append(f) } }
