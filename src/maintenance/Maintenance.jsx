import { useEffect, useRef, useState } from 'react'
import Logo from '../components/Logo'
import { MAINTENANCE_UNTIL } from '../config'
import './maintenance.css'

const TELEGRAM = 'https://t.me/traderSadnan1'
// The site reopens by itself at this moment (see src/main.jsx); the countdown runs to it.
const REOPEN_AT = new Date(MAINTENANCE_UNTIL).getTime()
const PROGRESS = 72

const TASKS = [
  ['নতুন লেসন ও কোর্স', 90],
  ['নতুন ট্রেডিং স্ট্র্যাটেজি', 70],
  ['আরও দ্রুত ওয়েবসাইট', 55],
]

const STATUS_LINES = [
  'নতুন লেসন আপলোড হচ্ছে',
  'ট্রেডিং স্ট্র্যাটেজি সাজানো হচ্ছে',
  'চার্ট অ্যানালাইসিস টুল তৈরি হচ্ছে',
  'ওয়েবসাইট আরও দ্রুত করা হচ্ছে',
]

// Pair names only, no prices: the ticker is decoration, not market data.
const TICKER = [
  ['EUR/USD', 'up'],
  ['GBP/USD', 'down'],
  ['XAU/USD', 'up'],
  ['USD/JPY', 'up'],
  ['BTC/USD', 'down'],
  ['GBP/JPY', 'up'],
  ['AUD/USD', 'down'],
  ['EUR/JPY', 'up'],
]

const FIELD_SYMBOLS = ['$', '€', '£', '¥', '₿', '৳', '▲', '▼', '▲']
const ORBIT_SYMBOLS = ['$', '৳', '€', '₿', '£', '¥']

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'
const toBn = (n, pad = 2) =>
  String(n)
    .padStart(pad, '0')
    .replace(/\d/g, (d) => BN_DIGITS[d])

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Currency symbols floating upward at different depths, linked like a network, pushed away by the pointer.
function SymbolField() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = prefersReducedMotion()
    const pointer = { x: -9999, y: -9999 }
    let w = 0
    let h = 0
    let parts = []
    let raf = 0

    const spawn = (y) => {
      const z = Math.random()
      return {
        x: Math.random() * w,
        y: y ?? Math.random() * h,
        z,
        s: FIELD_SYMBOLS[Math.floor(Math.random() * FIELD_SYMBOLS.length)],
        vx: (Math.random() - 0.5) * 0.2,
        vy: -(0.15 + z * 0.5),
        size: 11 + z * 22,
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      parts = Array.from({ length: Math.round(Math.min(64, (w * h) / 24000)) }, () => spawn())
    }

    const tint = (p, a) =>
      p.s === '▲' ? `rgba(22, 199, 132, ${a})` : p.s === '▼' ? `rgba(234, 57, 67, ${a})` : `rgba(224, 180, 90, ${a})`

    const draw = () => {
      ctx.clearRect(0, 0, w, h)

      ctx.lineWidth = 1
      for (let i = 0; i < parts.length; i++) {
        for (let j = i + 1; j < parts.length; j++) {
          const d = Math.hypot(parts[i].x - parts[j].x, parts[i].y - parts[j].y)
          if (d < 120) {
            ctx.strokeStyle = `rgba(46, 230, 166, ${(1 - d / 120) * 0.1})`
            ctx.beginPath()
            ctx.moveTo(parts[i].x, parts[i].y)
            ctx.lineTo(parts[j].x, parts[j].y)
            ctx.stroke()
          }
        }
      }

      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (const p of parts) {
        const dx = p.x - pointer.x
        const dy = p.y - pointer.y
        const d = Math.hypot(dx, dy)
        if (d < 150 && d > 0) {
          p.x += (dx / d) * (150 - d) * 0.06
          p.y += (dy / d) * (150 - d) * 0.06
        }
        if (!still) {
          p.x += p.vx
          p.y += p.vy
        }
        if (p.y < -40) Object.assign(p, spawn(h + 40))
        if (p.x < -40) p.x = w + 40
        if (p.x > w + 40) p.x = -40

        ctx.font = `700 ${p.size}px "Space Grotesk", "Hind Siliguri", system-ui, sans-serif`
        ctx.fillStyle = tint(p, 0.08 + p.z * 0.3)
        ctx.fillText(p.s, p.x, p.y)
      }

      if (!still) raf = requestAnimationFrame(draw)
    }

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
    }
    const onLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} className="mt-field" aria-hidden="true" />
}

