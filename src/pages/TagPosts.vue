<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getPostsByTag } from '../data/posts'

const route = useRoute()
const tag = computed(() => route.params.tag as string)
const posts = computed(() => getPostsByTag(tag.value))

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
    <div class="page-header">
      <h1>标签：{{ tag }}</h1>
      <p>共 {{ posts.length }} 篇文章</p>
    </div>
    <div v-if="posts.length === 0" class="glass-card page-card">
      <p style="color: var(--text-muted)">该标签下暂无文章。</p>
    </div>
    <div v-else class="post-list-new">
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
              <RouterLink v-for="t in post.tags" :key="t" :to="`/blog/tags/${t}`" class="tag">
                {{ t }}
              </RouterLink>
            </div>
            <RouterLink :to="`/blog/post/${post.slug}`" class="read-more">
              阅读更多 →
            </RouterLink>
          </div>
        </div>
      </article>
    </div>
    <div class="back-link" style="margin-top: 24px">
      <RouterLink to="/blog/tags">← 返回标签列表</RouterLink>
    </div>
  </div>
</template>
