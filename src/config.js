// MAINTENANCE MODE (chalu kora hoyeche 2026-12-20, ~1 mash er jonno).
// true  = MAINTENANCE_UNTIL porjonto puro site er jaygay shudhu "Under Maintenance" page dekhay;
//         kono page/route e dhoka jay na. Oi shomoy par hole site nije nije ager moto chole ashe.
// false = site ekhuni ager moto shob page shoho normal chole (baki code kichui bodlano hoyni).
// Age bondho korte: false kore `npm run build` + deploy.
export const MAINTENANCE_MODE = true
// Ei shomoy er por maintenance page ar dekhabe na (Bangladesh time). Countdown o ei shomoy dhore chole.
export const MAINTENANCE_UNTIL = '2027-01-20T00:00:00+06:00'

// false = login chhara jekeu dashboard/editor e dhukte parbe (shudhu blog likhar shomoy er jonno).
export const ADMIN_LOCK = true

// The one admin account (Firebase Auth > Email/Password). Its password is the secret code typed
// in the Dashboard popup, so the code itself never ships in the site's JavaScript.
// firestore.rules checks the same email.
export const ADMIN_EMAIL = 'admin@fxsadnan.com'

// ForexFactory calendar and expert outlook files, kept up to date by the GitHub Actions in .github/workflows.
export const FF_DATA_URL = 'https://raw.githubusercontent.com/fahimsadnan99/fxSadnan/ff-data'
