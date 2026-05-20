<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { getAllPosts } from '../data/posts'

const posts = getAllPosts()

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

    <!-- Page Header -->
    <div class="page-header">
      <h1>文章列表</h1>
      <p>共 {{ posts.length }} 篇文章，记录学习与成长</p>
    </div>

    <!-- Blog Posts -->
    <div class="post-list-new">
      <article v-for="(post, index) in posts" :key="post.slug" class="glass-card post-card-new">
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
      <div v-if="posts.length === 0" class="glass-card" style="text-align: center; padding: 60px 40px;">
        <p style="font-size: 18px; color: var(--text-muted);">还没有文章，去 Notion 写一篇吧~</p>
      </div>
    </div>
  </div>
</template>
