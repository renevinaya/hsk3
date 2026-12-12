<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { reminderSupported, loadReminder, turnOnReminder, turnOffReminder } from './reminder.ts'
import { ui, type language } from './translations.ts'

const props = defineProps<{ language: language }>()

const SECRET_URL = 'https://github.com/renevinaya/hsk3/settings/secrets/actions/new'

const supported = reminderSupported()
const code = ref<string | null>(null)
const busy = ref(false)
const justTurnedOn = ref(false)
const copied = ref(false)
const error = ref('')

onMounted(async () => {
  code.value = await loadReminder()
})

async function turnOn(): Promise<void> {
  error.value = ''
  busy.value = true
  try {
    const result = await turnOnReminder()
    if ('denied' in result) {
      error.value = ui['reminderDenied'][props.language]
    } else {
      code.value = result.code
      justTurnedOn.value = true
    }
  } catch (e) {
    error.value = ui['reminderFailed'][props.language].replace('{e}', e instanceof Error ? e.message : String(e))
  } finally {
    busy.value = false
  }
}

async function turnOff(): Promise<void> {
  if (!confirm(ui['reminderOffConfirm'][props.language])) return
  busy.value = true
  try {
    await turnOffReminder()
  } finally {
    code.value = null
    justTurnedOn.value = false
    busy.value = false
  }
}

async function copy(event: Event): Promise<void> {
  if (!code.value) return
  try {
    await navigator.clipboard.writeText(code.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    // Select it, so it can be copied by hand
    ;((event.currentTarget as HTMLElement).closest('details')?.querySelector('textarea'))?.select()
  }
}
</script>

<template>
  <div v-if="supported" class="reminder">
    <template v-if="code">
      <p class="has-text-weight-semibold">🔔 {{ ui['reminderIsOn'][language] }}</p>
      <details :open="justTurnedOn" class="mt-2">
        <summary class="is-size-7">{{ ui['reminderSetup'][language] }}</summary>
        <p class="is-size-7 mt-2">{{ ui['reminderSecret'][language] }}</p>
        <textarea class="reminder-code mt-2" readonly rows="4" :value="code" @focus="($event.target as HTMLTextAreaElement).select()"></textarea>
        <div class="buttons is-centered mt-2">
          <button class="button is-small is-primary" @click="copy">{{ ui[copied ? 'reminderCopied' : 'reminderCopy'][language] }}</button>
          <a class="button is-small" :href="SECRET_URL" target="_blank" rel="noopener">{{ ui['reminderAddSecret'][language] }}</a>
        </div>
      </details>
      <button class="button is-small is-text mt-2" :disabled="busy" @click="turnOff">{{ ui['reminderTurnOff'][language] }}</button>
    </template>
    <template v-else>
      <button class="button is-primary is-outlined" :class="{ 'is-loading': busy }" @click="turnOn">🔔 {{ ui['reminderTurnOn'][language] }}</button>
      <p class="is-size-7 mt-2">{{ ui['reminderIntro'][language] }}</p>
    </template>
    <p v-if="error" class="is-size-7 has-text-danger mt-2">{{ error }}</p>
  </div>
</template>

<style scoped lang="scss">
.reminder {
  margin-top: 3rem;
}

.reminder summary {
  cursor: pointer;
}

.reminder-code {
  display: block;
  width: 100%;
  font-family: monospace;
  font-size: 0.75rem;
  word-break: break-all;
  resize: none;
  padding: 0.5em;
  border: 1px solid #dbdbdb;
  border-radius: 4px;
}
</style>
