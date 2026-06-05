<script setup lang="ts">
import { ref, watch, nextTick, computed, onMounted } from 'vue'
import { marked } from 'marked'
import { useChat } from '../composables/useChat'

const {
  messages,
  sessionId,
  isLoading,
  error,
  streamingMessageId,
  sessions,
  send,
  cancel,
  retry,
  newSession,
  loadSessions,
  loadSession,
  deleteSession,
} = useChat()

// --- 输入 ---
const inputText = ref('')
const deepThinking = ref(false)
const webSearch = ref(false)

// --- UI 状态 ---
const chatContainer = ref<HTMLElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const expandedThinking = ref<Set<string>>(new Set())
const sidebarOpen = ref(false)
const deletingId = ref<string | null>(null)

// --- 计算属性 ---
const hasMessages = computed(() => messages.value.length > 0)
const currentSessionTitle = computed(() => {
  const s = sessions.value.find((s) => s.id === sessionId.value)
  return s?.title || '新对话'
})

// --- 初始化 ---
onMounted(() => {
  loadSessions()
})

// --- 发送 ---
async function handleSend() {
  if (!inputText.value.trim() || isLoading.value) return
  const text = inputText.value
  inputText.value = ''
  await send(text, {
    deepThinking: deepThinking.value,
    webSearch: webSearch.value,
  })
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
  }
}

// --- 键盘 ---
function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}

// --- 自适应 textarea ---
function handleInput() {
  const el = textareaRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 200) + 'px'
}

// --- 滚动到底部 ---
async function scrollToBottom() {
  await nextTick()
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}

// --- 切换思考 ---
function toggleThinking(id: string) {
  const s = new Set(expandedThinking.value)
  if (s.has(id)) s.delete(id)
  else s.add(id)
  expandedThinking.value = s
}

// --- Markdown ---
function renderMarkdown(text: string): string {
  if (!text) return ''
  return marked.parse(text, { async: false }) as string
}

// --- 选择会话 ---
async function selectSession(id: string) {
  if (id === sessionId.value) return
  await loadSession(id)
  sidebarOpen.value = false
  scrollToBottom()
}

// --- 新建并聚焦 ---
function handleNewSession() {
  newSession()
  sidebarOpen.value = false
}

// --- 删除会话 ---
async function handleDeleteSession(id: string, e: Event) {
  e.stopPropagation()
  deletingId.value = id
  await deleteSession(id)
  deletingId.value = null
}

// --- 格式化时间 ---
function formatTime(isoStr: string): string {
  try {
    const d = new Date(isoStr)
    const now = new Date()
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24))
    if (diffDays === 0) return '今天'
    if (diffDays === 1) return '昨天'
    if (diffDays < 7) return `${diffDays}天前`
    return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
  } catch {
    return ''
  }
}

// --- 自动滚动 ---
watch(() => messages.value.length, () => scrollToBottom())
watch(
  () => {
    const last = messages.value[messages.value.length - 1]
    return last ? last.content + (last.thinking || '') : ''
  },
  () => scrollToBottom()
)
</script>

