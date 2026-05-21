<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getAllAlbums, type Album } from '../data/albums'

const albums = ref<Album[]>([])

onMounted(async () => {
  albums.value = await getAllAlbums()
})
</script>

<template>
  <div class="content-area-inner">
    <div class="page-header">
      <h1>相册</h1>
      <p>共 {{ albums.length }} 个相册，记录美好瞬间</p>
    </div>

    <div class="albums-grid">
      <RouterLink
        v-for="album in albums"
        :key="album.id"
        :to="`/blog/albums/${album.id}`"
        class="album-card glass-card"
      >
        <div class="album-cover">
          <img :src="album.cover" :alt="album.title" />
        </div>
        <div class="album-info">
          <h3>{{ album.title }}</h3>
          <p v-if="album.description">{{ album.description }}</p>
          <span class="album-count">{{ album.images.length }} 张图片</span>
        </div>
      </RouterLink>

      <div v-if="albums.length === 0" class="glass-card" style="text-align: center; padding: 60px 40px;">
        <p style="font-size: 18px; color: var(--text-muted);">还没有相册，去 Notion 中添加一些图片吧~</p>
      </div>
    </div>
  </div>
</template>
