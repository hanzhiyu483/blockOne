<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getPostsByTag } from '../data/posts'

const route = useRoute()
const tag = computed(() => route.params.tag as string)
const posts = computed(() => getPostsByTag(tag.value))

const cardGradients = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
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
          <div
            class="post-card-image-placeholder"
            :style="{ background: cardGradients[index % cardGradients.length] }"
          >
            {{ post.title.charAt(0) }}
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