<template>
  <div class="chat-layout">
    <!-- ====== 移动端遮罩 ====== -->
    <div
      v-if="sidebarOpen"
      class="sidebar-overlay"
      @click="sidebarOpen = false"
    />

    <!-- ====== 左侧边栏 ====== -->
    <aside :class="['chat-sidebar', { open: sidebarOpen }]">
      <div class="sidebar-header">
        <button class="sidebar-new-btn" @click="handleNewSession">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          新对话
        </button>
      </div>

      <div class="sidebar-list">
        <button
          v-for="s in sessions"
          :key="s.id"
          :class="['sidebar-item', { active: s.id === sessionId }]"
          @click="selectSession(s.id)"
        >
          <div class="sidebar-item-content">
            <span class="sidebar-item-title">{{ s.title || '新对话' }}</span>
            <span class="sidebar-item-meta">{{ s.messageCount }} 条消息 · {{ formatTime(s.updatedAt) }}</span>
          </div>
          <button
            class="sidebar-item-delete"
            :disabled="deletingId === s.id"
            @click="handleDeleteSession(s.id, $event)"
            title="删除会话"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
            </svg>
          </button>
        </button>

        <!-- 空状态 -->
        <div v-if="sessions.length === 0 && !hasMessages" class="sidebar-empty">
          <p>暂无对话记录</p>
        </div>
      </div>
    </aside>

    <!-- ====== 右侧主区域 ====== -->
    <main class="chat-main">
      <!-- 顶部标题栏 -->
      <div class="chat-topbar">
        <button class="chat-hamburger" @click="sidebarOpen = !sidebarOpen" title="侧边栏">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
        <h2 class="chat-topbar-title">{{ currentSessionTitle }}</h2>
        <div class="chat-topbar-spacer" />
      </div>

      <!-- 消息区域 -->
      <div ref="chatContainer" class="chat-messages">
        <!-- 空状态 -->
        <div v-if="!hasMessages && !isLoading" class="chat-empty">
          <div class="chat-empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
            </svg>
          </div>
          <h3>有什么可以帮你的？</h3>
        </div>

        <!-- 消息 -->
        <template v-for="msg in messages" :key="msg.id">
          <!-- 用户消息 -->
          <div v-if="msg.role === 'user'" class="chat-msg chat-msg-user">
            <div class="chat-msg-bubble chat-msg-bubble-user">
              {{ msg.content }}
            </div>
          </div>

          <!-- 助手消息 -->
          <div v-else class="chat-msg chat-msg-assistant">
            <div class="chat-msg-avatar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Z"/>
                <path d="M8 9h8"/>
                <path d="M8 13h5"/>
              </svg>
            </div>
            <div class="chat-msg-body">
              <div class="chat-msg-bubble chat-msg-bubble-assistant">
                <!-- 搜索结果 -->
                <div v-if="msg.searchResults && msg.searchResults.length > 0" class="search-results">
                  <div class="search-results-title">🔍 搜索到以下信息：</div>
                  <div
                    v-for="(result, idx) in msg.searchResults"
                    :key="idx"
                    class="search-result-item"
                  >
                    <a :href="result.url" target="_blank" rel="noopener noreferrer" class="search-result-link">
                      {{ result.title }}
                    </a>
                    <p class="search-result-snippet">{{ result.snippet }}</p>
                  </div>
                </div>

                <!-- 深度思考 -->
                <div v-if="msg.thinking" class="thinking-block">
                  <button class="thinking-toggle" @click="toggleThinking(msg.id)">
                    <svg
                      :class="{ rotated: expandedThinking.has(msg.id) }"
                      class="thinking-chevron"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6"/>
                    </svg>
                    <span>🧠 {{ msg.content ? '思考过程' : '正在思考...' }}</span>
                  </button>
                  <div v-show="expandedThinking.has(msg.id)" class="thinking-content">
                    <div class="thinking-text">{{ msg.thinking }}</div>
                  </div>
                </div>

                <!-- 正文 -->
                <div
                  v-if="msg.content"
                  class="chat-content markdown-body"
                  v-html="renderMarkdown(msg.content)"
                />

                <!-- 加载动画 -->
                <div
                  v-if="!msg.content && !msg.thinking && msg.id === streamingMessageId && isLoading"
                  class="typing-indicator"
                >
                  <span class="typing-dot" />
                  <span class="typing-dot" />
                  <span class="typing-dot" />
                </div>
              </div>

              <!-- 操作按钮 -->
              <div v-if="msg.content && msg.id !== streamingMessageId" class="chat-msg-actions">
                <button class="msg-action-btn" @click="retry()" title="重新生成">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="1 4 1 10 7 10"/>
                    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </template>

        <!-- 错误 -->
        <div v-if="error" class="chat-error">
          <span>{{ error }}</span>
          <button @click="error = ''">✕</button>
        </div>
      </div>

      <!-- 底部输入区 -->
      <div class="chat-bottom">
        <!-- 功能开关（紧贴输入框上方） -->
        <div class="chat-options">
          <label
            :class="['option-chip', { active: deepThinking }]"
            title="开启后 AI 会展示思考过程"
          >
            <input type="checkbox" v-model="deepThinking" />
            <span class="option-chip-icon">🧠</span>
            <span>深度思考</span>
          </label>

          <label
            :class="['option-chip', { active: webSearch }]"
            title="开启后 AI 会搜索网络获取实时信息"
          >
            <input type="checkbox" v-model="webSearch" />
            <span class="option-chip-icon">🌐</span>
            <span>联网搜索</span>
          </label>
        </div>

        <!-- 输入框 -->
        <div class="chat-input-area">
          <div class="chat-input-wrapper">
            <textarea
              ref="textareaRef"
              v-model="inputText"
              class="chat-input"
              :disabled="isLoading"
              placeholder="输入消息..."
              rows="1"
              @keydown="handleKeydown"
              @input="handleInput"
            />

            <button
              v-if="isLoading"
              class="chat-btn chat-btn-stop"
              @click="cancel"
              title="停止生成"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <rect x="4" y="4" width="16" height="16" rx="2"/>
              </svg>
            </button>

            <button
              v-else
              class="chat-btn chat-btn-send"
              :disabled="!inputText.trim()"
              @click="handleSend"
              title="发送"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>

          <p class="chat-disclaimer">
            AI 生成内容仅供参考，请自行判断准确性。
          </p>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* ================================================
   整体布局 — 左侧边栏 + 右侧主区域
   ================================================ */
