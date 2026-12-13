import { motion, useTransform } from 'framer-motion'

/*
  Hand-built previews of the three live products, drawn in each product's own
  design language (colours, typefaces and signature components taken from the
  live sites). Every preview uses the same browser frame at the same size and
  position, plus one floating piece of that product's UI, so the three cards
  line up. Everything is sized in `em` off the card's width (container query
  units), so a preview scales as one image from phones to wide screens.
  `p` is a scroll-progress MotionValue (0 → 1) used for parallax.
*/

function Browser({ url, children, style }) {
  return (
    <motion.div className="bw" style={style}>
      <div className="bw__bar">
        <span className="bw__dots"><i /><i /><i /></span>
        <span className="bw__url">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" /></svg>
          {url}
        </span>
        <span className="bw__dots bw__dots--ghost"><i /><i /><i /></span>
      </div>
      <div className="bw__page">{children}</div>
    </motion.div>
  )
}

// Shared parallax: the window drifts a little, the floating piece a lot more.
function useFloat(p, spread = 1) {
  return {
    win: useTransform(p, [0, 1], [34, -34]),
    y: useTransform(p, [0, 1], [90 * spread, -110 * spread]),
    r: useTransform(p, [0, 1], [5, -4]),
  }
}

/* ---------------- Deals by KEQA ---------------- */
const flyers = [
  { title: 'LULU Offers Qatar', store: 'Lulu Hypermarket', when: '12 – 26 Dec', art: 'SAVERS', tone: 'red' },
  { title: 'Fashion Store', store: 'Lulu Hypermarket', when: '9 – 22 Dec', art: 'FASHION STORE', tone: 'teal' },
  { title: 'Winter Family Deals', store: 'Paris Hypermarket', when: '9 – 14 Dec', art: 'WINTER DEALS', tone: 'blue', left: '1d left' },
]

function Flyer({ f, big }) {
  return (
    <div className={`kq-flyer kq-flyer--${f.tone} ${big ? 'kq-flyer--big' : ''}`}>
      <span className="kq-flyer__art">{f.art}</span>
      <span className="kq-flyer__tag">Supermarkets</span>
      {f.left && <span className="kq-flyer__left">{f.left}</span>}
      <div className="kq-flyer__meta">
        <small>{f.store}</small>
        <b>{f.title}</b>
        <span className="kq-flyer__row">{f.when}<em>Active</em></span>
        <span className="kq-flyer__view">View</span>
      </div>
    </div>
  )
}

export function KeqaMock({ p }) {
  const { win, y, r } = useFloat(p)
  return (
    <div className="mock mock--keqa">
      <Browser url="dealsbykeqa.com" style={{ y: win }}>
        <div className="kq">
          <header className="kq__nav">
            <span className="kq__logo"><b>DEALS</b><small>BY KEQA</small></span>
            <span className="kq__seg"><em>Shop Deals</em><span>Online Deals</span></span>
            <span className="kq__right"><i className="kq__search" /><em>Sign in</em></span>
          </header>
          <div className="kq__cats">
            {['All Offers', 'Supermarkets', 'Food & Drinks', 'Jewellery', 'Property'].map((c, i) => (
              <span key={c} className={i === 0 ? 'on' : ''}>{c}</span>
            ))}
          </div>
          <div className="kq__hero">
            <b><em>Supermarket Flyers</em> and Shopping Deals in Qatar</b>
            <span className="kq__lines"><i /><i /></span>
            <span className="kq__count"><i />5 flyers</span>
          </div>
          <div className="kq__stores">
            <span className="on">All</span><span className="lulu">LuLu</span><span className="grand">Grand</span><span className="paris">paris</span>
          </div>
          <div className="kq__grid">
            {flyers.map((f) => <Flyer key={f.title} f={f} />)}
          </div>
        </div>
      </Browser>
      <motion.div className="mock__float mock__float--card" style={{ y, rotate: r }}>
        <Flyer f={flyers[2]} big />
      </motion.div>
      <motion.div className="kq-note" style={{ y: win }}>
        <span className="kq-note__icon">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg>
        </span>
        <span><b>New flyer just dropped</b><small>Paris Hypermarket · now</small></span>
      </motion.div>
    </div>
  )
}

/* ---------------- DQD Gaming ---------------- */
// Flowing strands like the contour artwork on the live hero.
const strands = Array.from({ length: 18 }, (_, k) => {
  const x = 118 + k * 3.4
  return `M${x} -6 C${x - 34 + k} 26, ${x + 30 - k * 0.6} 58, ${x - 12} 82 S${x + 24} 112, ${x + 8} 130`
})

