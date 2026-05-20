<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { getAllTags } from '../data/posts'

const route = useRoute()

const navItems = [
  { to: '/blog', label: '首页', icon: '🏠' },
  { to: '/blog/archive', label: '归档', icon: '📂' },
  { to: '/blog/tags', label: '标签', icon: '🏷' },
  { to: '/blog/about', label: '关于', icon: '👤' },
]

function isActive(item: (typeof navItems)[number]) {
  return route.path === item.to ||
    (item.to !== '/blog' && route.path.startsWith(item.to))
}

const tags = getAllTags()

// Clock
const formattedTime = ref('')
const formattedDate = ref('')
let clockTimer: ReturnType<typeof setInterval>

function updateClock() {
  const now = new Date()
  formattedTime.value = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
  formattedDate.value = now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })
}

onMounted(() => {
  updateClock()
  clockTimer = setInterval(updateClock, 1000)
})

onUnmounted(() => {
  clearInterval(clockTimer)
})
</script>

<template>
  <video class="bg-video" src="/bg-video.mp4" autoplay loop muted playsinline />
  <div class="blog-page">
    <!-- Left Sidebar -->
    <aside class="sidebar-left">
      <div class="sidebar-card">
        <div class="sidebar-avatar">
          <img src="/b_df10474fda71383c81745e9626c68ee3.jpg" alt="诗雨" />
        </div>
        <h2 class="sidebar-name">诗雨</h2>
        <p class="sidebar-bio">前端开发者 · 终身学习者</p>

        <nav class="sidebar-nav">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            :class="{ active: isActive(item) }"
          >
            <span class="nav-icon">{{ item.icon }}</span>
            {{ item.label }}
          </RouterLink>
        </nav>

        <div v-if="tags.length" class="sidebar-tags">
          <div class="sidebar-tags-title">标签</div>
          <div class="sidebar-tags-cloud">
            <RouterLink v-for="tag in tags.slice(0, 8)" :key="tag" :to="`/blog/tags/${tag}`" class="sidebar-tag-chip">
              {{ tag }}
            </RouterLink>
          </div>
        </div>
      </div>
    </aside>

    <!-- Right Content Area -->
    <div class="content-area">
      <!-- Clock Card -->
      <div class="glass-card clock-card">
        <div class="clock-time clock-font">{{ formattedTime }}</div>
        <div class="clock-date">{{ formattedDate }}</div>
      </div>

      <RouterView />
    </div>
  </div>
</template>
