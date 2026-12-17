<script setup>
import { useData, withBase } from 'vitepress'
import { computed } from 'vue'

const props = defineProps({ literary: Boolean })
const { theme } = useData()
function flatten(items) {
  return items.flatMap(item => item.items ? flatten(item.items) : [item])
}
const sections = computed(() => theme.value.sidebar
  .filter(group => group.items && (group.text === '诗与散文') === props.literary)
  .map(group => ({ title: group.text, links: flatten(group.items) })))
</script>

<template>
  <section v-for="section in sections" :key="section.title" class="archive">
    <h2 v-if="!literary">{{ section.title }}</h2>
    <a v-for="item in section.links" :key="item.link" :href="withBase(item.link + '.html')">{{ item.text }}</a>
  </section>
</template>

<style scoped>
.archive {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  column-gap: 24px;
  margin: 24px 0;
}
.archive h2 { grid-column: 1 / -1; margin: 12px 0; }
.archive a { padding: 10px 0; text-decoration: none; border-bottom: 1px solid var(--vp-c-divider); }
.archive a:hover { text-decoration: underline; }
</style>
