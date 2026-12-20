import { useEffect, useRef, useState } from 'react'

// "Bull Run": catch green candles and gold coins with the wallet, dodge red candles.
// A small original game for visitors to play while the site is under maintenance.

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'
const bn = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[d])

const BEST_KEY = 'mt-bullrun-best'
const LIVES = 3

const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}
const saveBest = (score) => {
  try {
    localStorage.setItem(BEST_KEY, String(score))
  } catch {
    // No storage (private mode): the best score just isn't kept.
  }
}

const rankFor = (score) => {
  if (score >= 500) return 'লিজেন্ড ট্রেডার! 🏆'
  if (score >= 250) return 'প্রো ট্রেডার! 🔥'
  if (score >= 100) return 'ভালো ট্রেড! 📈'
  return 'মার্কেট কঠিন, আবার চেষ্টা করুন 💪'
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r)
  else ctx.rect(x, y, w, h)
}

export default function CandleGame({ onClose }) {
  const canvasRef = useRef(null)
  const startRef = useRef(null)
  const [phase, setPhase] = useState('ready') // ready | playing | over
  const [hud, setHud] = useState({ score: 0, lives: LIVES })
  const [best, setBest] = useState(readBest)
  const [result, setResult] = useState({ score: 0, record: false })

  // Escape closes; the page behind does not scroll while the game is open.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    startRef.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  useEffect(() => {
    if (phase !== 'playing') return undefined

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    const fit = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    fit()

    const player = { x: w / 2, target: w / 2, width: Math.max(76, w * 0.2) }
    const keys = { left: false, right: false }
    let items = []
    let pops = []
    let score = 0
    let lives = LIVES
    let time = 0
    let spawnIn = 0
    let hurt = 0
    let raf = 0
    let last = performance.now()

    const spawn = () => {
      const r = Math.random()
      const kind = r < 0.15 ? 'coin' : r < 0.47 ? 'bear' : 'bull'
      const speed = (2.1 + Math.min(4.2, time / 1500)) * (0.8 + Math.random() * 0.5)
      items.push({ kind, x: 22 + Math.random() * (w - 44), y: -30, vy: speed, len: 22 + Math.random() * 16 })
    }

    const drawCandle = (it) => {
      const color = it.kind === 'bull' ? '#16c784' : '#ea3943'
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(it.x, it.y - it.len / 2 - 9)
      ctx.lineTo(it.x, it.y + it.len / 2 + 9)
      ctx.stroke()
      ctx.fillStyle = color
      roundRect(ctx, it.x - 8, it.y - it.len / 2, 16, it.len, 3)
      ctx.fill()
    }

    const drawCoin = (it) => {
      const g = ctx.createRadialGradient(it.x - 4, it.y - 4, 2, it.x, it.y, 15)
      g.addColorStop(0, '#fff2c4')
      g.addColorStop(1, '#c9962e')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(it.x, it.y, 14, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#5a3e0a'
      ctx.font = '700 15px "Hind Siliguri", system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('৳', it.x, it.y + 1)
    }

    const drawPlayer = () => {
      const y = h - 30
      const g = ctx.createLinearGradient(player.x - player.width / 2, 0, player.x + player.width / 2, 0)
      g.addColorStop(0, '#16c784')
      g.addColorStop(1, '#e0b45a')
      ctx.save()
      ctx.shadowColor = 'rgba(46, 230, 166, 0.45)'
      ctx.shadowBlur = 18
      ctx.fillStyle = g
      roundRect(ctx, player.x - player.width / 2, y - 9, player.width, 18, 9)
      ctx.fill()
      ctx.restore()
      ctx.fillStyle = '#04110c'
      ctx.font = '700 11px "Space Grotesk", system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('▲ FxSadnan', player.x, y + 1)
    }

    const step = (now) => {
      const dt = Math.min(3, (now - last) / 16.67)
      last = now
      time += dt

      if (keys.left) player.target -= 10 * dt
      if (keys.right) player.target += 10 * dt
      player.target = Math.min(w - player.width / 2, Math.max(player.width / 2, player.target))
      player.x += (player.target - player.x) * Math.min(1, 0.3 * dt)

      spawnIn -= dt
      if (spawnIn <= 0) {
        spawn()
        spawnIn = Math.max(13, 42 - time / 110)
      }

      const top = h - 39
      for (const it of items) {
        it.y += it.vy * dt
        const reach = it.kind === 'coin' ? 14 : it.len / 2 + 9
        if (it.y + reach >= top && it.y - reach <= h - 21 && Math.abs(it.x - player.x) < player.width / 2 + 10) {
          it.caught = true
          if (it.kind === 'bear') {
            lives -= 1
            hurt = 1
            pops.push({ x: it.x, y: top - 10, text: '−১ ❤', color: '#ff8a92', life: 1 })
          } else {
            const points = it.kind === 'coin' ? 25 : 10
            score += points
            pops.push({
              x: it.x,
              y: top - 10,
              text: `+${bn(points)}`,
              color: it.kind === 'coin' ? '#f3d58f' : '#2ee6a6',
              life: 1,
            })
          }
          setHud({ score, lives })
        }
      }
      items = items.filter((it) => !it.caught && it.y < h + 50)

      ctx.clearRect(0, 0, w, h)

      // Chart-paper backdrop.
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)'
      ctx.lineWidth = 1
      for (let gx = 0; gx < w; gx += 40) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, h)
        ctx.stroke()
      }
      for (let gy = 0; gy < h; gy += 40) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(w, gy)
        ctx.stroke()
      }

      for (const it of items) {
        if (it.kind === 'coin') drawCoin(it)
        else drawCandle(it)
      }
      drawPlayer()

      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = '700 18px "Hind Siliguri", system-ui, sans-serif'
      for (const p of pops) {
        p.y -= 0.9 * dt
        p.life -= 0.022 * dt
        ctx.globalAlpha = Math.max(0, p.life)
        ctx.fillStyle = p.color
        ctx.fillText(p.text, p.x, p.y)
      }
      ctx.globalAlpha = 1
      pops = pops.filter((p) => p.life > 0)

      if (hurt > 0) {
        ctx.fillStyle = `rgba(234, 57, 67, ${hurt * 0.16})`
        ctx.fillRect(0, 0, w, h)
        hurt -= 0.05 * dt
      }

      if (lives <= 0) {
        const record = score > readBest()
        if (record) {
          saveBest(score)
          setBest(score)
        }
        setResult({ score, record })
        setPhase('over')
        return
      }
      raf = requestAnimationFrame(step)
    }

    const onPointer = (e) => {
      const r = canvas.getBoundingClientRect()
      player.target = e.clientX - r.left
    }
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true
      if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true
    }
    const onKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false
      if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false
    }

    canvas.addEventListener('pointermove', onPointer)
    canvas.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('resize', fit)
    raf = requestAnimationFrame(step)

    return () => {
      cancelAnimationFrame(raf)
      canvas.removeEventListener('pointermove', onPointer)
      canvas.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('resize', fit)
    }
  }, [phase])

  const start = () => {
    setHud({ score: 0, lives: LIVES })
    setPhase('playing')
  }

  return (
    <div
      className="mt-game-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="বুল রান গেম"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="mt-game">
        <header className="mt-game-head">
          <span className="mt-game-title">🐂 বুল রান</span>
          <span className="mt-game-hud">
            স্কোর <b>{bn(hud.score)}</b>
            <span className="mt-game-lives" aria-label={`${hud.lives} লাইফ বাকি`}>
              {'❤'.repeat(Math.max(0, hud.lives))}
              <span className="mt-game-lost">{'❤'.repeat(LIVES - Math.max(0, hud.lives))}</span>
            </span>
            <span className="mt-game-best">সেরা {bn(best)}</span>
          </span>
          <button type="button" className="mt-game-close" onClick={onClose} aria-label="গেম বন্ধ করুন">
            ✕
          </button>
        </header>

        <div className="mt-game-stage">
          <canvas ref={canvasRef} className="mt-game-canvas" />

          {phase === 'ready' && (
            <div className="mt-game-screen">
              <p className="mt-game-big">🐂 বুল রান</p>
              <p className="mt-game-sub">ওয়েবসাইট ফেরার আগে একটা ছোট্ট ট্রেড চ্যালেঞ্জ!</p>
              <ul className="mt-game-rules">
                <li>
                  <span className="mt-rule-bull" /> সবুজ ক্যান্ডেল ধরুন <b>+১০</b>
                </li>
                <li>
                  <span className="mt-rule-coin">৳</span> সোনার কয়েন <b>+২৫</b>
                </li>
                <li>
                  <span className="mt-rule-bear" /> লাল ক্যান্ডেল এড়িয়ে চলুন <b className="mt-bad">−১ ❤</b>
                </li>
              </ul>
              <p className="mt-game-controls">মাউস বা আঙুল দিয়ে ওয়ালেট নাড়ান · কিবোর্ডে ← →</p>
              <button type="button" ref={startRef} className="mt-game-btn" onClick={start}>
                ▶ খেলা শুরু করুন
              </button>
            </div>
          )}

          {phase === 'over' && (
            <div className="mt-game-screen">
              <p className="mt-game-over">গেম ওভার</p>
              <p className="mt-game-score">{bn(result.score)}</p>
              {result.record && <p className="mt-game-record">নতুন রেকর্ড! 🎉</p>}
              <p className="mt-game-rank">{rankFor(result.score)}</p>
              <div className="mt-game-actions">
                <button type="button" className="mt-game-btn" onClick={start}>
                  ▶ আবার খেলুন
                </button>
                <button type="button" className="mt-game-btn mt-game-btn-ghost" onClick={onClose}>
                  বন্ধ করুন
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
