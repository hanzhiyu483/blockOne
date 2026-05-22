<script setup lang="ts">
import { ref } from 'vue'

const PASSWORD = 'Xiaozhu0831'

const password = ref('')
const isAuthenticated = ref(false)
const error = ref('')

function handleSubmit() {
  if (password.value === PASSWORD) {
    isAuthenticated.value = true
    error.value = ''
  } else {
    error.value = '密码错误，请重试'
    password.value = ''
  }
}
</script>

<template>
  <div class="content-area-inner">
    <div class="page-header">
      <h1>简历</h1>
    </div>

    <!-- Password Gate -->
    <div v-if="!isAuthenticated" class="password-gate glass-card">
      <svg class="lock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
        <path d="M7 11V7a5 5 0 0110 0v4"/>
      </svg>
      <h2>此页面需要密码访问</h2>
      <p>请输入密码以查看简历内容</p>
      <form @submit.prevent="handleSubmit" class="password-form">
        <input
          v-model="password"
          type="password"
          placeholder="请输入密码"
          class="password-input"
          autofocus
        />
        <button type="submit" class="password-btn">确认</button>
      </form>
      <p v-if="error" class="error-msg">{{ error }}</p>
    </div>

    <!-- PDF Display -->
    <div v-else class="resume-viewer glass-card">
      <embed
        src="/resume.pdf"
        type="application/pdf"
        class="pdf-embed"
      />
    </div>
  </div>
</template>

<style scoped>
.password-gate {
  max-width: 420px;
  margin: 60px auto;
  text-align: center;
  padding: 50px 40px;
}

.lock-icon {
  width: 56px;
  height: 56px;
  color: var(--text-muted);
  margin-bottom: 20px;
}

.password-gate h2 {
  font-size: 20px;
  margin-bottom: 8px;
  font-family: var(--serif);
}

.password-gate p {
  color: var(--text-muted);
  font-size: 14px;
  margin-bottom: 24px;
}

.password-form {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.password-input {
  flex: 1;
  max-width: 240px;
  padding: 10px 16px;
  border: 1px solid var(--border-color, rgba(128, 128, 128, 0.3));
  border-radius: 8px;
  background: var(--bg-secondary, rgba(255,255,255,0.05));
  color: var(--text-primary);
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.password-input:focus {
  border-color: var(--accent, #6c63ff);
}

.password-btn {
  padding: 10px 24px;
  background: var(--accent, #6c63ff);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.password-btn:hover {
  opacity: 0.85;
}

.error-msg {
  color: #e74c3c;
  margin-top: 16px;
  font-size: 14px;
}

.resume-viewer {
  height: calc(100vh - 160px);
  min-height: 600px;
  padding: 0;
  overflow: hidden;
}

.pdf-embed {
  width: 100%;
  height: 100%;
  border: none;
  border-radius: 12px;
}
</style>
