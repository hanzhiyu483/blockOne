<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { getAlbumById, type Album } from '../data/albums'

const route = useRoute()
const albumId = computed(() => route.params.albumId as string)
const album = ref<Album | undefined>(undefined)

onMounted(async () => {
  album.value = await getAlbumById(albumId.value)
})

const lightboxOpen = ref(false)
const lightboxIndex = ref(0)

function openLightbox(index: number) {
  lightboxIndex.value = index
  lightboxOpen.value = true
}

function closeLightbox() {
  lightboxOpen.value = false
}

function prevImage() {
  if (!album.value) return
  lightboxIndex.value = (lightboxIndex.value - 1 + album.value.images.length) % album.value.images.length
}

function nextImage() {
  if (!album.value) return
  lightboxIndex.value = (lightboxIndex.value + 1) % album.value.images.length
}

function onKeydown(e: KeyboardEvent) {
  if (!lightboxOpen.value) return
  if (e.key === 'Escape') closeLightbox()
  if (e.key === 'ArrowLeft') prevImage()
  if (e.key === 'ArrowRight') nextImage()
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="content-area-inner">
    <div v-if="album" class="album-detail">
      <RouterLink to="/blog/albums" class="back-link" style="display: inline-block; margin-bottom: 16px;">
        ← 返回相册列表
      </RouterLink>

      <div class="page-header">
        <h1>{{ album.title }}</h1>
        <p v-if="album.description">{{ album.description }}</p>
      </div>

      <div class="album-images-grid">
        <div
          v-for="(img, index) in album.images"
          :key="index"
          class="album-image-card glass-card"
          @click="openLightbox(index)"
        >
          <div class="album-image-wrap">
            <img :src="img.src" :alt="img.caption || album.title" loading="lazy" />
          </div>
          <p v-if="img.caption" class="album-image-caption">{{ img.caption }}</p>
        </div>
      </div>

      <div v-if="album.images.length === 0" class="glass-card" style="text-align: center; padding: 60px 40px;">
        <p style="font-size: 18px; color: var(--text-muted);">这个相册还没有图片</p>
      </div>
    </div>

    <div v-else class="glass-card" style="text-align: center; padding: 60px 40px;">
      <p style="font-size: 18px; color: var(--text-muted);">加载中…</p>
    </div>

    <!-- Lightbox -->
    <Teleport to="body">
      <div v-if="lightboxOpen && album" class="lightbox-overlay" @click="closeLightbox">
        <button class="lightbox-close" @click="closeLightbox" aria-label="关闭">✕</button>
        <button class="lightbox-nav lightbox-prev" @click.stop="prevImage" aria-label="上一张">‹</button>
        <div class="lightbox-content" @click.stop>
          <img :src="album.images[lightboxIndex].src" :alt="album.images[lightboxIndex].caption || album.title" />
          <p v-if="album.images[lightboxIndex].caption" class="lightbox-caption">{{ album.images[lightboxIndex].caption }}</p>
        </div>
        <button class="lightbox-nav lightbox-next" @click.stop="nextImage" aria-label="下一张">›</button>
        <div class="lightbox-counter">{{ lightboxIndex + 1 }} / {{ album.images.length }}</div>
      </div>
    </Teleport>
  </div>
</template>
