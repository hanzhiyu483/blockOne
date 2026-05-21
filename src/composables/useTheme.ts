import { ref, watchEffect } from 'vue'

const key = 'blog-theme'
const stored = localStorage.getItem(key)
const theme = ref<'day' | 'night'>(stored === 'night' ? 'night' : 'day')

watchEffect(() => {
  localStorage.setItem(key, theme.value)
  document.documentElement.classList.toggle('night-mode', theme.value === 'night')
})

function toggleTheme() {
  theme.value = theme.value === 'day' ? 'night' : 'day'
}

export function useTheme() {
  return { theme, toggleTheme }
}
