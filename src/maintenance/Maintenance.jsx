import './maintenance.css'

const TELEGRAM = 'https://t.me/traderSadnan1'

// Shown instead of the whole site while MAINTENANCE_MODE is true in src/config.js.
export default function Maintenance() {
  return (
    <main className="mt-wrap" lang="bn">
      <div className="mt-glow" aria-hidden="true" />
      <section className="mt-card">
        <div className="mt-icon" aria-hidden="true">
          <span className="mt-gear">⚙</span>
        </div>

        <p className="mt-brand">FxSadnan</p>

        <h1 className="mt-title">
          ওয়েবসাইটের
          <br />
          <span>আপডেট চলছে</span>
        </h1>

        <p className="mt-en" lang="en">
          Website Under Maintenance
        </p>

        <p className="mt-text">
          আরও ভালো লেসন আর নতুন ফিচার নিয়ে ওয়েবসাইটটি নতুন করে সাজানো হচ্ছে।
          <br />
          প্রায় <strong>১ মাস</strong> পর ওয়েবসাইট আবার চালু হবে।
        </p>

        <p className="mt-text-en" lang="en">
          We are upgrading the site with new lessons and features. We will be back in about one month.
        </p>

        <div className="mt-bar" aria-hidden="true">
          <span />
        </div>

        <a className="mt-btn" href={TELEGRAM} target="_blank" rel="noopener noreferrer">
          আপডেট পেতে টেলিগ্রামে জয়েন করুন <span aria-hidden="true">↗</span>
        </a>
      </section>
    </main>
  )
}