.chat-layout {
  display: flex;
  height: calc(100vh - 60px);
  overflow: hidden;
}

/* ===== 移动端遮罩 ===== */
.sidebar-overlay {
  display: none;
}

/* ================================================
   左侧边栏
   ================================================ */
.chat-sidebar {
  width: 260px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--border-color, rgba(128,128,128,0.12));
  background: var(--bg-sidebar, rgba(0,0,0,0.03));
  transition: transform 0.25s ease;
}

.sidebar-header {
  padding: 12px;
  flex-shrink: 0;
}

.sidebar-new-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 10px;
  border: 1px solid var(--border-color, rgba(128,128,128,0.2));
  border-radius: 10px;
  background: var(--bg-card, rgba(255,255,255,0.04));
  color: var(--text);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.sidebar-new-btn:hover {
  background: var(--bg-secondary, rgba(255,255,255,0.06));
  border-color: var(--accent, #6c63ff);
}

.sidebar-new-btn svg {
  width: 16px;
  height: 16px;
}

/* 会话列表 */
.sidebar-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 8px 12px;
}

.sidebar-item {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 10px 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--text);
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  transition: background 0.15s;
  position: relative;
}

.sidebar-item:hover {
  background: var(--bg-secondary, rgba(255,255,255,0.04));
}

.sidebar-item.active {
  background: var(--bg-card, rgba(255,255,255,0.06));
  border: 1px solid var(--border-color, rgba(128,128,128,0.12));
}

.sidebar-item-content {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.sidebar-item-title {
  display: block;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 2px;
}

.sidebar-item-meta {
  font-size: 11px;
  color: var(--text-muted);
}

.sidebar-item-delete {
  opacity: 0;
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.15s;
  margin-left: 4px;
}

.sidebar-item:hover .sidebar-item-delete {
  opacity: 0.6;
}

.sidebar-item-delete:hover {
  opacity: 1 !important;
  background: rgba(231, 76, 60, 0.15);
  color: #e74c3c;
}

.sidebar-item-delete svg {
  width: 14px;
  height: 14px;
}

.sidebar-empty {
  text-align: center;
  padding: 24px 12px;
  color: var(--text-muted);
  font-size: 13px;
}

/* ================================================
   右侧主区域
   ================================================ */
.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  position: relative;
}

/* 顶部标题栏 */
.chat-topbar {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid var(--border-color, rgba(128,128,128,0.1));
  flex-shrink: 0;
  min-height: 48px;
}

.chat-hamburger {
  display: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--text);
  cursor: pointer;
  margin-right: 8px;
  transition: background 0.15s;
}

.chat-hamburger:hover {
  background: var(--bg-secondary, rgba(255,255,255,0.05));
}

.chat-hamburger svg {
  width: 20px;
  height: 20px;
}

.chat-topbar-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-h);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.chat-topbar-spacer {
  width: 36px;
}

/* ===== 消息区域 ===== */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px 0;
  scroll-behavior: smooth;
}

.chat-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-muted);
  text-align: center;
  padding: 40px;
}

.chat-empty-icon svg {
  width: 56px;
  height: 56px;
  opacity: 0.25;
  margin-bottom: 16px;
}

.chat-empty h3 {
  font-size: 20px;
  color: var(--text-h);
  font-family: var(--serif);
}

/* ===== 消息气泡 ===== */
.chat-msg {
  margin-bottom: 24px;
  padding: 0 16px;
}

.chat-msg-user {
  display: flex;
  justify-content: flex-end;
}

