import { createApp } from 'vue'
import './style.scss'
import App from './App.vue'
import { registerServiceWorker } from './reminder.ts'

createApp(App).mount('body')
registerServiceWorker()
