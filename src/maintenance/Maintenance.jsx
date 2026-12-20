import { useCallback, useEffect, useRef, useState } from 'react'
import Logo from '../components/Logo'
import CandleGame from './CandleGame'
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
const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ$€£¥▲▼#%'

const BOOT_LINES = [
  ['connecting to fxsadnan server', 'OK'],
  ['loading lessons & strategies', 'OK'],
  ['syncing forex sessions', 'OK'],
  ['site status', 'UNDER MAINTENANCE'],
]

// Forex session hours in UTC for December-January (northern winter, Sydney summer time).
// The maintenance window ends on 2027-01-20, so these stay right for as long as the page is up.
const SESSIONS = [
  ['সিডনি', 21, 6],
  ['টোকিও', 0, 9],
  ['লন্ডন', 8, 17],
  ['নিউ ইয়র্ক', 13, 22],
]

const readFlag = (key) => {
  try {
    return sessionStorage.getItem(key) === '1'
  } catch {
    return false
  }
}
const writeFlag = (key) => {
  try {
    sessionStorage.setItem(key, '1')
  } catch {
    // Private mode without storage: the intro just plays again next time.
  }
}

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
    let bursts = []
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

      // Click bursts: symbols thrown outward, falling and fading.
      for (const b of bursts) {
        b.x += b.vx
        b.y += b.vy
        b.vx *= 0.98
        b.vy = b.vy * 0.98 + 0.09
        b.life -= 0.016
        ctx.font = `700 ${b.size}px "Space Grotesk", "Hind Siliguri", system-ui, sans-serif`
        ctx.fillStyle = tint(b, Math.max(0, b.life) * 0.9)
        ctx.fillText(b.s, b.x, b.y)
      }
      bursts = bursts.filter((b) => b.life > 0)

      if (!still) raf = requestAnimationFrame(draw)
    }

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
      // Soft light that follows the pointer (drawn by .mt-wrap::before).
      canvas.parentElement.style.setProperty('--px', `${pointer.x}px`)
      canvas.parentElement.style.setProperty('--py', `${pointer.y}px`)
    }
    const onDown = (e) => {
      if (still || (e.target instanceof Element && e.target.closest('a, button, .mt-game-overlay'))) return
      const r = canvas.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      for (let k = 0; k < 18; k++) {
        const a = Math.random() * Math.PI * 2
        const speed = 2 + Math.random() * 5
        bursts.push({
          x,
          y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed - 2,
          life: 1,
          s: FIELD_SYMBOLS[Math.floor(Math.random() * FIELD_SYMBOLS.length)],
          size: 14 + Math.random() * 18,
        })
      }
    }
    const onLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onDown)
    document.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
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
    now,
    done: left === 0,
    days: Math.floor(left / 86400000),
    hours: Math.floor(left / 3600000) % 24,
    minutes: Math.floor(left / 60000) % 60,
    seconds: Math.floor(left / 1000) % 60,
  }
}

// English text that starts as random glyphs and settles left to right; plays again on hover.
// Only for Latin text: scrambling Bangla letters would break conjuncts.
function Scramble({ text, delay = 300 }) {
  const [out, setOut] = useState(text)
  const timer = useRef(0)

  const play = useCallback(() => {
    if (prefersReducedMotion()) return
    clearInterval(timer.current)
    const total = text.length + 12
    let frame = 0
    timer.current = setInterval(() => {
      frame += 1
      const settled = Math.floor((frame / total) * text.length)
      setOut(
        [...text]
          .map((ch, i) =>
            ch === ' ' || i < settled ? ch : SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)],
          )
          .join(''),
      )
      if (frame >= total) {
        clearInterval(timer.current)
        setOut(text)
      }
    }, 45)
  }, [text])

  useEffect(() => {
    const t = setTimeout(play, delay)
    return () => {
      clearTimeout(t)
      clearInterval(timer.current)
    }
  }, [play, delay])

  return (
    <span aria-hidden="true" onPointerEnter={play}>
      {out}
    </span>
  )
}

function isSessionOpen(hour, start, end) {
  return start < end ? hour >= start && hour < end : hour >= start || hour < end
}