.chat-msg-assistant {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.chat-msg-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--accent, #6c63ff);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #fff;
}

.chat-msg-avatar svg {
  width: 18px;
  height: 18px;
}

.chat-msg-body {
  flex: 1;
  min-width: 0;
}

.chat-msg-bubble {
  border-radius: 16px;
  padding: 14px 18px;
  line-height: 1.65;
  font-size: 14px;
  display: inline-block;
}

.chat-msg-bubble-user {
  background: var(--accent, #6c63ff);
  color: #fff;
  border-bottom-right-radius: 4px;
  max-width: 80%;
}

.chat-msg-bubble-assistant {
  background: var(--bg-card, rgba(255,255,255,0.04));
  border: 1px solid var(--border-color, rgba(128,128,128,0.1));
  color: var(--text);
  border-bottom-left-radius: 4px;
  max-width: 95%;
  width: 100%;
  display: block;
}

/* ===== 消息操作 ===== */
.chat-msg-actions {
  display: flex;
  gap: 4px;
  margin-top: 4px;
}

.msg-action-btn {
  padding: 4px 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
}

.msg-action-btn:hover {
  background: var(--bg-secondary, rgba(255,255,255,0.05));
  color: var(--text-h);
}

.msg-action-btn svg {
  width: 15px;
  height: 15px;
}

/* ===== 思考过程 ===== */
.thinking-block {
  margin-bottom: 12px;
}

.thinking-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 13px;
  cursor: pointer;
  padding: 0;
  transition: color 0.2s;
}

.thinking-toggle:hover { color: var(--text); }

.thinking-chevron {
  width: 14px;
  height: 14px;
  transition: transform 0.2s;
}
.thinking-chevron.rotated { transform: rotate(90deg); }

.thinking-content {
  margin-top: 8px;
  padding: 12px;
  border-radius: 8px;
  background: rgba(128,128,128,0.06);
  border-left: 3px solid var(--accent, #6c63ff);
}

.thinking-text {
  font-size: 13px;
  color: var(--text-muted);
  white-space: pre-wrap;
  word-break: break-word;
}

/* ===== 搜索结果 ===== */
.search-results {
  margin-bottom: 12px;
  padding: 12px;
  border-radius: 8px;
  background: rgba(128,128,128,0.05);
}

.search-results-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-h);
}

.search-result-item { margin-bottom: 8px; }
.search-result-item:last-child { margin-bottom: 0; }

