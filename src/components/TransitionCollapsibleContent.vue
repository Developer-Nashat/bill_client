<template>
  <!-- forceMount ensures content always stays in DOM -->
  <CollapsibleContent as-child :forceMount="true">
    <div ref="el" class="overflow-hidden" @transitionend="onEnd">
      <slot />
    </div>
  </CollapsibleContent>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { CollapsibleContent } from 'reka-ui'

const props = defineProps({
  duration: { type: Number, default: 250 },
  easing: { type: String, default: 'ease-in-out' },
})

const el = ref<HTMLElement | null>(null)
let timer: number | null = null
let observer: MutationObserver | null = null

function clear() {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

function expand(node: HTMLElement) {
  clear()
  node.style.overflow = 'hidden'
  node.style.height = node.offsetHeight + 'px'
  node.getBoundingClientRect() // force reflow
  node.style.transition = `height ${props.duration}ms ${props.easing}`
  node.style.height = node.scrollHeight + 'px'

  timer = window.setTimeout(() => {
    node.style.height = 'auto'
    node.style.transition = ''
    node.style.overflow = ''
    clear()
  }, props.duration + 20)
}

function collapse(node: HTMLElement) {
  clear()
  node.style.overflow = 'hidden'
  node.style.height = node.scrollHeight + 'px'
  node.getBoundingClientRect()
  node.style.transition = `height ${props.duration}ms ${props.easing}`
  node.style.height = '0px'
}

function onEnd(e: TransitionEvent) {
  if (e.propertyName !== 'height') return
  const node = el.value
  if (!node) return
  if (node.getAttribute('data-state') === 'open') {
    node.style.height = 'auto'
    node.style.transition = ''
    node.style.overflow = ''
  }
}

onMounted(() => {
  const node = el.value
  if (!node) return

  // initial state
  if (node.getAttribute('data-state') === 'open') {
    node.style.height = 'auto'
  } else {
    node.style.height = '0px'
  }

  // watch reka-ui's data-state changes
  observer = new MutationObserver(() => {
    if (!node) return
    if (node.getAttribute('data-state') === 'open') expand(node)
    else collapse(node)
  })
  observer.observe(node, { attributes: true, attributeFilter: ['data-state'] })
})

onBeforeUnmount(() => {
  observer?.disconnect()
  clear()
})
</script>
