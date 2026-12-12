// The evening streak reminder (see public/sw.js and .github/workflows/reminder.yml).
// Turning it on subscribes this browser to push messages and gives a code. Saved as the repository secret
// PUSH_REMINDER, it lets the daily workflow send the push. The code holds the push address and a key pair
// made here, so the workflow can sign its pushes; nothing of it is in the public source.
import type { Streak } from './streak.ts'
import { ui, type language } from './translations.ts'

const REMINDER_KEY = 'hsk3.reminder'
// Must match public/sw.js
const STATE_CACHE = 'hsk3-reminder'
const STATE_PATH = 'reminder-state'

const SERVICE_WORKER_URL = `${import.meta.env.BASE_URL}sw.js`

export function reminderSupported(): boolean {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && 'caches' in window
}

export function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator)) return
  navigator.serviceWorker.register(SERVICE_WORKER_URL).catch(() => {
    // Without the service worker only the reminder is missing
  })
}

// What the service worker needs at night: the day of the last finished round and the texts in the chosen language
export async function saveReminderState(streak: Streak, lang: language): Promise<void> {
  if (!('caches' in window)) return
  const state = {
    last: streak.last,
    language: lang,
    texts: {
      title: 'HSK 3 词汇',
      keep: ui['reminderKeep'][lang].replace('{n}', String(streak.count)),
      start: ui['reminderStart'][lang],
      test: ui['reminderTest'][lang],
    },
  }
  try {
    const cache = await caches.open(STATE_CACHE)
    await cache.put(new URL(STATE_PATH, new URL(import.meta.env.BASE_URL, location.origin)).href,
      new Response(JSON.stringify(state), { headers: { 'Content-Type': 'application/json' } }))
  } catch {
    // The reminder then uses the texts it had
  }
}

function base64url(bytes: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function pushRegistration(): Promise<ServiceWorkerRegistration> {
  await navigator.serviceWorker.register(SERVICE_WORKER_URL)
  return navigator.serviceWorker.ready
}

// The code if the reminder is on in this browser, otherwise null
export async function loadReminder(): Promise<string | null> {
  const code = localStorage.getItem(REMINDER_KEY)
  if (!code || !reminderSupported()) return null
  try {
    const registration = await navigator.serviceWorker.getRegistration()
    const subscription = await registration?.pushManager.getSubscription()
    if (subscription && subscription.endpoint === JSON.parse(code).subscription.endpoint) return code
  } catch {
    // treated as off
  }
  // The browser has dropped the subscription, so the code no longer works
  localStorage.removeItem(REMINDER_KEY)
  return null
}

export type TurnOnResult = { code: string } | { denied: true }

export async function turnOnReminder(): Promise<TurnOnResult> {
  // Asked first, while the click still counts as the reason for the question
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return { denied: true }

  const registration = await pushRegistration()
  const old = await registration.pushManager.getSubscription()
  if (old) await old.unsubscribe()

  const keys = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
  const publicKey = await crypto.subtle.exportKey('raw', keys.publicKey)
  const { d: privateKey } = await crypto.subtle.exportKey('jwk', keys.privateKey)
  const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey })

  const code = JSON.stringify({ subscription: subscription.toJSON(), publicKey: base64url(publicKey), privateKey })
  localStorage.setItem(REMINDER_KEY, code)
  return { code }
}

export async function turnOffReminder(): Promise<void> {
  localStorage.removeItem(REMINDER_KEY)
  const registration = await navigator.serviceWorker.getRegistration()
  const subscription = await registration?.pushManager.getSubscription()
  await subscription?.unsubscribe()
}
