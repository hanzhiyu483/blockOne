<script setup lang="ts">
import { getAllPosts } from '../data/posts'

const posts = getAllPosts()

const groupedByYear = posts.reduce<Record<string, typeof posts>>(
  (acc, post) => {
    const year = post.date.slice(0, 4)
    if (!acc[year]) acc[year] = []
    acc[year].push(post)
    return acc
  },
  {}
)

const years = Object.keys(groupedByYear).sort((a, b) => b.localeCompare(a))
</script>

<template>
  <div class="glass-card page-card">
    <h1>归档</h1>
    <section v-for="year in years" :key="year" class="archive-year">
      <h2>{{ year }}</h2>
      <ul class="archive-list">
        <li v-for="post in groupedByYear[year]" :key="post.slug">
          <time>{{ post.date }}</time>
          <RouterLink :to="`/blog/post/${post.slug}`">{{ post.title }}</RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>
