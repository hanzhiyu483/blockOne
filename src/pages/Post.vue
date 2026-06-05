<script setup lang="ts">
import { computed, ref, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { getPostBySlug } from '../data/posts'

const route = useRoute()
const slug = computed(() => route.params.slug as string)
const post = computed(() => getPostBySlug(slug.value))
const activeId = ref('')
const postContentRef = ref<HTMLElement | null>(null)

interface TocItem {
  id: string
  text: string
  level: number
}

const headings = computed<TocItem[]>(() => {
  if (!post.value) return []
  const html = post.value.content
  const result: TocItem[] = []
  const re = /<h([1-4])\b[^>]*>(.*?)<\/h\1>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) !== null) {
    const rawText = m[2].replace(/<[^>]*>/g, '').trim()
    if (!rawText) continue
    result.push({
      id: rawText.replace(/\s+/g, '-').replace(/[^\w一-鿿-]/g, '').toLowerCase(),
      text: rawText,
      level: parseInt(m[1]),
    })
  }
  return result
})

const processedContent = computed(() => {
  if (!post.value) return ''
  return post.value.content.replace(
    /<h([1-4])\b([^>]*)>(.*?)<\/h\1>/gi,
    (match, level, attrs, text) => {
      if (/id\s*=/.test(attrs)) return match
      const plainText = text.replace(/<[^>]*>/g, '').trim()
      if (!plainText) return match
      const id = plainText.replace(/\s+/g, '-').replace(/[^\w一-鿿-]/g, '').toLowerCase()
      return `<h${level}${attrs} id="${id}">${text}</h${level}>`
    }
  )
})

function scrollToHeading(id: string) {
  activeId.value = id
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

onMounted(() => {
  nextTick(() => {
    if (!postContentRef.value) return
    const hs = postContentRef.value.querySelectorAll('h1, h2, h3, h4')
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            activeId.value = e.target.id
            break
          }
          
        }
      },
      { rootMargin: '-80px 0px -60% 0px' }
    )
    hs.forEach((h) => { if (h.id) observer.observe(h) })
  })
})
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

  <div v-else class="post-page-layout">
    <div class="post-main">
      <article ref="postContentRef" class="glass-card post-detail-card" :class="{ 'has-cover': post.coverImage }">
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
        <div class="post-content" v-html="processedContent" />
      </article>
      <div class="back-link">
        <RouterLink to="/blog">← 返回首页</RouterLink>
      </div>
    </div>

    <aside v-if="headings.length" class="post-toc">
      <div class="toc-card">
        <h3 class="toc-title">目录</h3>
        <nav class="toc-nav">
          <a
            v-for="h in headings"
            :key="h.id"
            :href="`#${h.id}`"
            :class="['toc-link', `toc-level-${h.level}`, { active: activeId === h.id }]"
            @click.prevent="scrollToHeading(h.id)"
          >{{ h.text }}</a>
        </nav>
      </div>
    </aside>
  </div>
</template>
