import { createApp } from 'vue'
import type { Directive } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import './style/tailwind.css'
import './style/style.less'
import 'vue-toast-notification/dist/theme-sugar.css'
import 'normalize.css'

import * as directives from './directives'

const app = createApp(App)

app.use(createPinia())
app.use(router)

Object.keys(directives).forEach((key) => {
  app.directive(key, (directives as { [key: string]: Directive })[key])
})

app.mount('#app')
