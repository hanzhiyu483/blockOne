<script setup lang="ts">
</script>

<template>
  <div class="content-area-inner">
    <div class="page-header">
      <h1>快捷导航</h1>
      <p>常用学习与求职网站</p>
    </div>

    <div class="nav-grid">
      <!-- LeetCode -->
      <a href="https://leetcode.cn" target="_blank" rel="noopener noreferrer" class="nav-card glass-card">
        <div class="nav-icon leetcode">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M13.483 0a1.374 1.374 0 00-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 00-1.209 2.104 5.35 5.35 0 00-.125.513 5.527 5.527 0 00.062 2.362 5.83 5.83 0 00.349 1.017 5.938 5.938 0 001.271 1.818l1.277 1.367a5.406 5.406 0 002.134 1.358 4.87 4.87 0 002.115.109 4.74 4.74 0 001.38-.493c.47-.269.899-.63 1.278-1.083L13.483 24a5.91 5.91 0 003.506-1.507 6.415 6.415 0 001.763-3.115 6.811 6.811 0 00-.38-3.584 6.365 6.365 0 00-1.47-2.066l-1.474-1.574a5.57 5.57 0 00-2.462-1.556 4.83 4.83 0 00-2.684.021 4.963 4.963 0 00-1.10.49 5.79 5.79 0 00-.986.837l2.68-2.87 4.88-5.233a1.37 1.37 0 00.372-.898 1.398 1.398 0 00-.484-1.039 1.374 1.374 0 00-.591-.303zm-.185 9.41a3.66 3.66 0 011.593.368 3.954 3.954 0 011.363 1.187l1.184 1.275a4.046 4.046 0 01.954 1.683 4.48 4.48 0 01.02 1.978 4.284 4.284 0 01-.786 1.649 3.928 3.928 0 01-2.31 1.503 3.494 3.494 0 01-2.175-.18 3.347 3.347 0 01-1.056-.87l-1.316-1.427a3.883 3.883 0 01-.837-1.453 3.649 3.649 0 01.076-2.025 3.498 3.498 0 01.959-1.42l.019-.017c.267-.235.562-.456.882-.657a4.007 4.007 0 011.184-.486c.12-.026.242-.049.366-.068z"/>
          </svg>
        </div>
        <div class="nav-info">
          <h3>力扣 (LeetCode)</h3>
          <p>算法刷题平台，面试必备</p>
        </div>
        <svg class="nav-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="5" y1="12" x2="19" y2="12"/>
          <polyline points="12 5 19 12 12 19"/>
        </svg>
      </a>

      <!-- CodeTop -->
      <a href="https://codetop.cc/home" target="_blank" rel="noopener noreferrer" class="nav-card glass-card">
        <div class="nav-icon codetop">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="16 18 22 12 16 6"/>
            <polyline points="8 6 2 12 8 18"/>
          </svg>
        </div>
        <div class="nav-info">
          <h3>CodeTop</h3>
          <p>大厂面试题频率统计，高频考点汇总</p>
        </div>
        <svg class="nav-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="5" y1="12" x2="19" y2="12"/>
          <polyline points="12 5 19 12 12 19"/>
        </svg>
      </a>

      <!-- 牛客 -->
      <a href="https://www.nowcoder.com" target="_blank" rel="noopener noreferrer" class="nav-card glass-card">
        <div class="nav-icon nowcoder">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
            <path d="M6 12v5c0 1.1 2.7 2 6 2s6-.9 6-2v-5"/>
          </svg>
        </div>
        <div class="nav-info">
          <h3>牛客网</h3>
          <p>求职招聘、笔试题库、面经分享</p>
        </div>
        <svg class="nav-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="5" y1="12" x2="19" y2="12"/>
          <polyline points="12 5 19 12 12 19"/>
        </svg>
      </a>

      <!-- JavaGuide -->
      <a href="https://javaguide.cn/home.html" target="_blank" rel="noopener noreferrer" class="nav-card glass-card">
        <div class="nav-icon javaguide">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
          </svg>
        </div>
        <div class="nav-info">
          <h3>JavaGuide</h3>
          <p>Java 面试指南，涵盖基础、并发、JVM 等核心知识</p>
        </div>
        <svg class="nav-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="5" y1="12" x2="19" y2="12"/>
          <polyline points="12 5 19 12 12 19"/>
        </svg>
      </a>
    </div>
  </div>
</template>

<style scoped>
.nav-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.nav-card {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 22px 24px;
  text-decoration: none;
  color: var(--text-h);
  transition: transform 0.2s, box-shadow 0.2s;
  flex: 0 1 360px;
  min-width: 280px;
}

.nav-card:hover {
  transform: translateY(-2px);
}

.nav-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.nav-icon svg {
  width: 28px;
  height: 28px;
}

.nav-icon.leetcode {
  background: rgba(255, 161, 22, 0.15);
  color: #ffa116;
}

.nav-icon.codetop {
  background: rgba(99, 102, 241, 0.15);
  color: #6366f1;
}

.nav-icon.nowcoder {
  background: rgba(34, 197, 94, 0.15);
  color: #22c55e;
}

.nav-icon.javaguide {
  background: rgba(14, 165, 233, 0.15);
  color: #0ea5e9;
}

.nav-info {
  flex: 1;
}

.nav-info h3 {
  font-size: 16px;
  margin-bottom: 4px;
  color: var(--text-h);
  font-family: var(--serif);
}

.nav-info p {
  font-size: 13px;
  color: var(--text-muted);
  margin: 0;
}

.nav-arrow {
  width: 20px;
  height: 20px;
  color: var(--text-muted);
  flex-shrink: 0;
  transition: transform 0.2s;
}

.nav-card:hover .nav-arrow {
  transform: translateX(4px);
}
</style>
