<script setup lang="ts">
import { getAllTags, getAllPosts } from '../data/posts'

const tags = getAllTags()
const posts = getAllPosts()

function tagCount(tag: string): number {
  return posts.filter((p) => p.tags.includes(tag)).length
}
</script>

<template>
  <div class="glass-card page-card">
    <h1>标签</h1>
    <div class="tag-cloud">
      <RouterLink v-for="tag in tags" :key="tag" :to="`/blog/tags/${tag}`" class="tag">
        {{ tag }} ({{ tagCount(tag) }})
      </RouterLink>
    </div>
  </div>
</template>