// Leans the dial toward the pointer for a little depth.
function useTilt() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || window.matchMedia('(pointer: coarse)').matches) return undefined

    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
      const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
      el.style.setProperty('--rx', `${(0.5 - py) * 14}deg`)
      el.style.setProperty('--ry', `${(px - 0.5) * 14}deg`)
    }
    const onLeave = () => {
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
    }

    window.addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return ref
}

function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const left = Math.max(0, target - now)
  return {
    done: left === 0,
    days: Math.floor(left / 86400000),
    hours: Math.floor(left / 3600000) % 24,
    minutes: Math.floor(left / 60000) % 60,
    seconds: Math.floor(left / 1000) % 60,
  }
}

// Bangla is split by word, never by letter, so conjuncts and vowel signs stay whole.
function Words({ text, start = 0 }) {
  return text.split(' ').map((word, i) => (
    <span key={i} className="mt-word" style={{ '--d': `${start + i * 0.14}s` }}>
      {word}
    </span>
  ))
}

function StatusLine() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % STATUS_LINES.length), 2800)
    return () => clearInterval(id)
  }, [])
  return (
    <p className="mt-status-line">
      <span className="mt-prompt" aria-hidden="true">
        &gt;_
      </span>
      <span key={i} className="mt-status-text">
        {STATUS_LINES[i]}...
      </span>
      <span className="mt-caret" aria-hidden="true" />
    </p>
  )
}

// The centrepiece: a trading-clock dial. Days left in the middle, upgrade progress on the arc,
// currency symbols in orbit and a dot that steps once a second.
function Dial({ days, seconds }) {
  const r = 150
  const length = 2 * Math.PI * r
  const ticks = Array.from({ length: 120 }, (_, i) => i)
  const tilt = useTilt()

  return (
    <div className="mt-dial" ref={tilt}>
      <svg viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <linearGradient id="mt-arc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2ee6a6" />
            <stop offset="100%" stopColor="#e0b45a" />
          </linearGradient>
          <radialGradient id="mt-core" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#13213a" />
            <stop offset="100%" stopColor="#070c18" />
          </radialGradient>
        </defs>

        <g className="mt-ticks">
          {ticks.map((i) => (
            <line
              key={i}
              x1="200"
              y1={i % 10 === 0 ? 4 : 10}
              x2="200"
              y2="20"
              className={i % 10 === 0 ? 'mt-tick-major' : 'mt-tick-minor'}
              transform={`rotate(${i * 3} 200 200)`}
            />
          ))}
        </g>

        <circle className="mt-arc-track" cx="200" cy="200" r={r} />
        <circle
          className="mt-arc"
          cx="200"
          cy="200"
          r={r}
          style={{ '--len': length, '--off': length * (1 - PROGRESS / 100) }}
          transform="rotate(-90 200 200)"
        />

        <g className="mt-orbit">
          <circle className="mt-orbit-ring" cx="200" cy="200" r="118" />
          {ORBIT_SYMBOLS.map((s, i) => {
            const a = (i / ORBIT_SYMBOLS.length) * Math.PI * 2
            return (
              <g key={s} transform={`translate(${200 + Math.cos(a) * 118} ${200 + Math.sin(a) * 118})`}>
                <circle className="mt-orbit-dot" r="15" />
                <text className="mt-orbit-sym" textAnchor="middle" dominantBaseline="central">
                  {s}
                </text>
              </g>
            )
          })}
        </g>

        <circle className="mt-core" cx="200" cy="200" r="96" />
        <g className="mt-sweep" style={{ transform: `rotate(${seconds * 6}deg)` }}>
          <circle className="mt-sweep-dot" cx="200" cy="96" r="4.5" />
        </g>
      </svg>

      <div className="mt-dial-center">
        <span className="mt-dial-top">সেশন আবার খুলবে</span>
        <span key={days} className="mt-dial-days">
          {toBn(days)}
        </span>
        <span className="mt-dial-unit">দিন বাকি</span>
      </div>

      <span className="mt-dial-tag">
        ▲ {toBn(PROGRESS)}% <small>আপগ্রেড</small>
      </span>
    </div>
  )
}