export function DqdMock({ p }) {
  const { win, y, r } = useFloat(p)
  return (
    <div className="mock mock--dqd">
      <Browser url="dqdgaming.com" style={{ y: win }}>
        <div className="dq">
          <svg className="dq__contour" viewBox="0 0 200 124" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
            {strands.map((d) => <path key={d} d={d} />)}
          </svg>
          <header className="dq__nav">
            <span className="dq__logo"><b>DQD</b><small>GAMING HUB</small></span>
            <span className="dq__right"><i className="dq__ico" /><em>Sign in →</em><i className="dq__ico dq__ico--menu" /></span>
          </header>
          <span className="dq__open"><i />Opens today at 3 PM<small>· today · till 3 AM</small></span>
          <h4 className="dq__h"><span>Your crew.</span><span>Your screen.</span><span className="dq__blue">Match nights</span></h4>
          <p className="dq__p">Kochi&apos;s friendliest gaming lounge — pick a game, choose your time, bring your people.</p>
          <div className="dq__btns"><em className="dq__book">Book without sign in →</em><em className="dq__live"><i />View live café</em></div>
          <div className="dq__hours"><b>3 PM – 3 AM</b><small>Open daily</small></div>
        </div>
      </Browser>
      <motion.div className="mock__float mock__float--ticket" style={{ y, rotate: r }}>
        <div className="dq-ticket">
          <div className="dq-ticket__main">
            <small>Private screening <span>Space 11</span></small>
            <b>₹300<span>per hour<br />whole room</span></b>
            <em>Big screen · Sound system · Full HD</em>
          </div>
          <div className="dq-ticket__stub">
            <small>Admit</small>
            <b>8</b>
            <small>Guests</small>
            <span className="dq-ticket__bars" />
          </div>
        </div>
      </motion.div>
    </div>
  )
}

/* ---------------- Loveland Holidays ---------------- */
function Shore() {
  return (
    <svg className="lv__scene" viewBox="0 0 200 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="lv-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5d86b8" />
          <stop offset="1" stopColor="#bcd8ea" />
        </linearGradient>
        <linearGradient id="lv-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2aa6c8" />
          <stop offset="1" stopColor="#0d6f9c" />
        </linearGradient>
      </defs>
      <rect width="200" height="124" fill="url(#lv-sky)" />
      <path d="M0 70c20-8 40-10 62-6s40 2 62-4 50-4 76 2v14H0Z" fill="#2f6b3e" />
      <path d="M0 76h200v48H0Z" fill="url(#lv-sea)" />
      <path d="M0 76c30 3 70 3 100 0s70-3 100 0" stroke="#e9f6fb" strokeOpacity=".7" strokeWidth="1" fill="none" />
      {[14, 34, 150, 172, 188].map((x, i) => (
        <g key={x} stroke="#1d3b26" strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d={`M${x} 72c0-14 2-24 ${i % 2 ? -4 : 4}-32`} />
          <path d={`M${x + (i % 2 ? -4 : 4)} 40c6 0 10 4 12 8M${x + (i % 2 ? -4 : 4)} 40c-6 0-10 4-11 8M${x + (i % 2 ? -4 : 4)} 40c4-4 9-5 13-4`} />
        </g>
      ))}
      <path d="M70 92h34l-4 5H74Z" fill="#f4f1ea" />
      <path d="M118 100h26l-3 4h-20Z" fill="#f4f1ea" />
    </svg>
  )
}

function Backwater() {
  return (
    <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="120" fill="#f6c58c" />
      <circle cx="150" cy="40" r="16" fill="#fff1cf" opacity=".9" />
      <path d="M0 72h200v48H0Z" fill="#2c8c9e" />
      <path d="M56 72h72l-8 10H66Z" fill="#3b2a1a" />
      <path d="M66 72c6-14 42-14 52 0" fill="#c9a36b" />
      <path d="M16 72c0-24 4-38 8-44M24 28c8 2 12 8 14 12M24 28c-8 0-14 4-16 10M176 72c0-20-2-34-6-42M170 30c7 0 12 4 14 9M170 30c-6 1-11 5-12 10" stroke="#1f3b2a" strokeWidth="3" fill="none" />
      <path d="M10 92h40M90 100h50M150 88h36" stroke="#fff" strokeOpacity=".5" strokeWidth="2" />
    </svg>
  )
}

export function LovelandMock({ p }) {
  const { win, y, r } = useFloat(p)
  return (
    <div className="mock mock--loveland">
      <Browser url="lovelandholidays.com" style={{ y: win }}>
        <div className="lv">
          <Shore />
          <header className="lv__nav">
            <span className="lv__logo">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
              Loveland Holidays
            </span>
            <span className="lv__links"><span>Home</span><span>About</span><span>Services</span><span>Tours</span><span>Contact</span></span>
            <em className="lv__enq">Enquire Now</em>
          </header>
          <div className="lv__hero">
            <span className="lv__eyebrow">✦ Kerala · South India · Premium Travel</span>
            <h4><span>Welcome to</span><em>Loveland Holidays</em></h4>
            <span className="lv__tag">Wander | Wonder | Relax</span>
            <div className="lv__btns"><em className="lv__primary">Explore Packages</em><em className="lv__ghost">Contact Us</em></div>
            <div className="lv__stats">
              <span><b>500+</b><small>Happy families</small></span>
              <span><b>12+</b><small>Years</small></span>
              <span><b>50+</b><small>Destinations</small></span>
            </div>
          </div>
        </div>
      </Browser>
      <motion.div className="mock__float mock__float--tour" style={{ y, rotate: r }}>
        <div className="lv-card">
          <div className="lv-card__img"><Backwater /><span>Backwaters</span></div>
          <div className="lv-card__body">
            <h5>Alleppey</h5>
            <p>Houseboats, palms and slow golden evenings.</p>
            <span className="lv-card__wa">Chat on WhatsApp</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export const mocks = { keqa: KeqaMock, dqd: DqdMock, loveland: LovelandMock }
