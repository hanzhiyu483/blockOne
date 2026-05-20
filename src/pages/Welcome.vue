<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const exiting = ref(false)

function handleEnter() {
  exiting.value = true
  setTimeout(() => router.push('/blog'), 400)
}
</script>

<template>
  <div :class="['welcome', { 'welcome-exiting': exiting }]">
    <div :class="['welcome-card', { exiting }]">
      <div class="welcome-avatar">
        <img src="/b_df10474fda71383c81745e9626c68ee3.jpg" alt="avatar" />
      </div>
      <h1 class="welcome-name">诗雨</h1>
      <button
        class="welcome-btn"
        @click="handleEnter"
        :disabled="exiting"
      >
        点击进入
      </button>
    </div>
  </div>
</template>
