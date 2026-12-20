// MAINTENANCE MODE (chalu kora hoyeche 2026-12-20, ~1 mash er jonno).
// true  = puro site er jaygay shudhu "Website Under Maintenance" page dekhay; kono page/route e dhoka jay na.
// false = site ager moto shob page shoho normal chole (baki code kichui bodlano hoyni).
// Bondho korte: false kore `npm run build` + deploy.
export const MAINTENANCE_MODE = true

// false = login chhara jekeu dashboard/editor e dhukte parbe (shudhu blog likhar shomoy er jonno).
export const ADMIN_LOCK = true

// The one admin account (Firebase Auth > Email/Password). Its password is the secret code typed
// in the Dashboard popup, so the code itself never ships in the site's JavaScript.
// firestore.rules checks the same email.
export const ADMIN_EMAIL = 'admin@fxsadnan.com'

// ForexFactory calendar and expert outlook files, kept up to date by the GitHub Actions in .github/workflows.
export const FF_DATA_URL = 'https://raw.githubusercontent.com/fahimsadnan99/fxSadnan/ff-data'