.search-result-link {
  font-size: 13px;
  font-weight: 500;
  color: var(--accent, #6c63ff);
  text-decoration: none;
  display: block;
  margin-bottom: 2px;
}
.search-result-link:hover { text-decoration: underline; }

.search-result-snippet {
  font-size: 12px;
  color: var(--text-muted);
  margin: 0;
}

/* ===== Markdown ===== */
.markdown-body { word-break: break-word; }
.markdown-body :deep(p) { margin: 0 0 8px; }
.markdown-body :deep(p:last-child) { margin-bottom: 0; }
.markdown-body :deep(h1), .markdown-body :deep(h2),
.markdown-body :deep(h3), .markdown-body :deep(h4) {
  margin: 12px 0 6px;
  font-family: var(--serif);
  color: var(--text-h);
}
.markdown-body :deep(ul), .markdown-body :deep(ol) {
  margin: 6px 0;
  padding-left: 20px;
}
.markdown-body :deep(li) { margin-bottom: 3px; }
.markdown-body :deep(code) {
  background: rgba(128,128,128,0.15);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 13px;
  font-family: 'SF Mono', 'Fira Code', monospace;
}
.markdown-body :deep(pre) {
  background: rgba(0,0,0,0.3);
  padding: 14px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 8px 0;
}
.markdown-body :deep(pre code) { background: none; padding: 0; border-radius: 0; }
.markdown-body :deep(blockquote) {
  border-left: 3px solid var(--accent, #6c63ff);
  margin: 8px 0;
  padding: 4px 12px;
  color: var(--text-muted);
}
.markdown-body :deep(table) { width: 100%; border-collapse: collapse; margin: 8px 0; }
.markdown-body :deep(th), .markdown-body :deep(td) {
  border: 1px solid var(--border-color, rgba(128,128,128,0.2));
  padding: 6px 12px;
  text-align: left;
  font-size: 13px;
}
.markdown-body :deep(th) { background: rgba(128,128,128,0.1); }
.markdown-body :deep(a) { color: var(--accent, #6c63ff); text-decoration: none; }
.markdown-body :deep(a:hover) { text-decoration: underline; }
.markdown-body :deep(img) { max-width: 100%; border-radius: 8px; margin: 8px 0; }

/* ===== 打字动画 ===== */
.typing-indicator { display: flex; align-items: center; gap: 4px; padding: 4px 0; }
.typing-dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--text-muted);
  animation: typing-bounce 1.4s ease-in-out infinite both;
}
.typing-dot:nth-child(1) { animation-delay: -0.32s; }
.typing-dot:nth-child(2) { animation-delay: -0.16s; }
.typing-dot:nth-child(3) { animation-delay: 0s; }

@keyframes typing-bounce {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.5; }
  40% { transform: scale(1); opacity: 1; }
}

/* ================================================
   底部 — 功能开关 + 输入框
   ================================================ */
.chat-bottom {
  flex-shrink: 0;
  padding: 0 16px 12px;
  max-width: 800px;
  width: 100%;
  margin: 0 auto;
}

/* 功能开关 chip 样式 */
.chat-options {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  padding: 0 2px;
}

.option-chip {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  border-radius: 20px;
  border: 1px solid var(--border-color, rgba(128,128,128,0.2));
  background: var(--bg-card, rgba(255,255,255,0.03));
  font-size: 12px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
}

.option-chip input { display: none; }

.option-chip:hover {
  border-color: var(--text-muted);
  color: var(--text);
}

.option-chip.active {
  background: rgba(108, 99, 255, 0.1);
  border-color: var(--accent, #6c63ff);
  color: var(--accent, #6c63ff);
}

.option-chip-icon {
  font-size: 14px;
}

/* 输入框 */
.chat-input-area {
  /* container */
}

.chat-input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.chat-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid var(--border-color, rgba(128,128,128,0.2));
  border-radius: 14px;
  background: var(--bg-card, rgba(255,255,255,0.04));
  color: var(--text);
  font-size: 14px;
  font-family: inherit;
  line-height: 1.5;
  resize: none;
  outline: none;
  max-height: 200px;
  transition: border-color 0.2s;
}

.chat-input:focus {
  border-color: var(--accent, #6c63ff);
}

.chat-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.chat-btn {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
}

.chat-btn svg { width: 18px; height: 18px; }

.chat-btn-send {
  background: var(--accent, #6c63ff);
  color: #fff;
}
.chat-btn-send:hover:not(:disabled) { opacity: 0.85; transform: scale(1.05); }
.chat-btn-send:disabled {
  background: rgba(128,128,128,0.2);
  color: rgba(128,128,128,0.4);
  cursor: not-allowed;
}

.chat-btn-stop {
  background: #e74c3c;
  color: #fff;
  animation: pulse-stop 1.5s ease-in-out infinite;
}

@keyframes pulse-stop {
  0%, 100% { box-shadow: 0 0 0 0 rgba(231,76,60,0.4); }
  50% { box-shadow: 0 0 0 8px rgba(231,76,60,0); }
}

.chat-disclaimer {
  text-align: center;
  font-size: 11px;
  color: var(--text-muted);
  margin: 6px 0 0;
  opacity: 0.5;
}

/* ===== 错误 ===== */
.chat-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(231,76,60,0.1);
  border: 1px solid rgba(231,76,60,0.3);
  color: #e74c3c;
  padding: 10px 16px;
  border-radius: 10px;
  margin: 8px 16px;
  font-size: 13px;
}
.chat-error button {
  background: none; border: none;
  color: #e74c3c; cursor: pointer;
  font-size: 14px; padding: 0 4px;
}

/* ================================================
   响应式
   ================================================ */
@media (max-width: 768px) {
  .chat-sidebar {
    position: fixed;
    top: 60px;
    left: 0;
    bottom: 0;
    z-index: 100;
    transform: translateX(-100%);
    width: 280px;
    box-shadow: 2px 0 12px rgba(0,0,0,0.2);
    background: var(--bg-primary, #1a1a2e);
  }

  .chat-sidebar.open {
    transform: translateX(0);
  }

  .sidebar-overlay {
    display: block;
    position: fixed;
    inset: 0;
    top: 60px;
    background: rgba(0,0,0,0.4);
    z-index: 99;
  }

  .chat-hamburger {
    display: flex;
  }
}
</style>
