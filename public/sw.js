// Service worker: shows the evening streak reminder.
// The daily GitHub Actions workflow sends a push; this decides whether the notification is needed.
// The app stores the day of the last finished round and the texts in the cache below (see src/reminder.ts).

const STATE_CACHE = 'hsk3-reminder'
const STATE_URL = new URL('reminder-state', self.registration.scope).href

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

function formatDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

async function loadState() {
  try {
    const response = await (await caches.open(STATE_CACHE)).match(STATE_URL)
    return response ? await response.json() : null
  } catch {
    return null
  }
}

function readPush(event) {
  try {
    return event.data ? event.data.json() : {}
  } catch {
    return {}
  }
}

async function remind(event) {
  const { test } = readPush(event)
  const state = await loadState()
  const now = new Date()
  const today = formatDate(now)
  const yesterday = formatDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))

  let body
  if (state?.last === today) {
    if (!test) return // today's round is done: no notification
    body = state.texts.test
  } else if (state?.last === yesterday) {
    body = state.texts.keep
  } else {
    body = state?.texts.start ?? 'Finish a round today.'
  }

  await self.registration.showNotification(state?.texts.title ?? 'HSK 3 词汇', {
    body,
    lang: state?.language,
    icon: new URL('icon-192.png', self.registration.scope).href,
    tag: 'streak-reminder',
  })
}

self.addEventListener('push', (event) => event.waitUntil(remind(event)))

// Open the app, or bring it to the front if it is open already
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const open = windows.find((client) => client.url.startsWith(self.registration.scope))
    if (open) return open.focus()
    return self.clients.openWindow(self.registration.scope)
  })())
})
