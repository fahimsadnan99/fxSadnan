import { useEffect, useState } from 'react'
import './maintenance.css'

const TELEGRAM = 'https://t.me/traderSadnan1'
// About one month after the site was closed on 2026-12-20. Only drives the countdown:
// the site comes back when MAINTENANCE_MODE in src/config.js is set to false.
const REOPEN_AT = new Date('2027-01-20T00:00:00+06:00').getTime()

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'
const toBn = (n) =>
  String(n)
    .padStart(2, '0')
    .replace(/\d/g, (d) => BN_DIGITS[d])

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

function Tape({ className }) {
  const words = Array.from({ length: 12 }, (_, i) => (
    <span key={i}>⚠ UNDER CONSTRUCTION ⚠ কাজ চলছে</span>
  ))
  return (
    <div className={`mt-tape ${className}`} aria-hidden="true">
      <div className="mt-tape-track">
        {words}
        {words}
      </div>
    </div>
  )
}

// Shown instead of the whole site while MAINTENANCE_MODE is true in src/config.js.
export default function Maintenance() {
  const { done, days, hours, minutes, seconds } = useCountdown(REOPEN_AT)
  const units = [
    [days, 'দিন'],
    [hours, 'ঘণ্টা'],
    [minutes, 'মিনিট'],
    [seconds, 'সেকেন্ড'],
  ]

  return (
    <main className="mt-wrap" lang="bn">
      <Tape className="mt-tape-top" />
      <Tape className="mt-tape-bottom" />

      <section className="mt-card">
        <p className="mt-badge">
          <span className="mt-dot" aria-hidden="true" />
          সাইট সাময়িক বন্ধ · SITE CLOSED
        </p>

        <div className="mt-icon" aria-hidden="true">
          🚧
        </div>

        <h1 className="mt-title">
          ওয়েবসাইট
          <span className="mt-title-hot">আপডেট চলছে!</span>
        </h1>

        <p className="mt-big-en" lang="en" data-text="UNDER CONSTRUCTION">
          UNDER CONSTRUCTION
        </p>

        <p className="mt-text">
          এখন কোনো পেজ খোলা যাবে না। নতুন লেসন আর আরও শক্তিশালী ফিচার নিয়ে
          <strong> প্রায় ১ মাস পর </strong>
          ওয়েবসাইট আবার ফিরছে।
        </p>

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

        <div className="mt-bar" aria-hidden="true">
          <span />
        </div>

        <a className="mt-btn" href={TELEGRAM} target="_blank" rel="noopener noreferrer">
          🔥 আপডেট মিস করবেন না, টেলিগ্রামে জয়েন করুন <span aria-hidden="true">↗</span>
        </a>

        <p className="mt-text-en" lang="en">
          The site is closed for a major upgrade. Back in about one month.
        </p>
      </section>
    </main>
  )
}
