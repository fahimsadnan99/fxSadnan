import { useEffect, useRef, useState } from 'react'
import { MAINTENANCE_UNTIL } from '../config'
import './maintenance.css'

const TELEGRAM = 'https://t.me/traderSadnan1'
// The site reopens by itself at this moment (see src/main.jsx); the countdown runs to it.
const REOPEN_AT = new Date(MAINTENANCE_UNTIL).getTime()
const PROGRESS = 72

const TASKS = [
  ['নতুন লেসন ও কোর্স', 90, 'প্রায় শেষ'],
  ['নতুন ট্রেডিং স্ট্র্যাটেজি', 70, 'চলছে'],
  ['আরও দ্রুত ওয়েবসাইট', 55, 'চলছে'],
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

const SYMBOLS = ['$', '€', '£', '¥', '₿', '৳', '▲', '▼', '▲']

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
        s: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(0.2 + z * 0.6),
        size: 12 + z * 24,
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      parts = Array.from({ length: Math.round(Math.min(80, (w * h) / 20000)) }, () => spawn())
    }

    const tint = (p, a) =>
      p.s === '▲' ? `rgba(22, 199, 132, ${a})` : p.s === '▼' ? `rgba(234, 57, 67, ${a})` : `rgba(224, 180, 90, ${a})`

    const draw = () => {
      ctx.clearRect(0, 0, w, h)

      for (let i = 0; i < parts.length; i++) {
        for (let j = i + 1; j < parts.length; j++) {
          const dx = parts[i].x - parts[j].x
          const dy = parts[i].y - parts[j].y
          const d = Math.hypot(dx, dy)
          if (d < 130) {
            ctx.strokeStyle = `rgba(46, 230, 166, ${(1 - d / 130) * 0.13})`
            ctx.lineWidth = 1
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
        ctx.fillStyle = tint(p, 0.12 + p.z * 0.42)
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

// Tilts the card toward the pointer and moves its glowing edge to where the pointer is.
function useTilt() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || window.matchMedia('(pointer: coarse)').matches) return undefined

    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      el.style.setProperty('--rx', `${(0.5 - Math.min(1, Math.max(0, py))) * 4}deg`)
      el.style.setProperty('--ry', `${(Math.min(1, Math.max(0, px)) - 0.5) * 6}deg`)
      el.style.setProperty('--sx', `${px * 100}%`)
      el.style.setProperty('--sy', `${py * 100}%`)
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
    <p className="mt-status-line" aria-live="off">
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

function ProgressRing({ value }) {
  const r = 52
  const length = 2 * Math.PI * r
  return (
    <div className="mt-ring" style={{ '--len': length, '--off': length * (1 - value / 100) }}>
      <svg viewBox="0 0 140 140" aria-hidden="true">
        <defs>
          <linearGradient id="mt-ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2ee6a6" />
            <stop offset="100%" stopColor="#e0b45a" />
          </linearGradient>
        </defs>
        <circle className="mt-ring-orbit" cx="70" cy="70" r="66" />
        <circle className="mt-ring-track" cx="70" cy="70" r={r} />
        <circle className="mt-ring-arc" cx="70" cy="70" r={r} />
      </svg>
      <div className="mt-ring-text">
        <strong>{toBn(value)}%</strong>
        <span>আপগ্রেড</span>
      </div>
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
  const shell = useTilt()

  // A visitor who has this page open when the time is up gets the real site without refreshing.
  useEffect(() => {
    if (done) window.location.reload()
  }, [done])

  const units = [
    [days, 'দিন'],
    [hours, 'ঘণ্টা'],
    [minutes, 'মিনিট'],
    [seconds, 'সেকেন্ড'],
  ]

  return (
    <main className="mt-wrap" lang="bn">
      <div className="mt-aurora mt-aurora-1" aria-hidden="true" />
      <div className="mt-aurora mt-aurora-2" aria-hidden="true" />
      <div className="mt-floor" aria-hidden="true" />
      <SymbolField />
      <Ticker />

      <div className="mt-shell" ref={shell}>
        <section className="mt-card">
          <header className="mt-term">
            <span className="mt-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="mt-term-name" lang="en">
              FxSadnan · Terminal
            </span>
            <span className="mt-status" lang="en">
              <span className="mt-status-dot" aria-hidden="true" />
              MAINTENANCE
            </span>
          </header>

          <p className="mt-alert">
            ⚠ সব পেজ সাময়িকভাবে বন্ধ <span lang="en">· ALL PAGES TEMPORARILY CLOSED</span>
          </p>

          <div className="mt-body">
            <p className="mt-kicker" lang="en">
              Under Maintenance
            </p>

            <h1 className="mt-title">
              <span className="mt-line">
                <Words text="ওয়েবসাইট" start={0.25} />
              </span>
              <span className="mt-line mt-line-hot">
                <Words text="আপডেট চলছে" start={0.45} />
              </span>
            </h1>

            <StatusLine />

            <p className="mt-text">
              মার্কেট কখনো থামে না, আমরাও না। নতুন লেসন, নতুন স্ট্র্যাটেজি আর আরও শক্তিশালী ফিচার নিয়ে
              ওয়েবসাইট আপগ্রেড হচ্ছে। <strong>প্রায় ১ মাস পর</strong> আবার দেখা হবে।
            </p>

            <div className="mt-upgrade">
              <ProgressRing value={PROGRESS} />
              <ul className="mt-tasks">
                {TASKS.map(([label, pct, state]) => (
                  <li key={label}>
                    <div className="mt-task-row">
                      <span>{label}</span>
                      <span className="mt-task-state">{state}</span>
                    </div>
                    <div className="mt-task-bar" aria-hidden="true">
                      <span style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-count-title">সেশন আবার খুলবে</p>
            <div className="mt-count" role="timer" aria-label="ওয়েবসাইট আবার চালু হতে বাকি">
              {done ? (
                <p className="mt-soon">খুব শিগগিরই ফিরছি!</p>
              ) : (
                units.map(([value, label]) => <FlipUnit key={label} value={value} label={label} />)
              )}
            </div>

            <a className="mt-btn" href={TELEGRAM} target="_blank" rel="noopener noreferrer">
              <span className="mt-btn-shine" aria-hidden="true" />
              আপডেট মিস করবেন না, টেলিগ্রামে জয়েন করুন <span aria-hidden="true">↗</span>
            </a>

            <p className="mt-text-en" lang="en">
              The site is under maintenance for a major upgrade. Back in about one month.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
