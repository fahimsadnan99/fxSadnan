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

function WarningSign() {
  return (
    <svg className="mt-sign" viewBox="0 0 120 106" aria-hidden="true">
      <path d="M60 6 L114 100 H6 Z" fill="var(--mt-amber)" stroke="#111" strokeWidth="6" strokeLinejoin="round" />
      <rect x="54" y="36" width="12" height="36" rx="4" fill="#111" />
      <circle cx="60" cy="84" r="7" fill="#111" />
    </svg>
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
      <Tape className="mt-tape-x1" />
      <Tape className="mt-tape-x2" />
      <Tape className="mt-tape-top" />
      <Tape className="mt-tape-bottom" />

      <div className="mt-frame">
        <section className="mt-card">
          <p className="mt-alert">⛔ প্রবেশ নিষেধ · ACCESS CLOSED ⛔</p>

          <div className="mt-body">
            <WarningSign />

            <h1 className="mt-title">
              ওয়েবসাইট
              <span className="mt-title-hot">আপডেট চলছে!</span>
            </h1>

            <p className="mt-stamp" lang="en">
              UNDER CONSTRUCTION
            </p>

            <p className="mt-text">
              এই মুহূর্তে ওয়েবসাইটের <strong>কোনো পেজ খোলা যাবে না।</strong> নতুন লেসন আর আরও শক্তিশালী
              ফিচার নিয়ে <strong>প্রায় ১ মাস পর</strong> ওয়েবসাইট আবার ফিরছে।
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
              আপডেট মিস করবেন না, টেলিগ্রামে জয়েন করুন <span aria-hidden="true">↗</span>
            </a>

            <p className="mt-text-en" lang="en">
              The site is closed for a major upgrade. Back in about one month.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