// Forex is shut from Friday 22:00 to Sunday 21:00 UTC.
function isWeekendClose(d) {
  const day = d.getUTCDay()
  const hour = d.getUTCHours()
  return day === 6 || (day === 5 && hour >= 22) || (day === 0 && hour < 21)
}

// Real, live information while the site is down: which forex sessions are open right now.
function Sessions({ now }) {
  const d = new Date(now)
  const hour = d.getUTCHours()
  const weekend = isWeekendClose(d)
  const dhaka = d.toLocaleTimeString('bn-BD', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' })

  return (
    <div className="mt-sessions">
      <div className="mt-sessions-head">
        <span>
          Forex মার্কেট সেশন <em>· লাইভ</em>
        </span>
        <span>ঢাকা {dhaka}</span>
      </div>
      <div className="mt-sessions-row">
        {SESSIONS.map(([name, start, end]) => {
          const open = !weekend && isSessionOpen(hour, start, end)
          return (
            <span key={name} className={`mt-session${open ? ' is-open' : ''}`}>
              <i aria-hidden="true" />
              {name}
              <b>{open ? 'খোলা' : 'বন্ধ'}</b>
            </span>
          )
        })}
      </div>
      {weekend && <p className="mt-sessions-note">উইকেন্ড চলছে · সোমবার ভোর ৩টায় সিডনি সেশন দিয়ে মার্কেট খুলবে</p>}
    </div>
  )
}

// A two-second terminal boot before the page, once per visit; a click skips it.
function BootIntro({ onDone }) {
  const [shown, setShown] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const step = 260
    const timers = BOOT_LINES.map((_, i) => setTimeout(() => setShown(i + 1), 200 + i * step))
    const end = 200 + BOOT_LINES.length * step + 380
    timers.push(setTimeout(() => setLeaving(true), end))
    timers.push(setTimeout(onDone, end + 700))
    return () => timers.forEach(clearTimeout)
  }, [onDone])

  return (
    <div className={`mt-boot${leaving ? ' is-leaving' : ''}`} onClick={onDone} lang="en" aria-hidden="true">
      <div className="mt-boot-box">
        <Logo size="md" />
        {BOOT_LINES.slice(0, shown).map(([label, result], i) => (
          <p key={label} className="mt-boot-line">
            <span className="mt-boot-prompt">&gt;</span>
            {label}
            <span className="mt-boot-dots" />
            <span className={i === BOOT_LINES.length - 1 ? 'mt-boot-warn' : 'mt-boot-ok'}>{result}</span>
          </p>
        ))}
        <div className="mt-boot-bar">
          <span />
        </div>
      </div>
    </div>
  )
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
  const { now, done, days, hours, minutes, seconds } = useCountdown(REOPEN_AT)
  const [booted, setBooted] = useState(() => prefersReducedMotion() || readFlag('mt-booted'))
  const finishBoot = useCallback(() => {
    writeFlag('mt-booted')
    setBooted(true)
  }, [])
  const [gameOpen, setGameOpen] = useState(false)
  const closeGame = useCallback(() => setGameOpen(false), [])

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

      {!booted && <BootIntro onDone={finishBoot} />}

      {booted && (
        <>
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

              <p className="mt-kicker" lang="en" aria-label="Under Maintenance">
                <Scramble text="UNDER MAINTENANCE" delay={350} />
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

              <div className="mt-actions">
                <a className="mt-btn" href={TELEGRAM} target="_blank" rel="noopener noreferrer">
                  <span className="mt-btn-shine" aria-hidden="true" />
                  আপডেট মিস করবেন না, টেলিগ্রামে জয়েন করুন <span aria-hidden="true">↗</span>
                </a>
                <button type="button" className="mt-btn mt-btn-game" onClick={() => setGameOpen(true)}>
                  🎮 অপেক্ষার ফাঁকে একটা গেম খেলুন
                </button>
              </div>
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
              <Sessions now={now} />
            </section>
          </div>

          <p className="mt-hint">✨ স্ক্রিনের যেকোনো জায়গায় ক্লিক বা ট্যাপ করে দেখুন</p>
          <p className="mt-foot" lang="en">
            The site is under maintenance for a major upgrade. Back in about one month.
          </p>
        </>
      )}

      <Ticker />

      {gameOpen && <CandleGame onClose={closeGame} />}
    </main>
  )
}
