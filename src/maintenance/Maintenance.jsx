import { useEffect, useState } from 'react'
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

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'
const toBn = (n, pad = 2) =>
  String(n)
    .padStart(pad, '0')
    .replace(/\d/g, (d) => BN_DIGITS[d])

// Same candles on every visit: a seeded random walk with an upward drift.
function makeCandles(count, seed, drift) {
  let s = seed
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  let price = 100
  return Array.from({ length: count }, () => {
    const open = price
    const close = open + (rnd() - 0.45) * 12 + drift
    const high = Math.max(open, close) + rnd() * 2.5
    const low = Math.min(open, close) - rnd() * 2.5
    price = close
    return { open, close, high, low }
  })
}

const BG_CANDLES = makeCandles(70, 424242, 0.6)

function BackgroundChart() {
  const width = 1400
  const height = 420
  const pad = 8
  const max = Math.max(...BG_CANDLES.map((c) => c.high))
  const min = Math.min(...BG_CANDLES.map((c) => c.low))
  const y = (v) => pad + ((max - v) / (max - min)) * (height - pad * 2)
  const step = width / BG_CANDLES.length

  return (
    <svg className="mt-bg-chart" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      {BG_CANDLES.map((c, i) => {
        const x = i * step + step / 2
        return (
          <g key={i} className={c.close >= c.open ? 'mt-bull' : 'mt-bear'}>
            <line x1={x} x2={x} y1={y(c.high)} y2={y(c.low)} />
            <rect
              x={x - step * 0.32}
              width={step * 0.64}
              y={y(Math.max(c.open, c.close))}
              height={Math.max(2, Math.abs(y(c.open) - y(c.close)))}
              rx="1.5"
            />
          </g>
        )
      })}
    </svg>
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

// Shown instead of the whole site while MAINTENANCE_MODE is true in src/config.js.
export default function Maintenance() {
  const { done, days, hours, minutes, seconds } = useCountdown(REOPEN_AT)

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
      <Ticker />
      <BackgroundChart />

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
            ওয়েবসাইট
            <span className="mt-title-hot">আপডেট চলছে</span>
          </h1>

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
              units.map(([value, label]) => (
                <div className="mt-unit" key={label}>
                  <span className="mt-num">{toBn(value)}</span>
                  <span className="mt-label">{label}</span>
                </div>
              ))
            )}
          </div>

          <a className="mt-btn" href={TELEGRAM} target="_blank" rel="noopener noreferrer">
            আপডেট মিস করবেন না, টেলিগ্রামে জয়েন করুন <span aria-hidden="true">↗</span>
          </a>

          <p className="mt-text-en" lang="en">
            The site is under maintenance for a major upgrade. Back in about one month.
          </p>
        </div>
      </section>
    </main>
  )
}
