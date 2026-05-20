<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getPostBySlug } from '../data/posts'

const route = useRoute()
const slug = computed(() => route.params.slug as string)
const post = computed(() => getPostBySlug(slug.value))
</script>

<template>
  <div v-if="!post" class="glass-card page-card">
    <h1>文章未找到</h1>
    <p style="margin-top: 12px; color: var(--text-muted)">
      抱歉，你要找的文章不存在。
    </p>
    <div class="back-link">
      <RouterLink to="/blog">← 返回首页</RouterLink>
    </div>
  </div>

  <div v-else class="content-area-inner">
    <article class="glass-card post-detail-card" :class="{ 'has-cover': post.coverImage }">
      <div v-if="post.coverImage" class="post-cover">
        <img :src="post.coverImage" :alt="post.title" />
      </div>
      <h1>{{ post.title }}</h1>
      <div class="post-meta">
        <time>{{ post.date }}</time>
        <div class="post-tags">
          <RouterLink v-for="tag in post.tags" :key="tag" :to="`/blog/tags/${tag}`" class="tag">
            {{ tag }}
          </RouterLink>
        </div>
      </div>
      <div class="post-content" v-html="post.content" />
    </article>
    <div class="back-link">
      <RouterLink to="/blog">← 返回首页</RouterLink>
    </div>
  </div>
</template>
