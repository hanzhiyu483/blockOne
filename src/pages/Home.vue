<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { getAllPosts } from '../data/posts'

const posts = getAllPosts()
const searchQuery = ref('')

const filteredPosts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return posts
  return posts.filter((p) => p.title.toLowerCase().includes(q))
})

const tagCount = computed(() => {
  const tags = new Set<string>()
  for (const p of posts) {
    for (const t of p.tags) tags.add(t)
  }
  return tags.size
})

// Typewriter
const typewriterStrings = [
  '记录学习，分享心得，见证成长。',
  '心简单，世界就简单，幸福才会生长。',
  '生命太短，没有时间留给遗憾。',
  '每一天都是一个新的开始。',
]
const currentText = ref('')
const currentIndex = ref(0)
const charIndex = ref(0)
const isDeleting = ref(false)
let typewriterTimer: ReturnType<typeof setTimeout>

function typeEffect() {
  const fullText = typewriterStrings[currentIndex.value]
  if (!isDeleting.value) {
    currentText.value = fullText.substring(0, charIndex.value + 1)
    charIndex.value++
    if (charIndex.value === fullText.length) {
      isDeleting.value = true
      typewriterTimer = setTimeout(typeEffect, 2500)
      return
    }
  } else {
    currentText.value = fullText.substring(0, charIndex.value - 1)
    charIndex.value--
    if (charIndex.value === 0) {
      isDeleting.value = false
      currentIndex.value = (currentIndex.value + 1) % typewriterStrings.length
    }
  }
  typewriterTimer = setTimeout(typeEffect, isDeleting.value ? 40 : 80)
}

onMounted(() => {
  typewriterTimer = setTimeout(typeEffect, 500)
})

onUnmounted(() => {
  clearTimeout(typewriterTimer)
})

// Post card gradients
const cardGradients = [
  'linear-gradient(135deg, rgba(102,126,234,0.6), rgba(118,75,162,0.6))',
  'linear-gradient(135deg, rgba(240,147,251,0.6), rgba(245,87,108,0.6))',
  'linear-gradient(135deg, rgba(79,172,254,0.6), rgba(0,242,254,0.6))',
  'linear-gradient(135deg, rgba(67,233,123,0.6), rgba(56,249,215,0.6))',
  'linear-gradient(135deg, rgba(250,112,154,0.6), rgba(254,225,64,0.6))',
  'linear-gradient(135deg, rgba(161,140,209,0.6), rgba(251,194,235,0.6))',
]
</script>

<template>
  <div class="content-area-inner">
    <!-- Typewriter -->
    <div class="glass-card typewriter-card">
      <div class="typewriter-text">
        <span>{{ currentText }}</span>
        <span class="typewriter-cursor">|</span>
      </div>
    </div>

    <!-- Two-column layout: left profile, right articles -->
    <div class="home-layout">
      <!-- Left: Profile Sidebar -->
      <aside class="home-sidebar">
        <div class="glass-card profile-card">
          <div class="profile-avatar">
            <img src="/b_df10474fda71383c81745e9626c68ee3.jpg" alt="诗雨" />
          </div>
          <h2 class="profile-name">诗雨</h2>
          <p class="profile-bio">
            be what you wanna be
          </p>
          <div class="profile-stats">
            <div class="profile-stat">
              <span class="profile-stat-num">{{ posts.length }}</span>
              <span class="profile-stat-label">文章</span>
            </div>
            <div class="profile-stat-divider"></div>
            <div class="profile-stat">
              <span class="profile-stat-num">{{ tagCount }}</span>
              <span class="profile-stat-label">标签</span>
            </div>
          </div>
          <div class="profile-socials">
            <a href="https://github.com/hanzhiyu483" target="_blank" rel="noopener noreferrer" title="GitHub">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
            </a>
            <a href="https://space.bilibili.com/475747008" target="_blank" rel="noopener noreferrer" title="Bilibili">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 01-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 011.16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906zM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773zM8 11.107c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386zm8 0c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373z"/>
              </svg>
            </a>
          </div>
        </div>
      </aside>

      <!-- Right: Articles -->
      <main class="home-main">
        <!-- Page Header -->
        <div class="page-header">
          <h1>文章列表</h1>
          <p>共 {{ posts.length }} 篇文章，记录学习与成长</p>
        </div>

        <!-- Search -->
        <div class="search-box glass-card">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索文章标题..."
            class="search-input"
          />
          <button v-if="searchQuery" class="search-clear" @click="searchQuery = ''" aria-label="清除搜索">
            ✕
          </button>
        </div>

        <!-- Blog Posts -->
        <div class="post-list-new">
          <article v-for="(post, index) in filteredPosts" :key="post.slug" class="glass-card post-card-new">
            <div class="post-card-image">
              <img
                v-if="post.coverImage"
                :src="post.coverImage"
                :alt="post.title"
                class="post-card-image-cover"
              />
              <div
                v-else
                class="post-card-image-placeholder"
                :style="{ background: cardGradients[index % cardGradients.length] }"
              >
                <span class="post-card-letter">{{ post.title.charAt(0) }}</span>
              </div>
            </div>
            <div class="post-card-body">
              <time>{{ post.date }}</time>
              <h2>
                <RouterLink :to="`/blog/post/${post.slug}`">{{ post.title }}</RouterLink>
              </h2>
              <p>{{ post.excerpt }}</p>
              <div class="post-card-footer">
                <div class="post-tags">
                  <RouterLink v-for="tag in post.tags" :key="tag" :to="`/blog/tags/${tag}`" class="tag">
                    {{ tag }}
                  </RouterLink>
                </div>
                <RouterLink :to="`/blog/post/${post.slug}`" class="read-more">
                  阅读更多 →
                </RouterLink>
              </div>
            </div>
          </article>

          <!-- Empty state -->
          <div v-if="filteredPosts.length === 0" class="glass-card" style="text-align: center; padding: 60px 40px;">
            <p v-if="searchQuery" style="font-size: 18px; color: var(--text-muted);">
              没有找到包含 "{{ searchQuery }}" 的文章
            </p>
            <p v-else style="font-size: 18px; color: var(--text-muted);">还没有文章，去 Notion 写一篇吧~</p>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>
