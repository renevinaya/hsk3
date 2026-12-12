// Sends the evening push to the phone that turned on the reminder in the app.
// The service worker on the phone decides whether to show a notification: only if today's round is missing.
//
// Environment:
//   PUSH_REMINDER       the code the app shows when the reminder is turned on (a repository secret)
//   REMINDER_TEST       "true" to show the notification even if today's round is done
//   REMINDER_SCHEDULE   the cron line that started the run (empty for a manual run)
//   REMINDER_TIME_ZONE  the time zone of the phone, e.g. Europe/Berlin
//   REMINDER_HOUR       the local hour the reminder is for, e.g. 21
import { sendNotification } from 'web-push'

const SUBJECT = 'https://renevinaya.github.io/hsk3/'
// A reminder that has not arrived after two hours is of no use any more
const TTL_SECONDS = 2 * 60 * 60

// The workflow runs at two UTC times, one for summer and one for winter time.
// Only the run that falls on REMINDER_HOUR in the time zone sends.
function isRightHour(schedule, timeZone, hour) {
  const utcHour = Number(schedule.trim().split(/\s+/)[1])
  const offset = new Intl.DateTimeFormat('en', { timeZone, timeZoneName: 'longOffset' })
    .formatToParts(new Date())
    .find(part => part.type === 'timeZoneName').value // "GMT+01:00", or "GMT" for UTC
  const [, sign, hours, minutes] = offset.match(/^GMT(?:([+-])(\d\d):(\d\d))?$/) ?? []
  const offsetHours = sign ? (sign === '-' ? -1 : 1) * (Number(hours) + Number(minutes) / 60) : 0
  return (utcHour + offsetHours + 24) % 24 === hour
}

function readCode(raw) {
  // Never print the code: the error of JSON.parse would quote it
  try {
    const { subscription, publicKey, privateKey } = JSON.parse(raw)
    if (subscription?.endpoint && subscription.keys?.p256dh && subscription.keys?.auth && publicKey && privateKey) {
      return { subscription, publicKey, privateKey }
    }
  } catch {
    // reported below
  }
  console.log('::error::The secret PUSH_REMINDER is not the code the app shows. Copy it again from the app.')
  process.exit(1)
}

const raw = process.env.PUSH_REMINDER?.trim()
if (!raw) {
  console.log('::warning::No reminder set up: the secret PUSH_REMINDER is missing. Turn on the reminder in the app and save its code as that secret.')
  process.exit(0)
}

const schedule = process.env.REMINDER_SCHEDULE
const timeZone = process.env.REMINDER_TIME_ZONE || 'Europe/Berlin'
const hour = Number(process.env.REMINDER_HOUR || 21)
if (schedule && !isRightHour(schedule, timeZone, hour)) {
  console.log(`Not ${hour}:xx in ${timeZone} at this run, the other one sends.`)
  process.exit(0)
}

const { subscription, publicKey, privateKey } = readCode(raw)
const test = process.env.REMINDER_TEST === 'true'

try {
  const response = await sendNotification(subscription, JSON.stringify({ test }), {
    vapidDetails: { subject: SUBJECT, publicKey, privateKey },
    TTL: TTL_SECONDS,
    // Delivered right away, even if the phone is saving battery
    urgency: 'high',
    // A newer reminder replaces one that has not arrived yet
    topic: 'streak-reminder',
  })
  console.log(`Push accepted (${response.statusCode}).${test ? ' Test: the phone shows it even if today\'s round is done.' : ''}`)
} catch (error) {
  // Print only the status and the answer of the push service, not the address of the phone
  const status = error.statusCode
  if (status === 404 || status === 410) {
    console.log('::error::The phone is no longer subscribed. Turn the reminder off and on again in the app and save the new code as the secret PUSH_REMINDER.')
  } else if (status) {
    console.log(`::error::The push service refused the push (${status}): ${String(error.body).slice(0, 500)}`)
  } else {
    console.log(`::error::Could not send the push: ${error.message}`)
  }
  process.exit(1)
}
