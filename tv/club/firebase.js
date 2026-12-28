import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'
const env = process.env
export const demo =
  env.TERA_PROJECT === 'demo-copa-tera' &&
  env.FIRESTORE_EMULATOR_HOST === '127.0.0.1:8787' &&
  env.FIREBASE_AUTH_EMULATOR_HOST === '127.0.0.1:9099'
if (!env.TERA_PROJECT || (!demo && (env.FIREBASE_AUTH_EMULATOR_HOST || env.FIRESTORE_EMULATOR_HOST)))
  throw Error('Confira TERA_PROJECT e os emuladores.')
const app = initializeApp(
  {
    projectId: env.TERA_PROJECT,
    ...(env.TERA_ACCOUNT ? { credential: cert(JSON.parse(env.TERA_ACCOUNT)) } : {}),
  },
  'club',
)
export const auth = getAuth(app),
  db = getFirestore(app)