function FlipUnit({ value, label }) {
  const text = toBn(value)
  return (
    <div className="mt-unit">
      <span className="mt-flip">
        <span key={text} className="mt-num">
          {text}
        </span>
      </span>
      <span className="mt-label">{label}</span>
    </div>
  )
}

function Ticker() {
  const items = [...TICKER, ['UNDER MAINTENANCE', 'note']].map(([label, dir], i) => (
    <span key={i} className={`mt-tick mt-tick-${dir}`}>
      {dir === 'note' ? `● ${label}` : `${label} ${dir === 'up' ? '▲' : '▼'}`}
    </span>
  ))
  return (
    <div className="mt-ticker" aria-hidden="true">
      <div className="mt-ticker-track">
        {items}
        {items}
        {items}
        {items}
      </div>
    </div>
  )
}

// Shown instead of the whole site while maintenance is on (see src/config.js and src/main.jsx).
export default function Maintenance() {
  const { done, days, hours, minutes, seconds } = useCountdown(REOPEN_AT)

  // A visitor who has this page open when the time is up gets the real site without refreshing.
  useEffect(() => {
    if (done) window.location.reload()
  }, [done])

  return (
    <main className="mt-wrap" lang="bn">
      <div className="mt-aurora mt-aurora-1" aria-hidden="true" />
      <div className="mt-aurora mt-aurora-2" aria-hidden="true" />
      <div className="mt-floor" aria-hidden="true" />
      <SymbolField />

      <header className="mt-nav">
        <Logo size="md" />
        <span className="mt-badge" lang="en">
          <span className="mt-badge-dot" aria-hidden="true" />
          Under Maintenance
        </span>
      </header>

      <div className="mt-hero">
        <section className="mt-copy">
          <p className="mt-alert">⚠ সব পেজ সাময়িকভাবে বন্ধ</p>

          <p className="mt-kicker" lang="en">
            Under Maintenance
          </p>

          <h1 className="mt-title">
            <span className="mt-line">
              <Words text="ওয়েবসাইট" start={0.2} />
            </span>
            <span className="mt-line mt-line-hot">
              <Words text="আপডেট চলছে" start={0.4} />
            </span>
          </h1>

          <StatusLine />

          <p className="mt-text">
            মার্কেট কখনো থামে না, আমরাও না। নতুন লেসন, নতুন স্ট্র্যাটেজি আর আরও শক্তিশালী ফিচার নিয়ে
            ওয়েবসাইট আপগ্রেড হচ্ছে। <strong>প্রায় ১ মাস পর</strong> নতুন রূপে আবার দেখা হবে।
          </p>

          <ul className="mt-tasks">
            {TASKS.map(([label, pct], i) => (
              <li key={label} style={{ '--d': `${0.9 + i * 0.15}s` }}>
                <div className="mt-task-row">
                  <span>{label}</span>
                  <span className="mt-task-pct">{toBn(pct)}%</span>
                </div>
                <div className="mt-task-bar" aria-hidden="true">
                  <span style={{ width: `${pct}%` }} />
                </div>
              </li>
            ))}
          </ul>

          <a className="mt-btn" href={TELEGRAM} target="_blank" rel="noopener noreferrer">
            <span className="mt-btn-shine" aria-hidden="true" />
            আপডেট মিস করবেন না, টেলিগ্রামে জয়েন করুন <span aria-hidden="true">↗</span>
          </a>
        </section>

        <section className="mt-clock" aria-label="ওয়েবসাইট আবার চালু হতে বাকি">
          <Dial days={days} seconds={seconds} />
          <div className="mt-count" role="timer">
            <FlipUnit value={hours} label="ঘণ্টা" />
            <span className="mt-colon" aria-hidden="true">
              :
            </span>
            <FlipUnit value={minutes} label="মিনিট" />
            <span className="mt-colon" aria-hidden="true">
              :
            </span>
            <FlipUnit value={seconds} label="সেকেন্ড" />
          </div>
        </section>
      </div>

      <p className="mt-foot" lang="en">
        The site is under maintenance for a major upgrade. Back in about one month.
      </p>

      <Ticker />
    </main>
  )
}
