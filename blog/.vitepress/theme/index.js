import Archive from './Archive.vue'
import 'katex/dist/katex.min.css'
import DefaultTheme from 'vitepress/theme'
import './custom.css' 

import MyLayout from './Layout.vue'

export default {
  extends: DefaultTheme,
  Layout: MyLayout,
  enhanceApp({ app }) {
    app.component('Archive', Archive)
  }
}