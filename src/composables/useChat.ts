import { ref, readonly } from 'vue'
import type {
  ChatMessage,
  ChatSendRequest,
  SearchResult,
  ChatSession,
  ChatSessionDetail,
} from '../types/chat'

// ============================================================
// 可配置的后端 API 地址（默认同源）
// ============================================================
const API_BASE = '/api/chat'

// ============================================================
// 工具函数
// ============================================================
function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
}

// ============================================================
// Composable
// ============================================================
export function useChat() {
  // --- 状态 ---
  const messages = ref<ChatMessage[]>([])
  const sessionId = ref<string>('')
  const isLoading = ref(false)
  const error = ref<string>('')
  const streamingMessageId = ref<string | null>(null)
  const sessions = ref<ChatSession[]>([])
  const sessionsLoading = ref(false)

  // --- 内部 ---
  let abortController: AbortController | null = null

  // --- 加载会话列表 ---
  async function loadSessions(): Promise<void> {
    sessionsLoading.value = true
    try {
      const res = await fetch(`${API_BASE}/sessions`)
      if (res.ok) {
        const data = await res.json()
        sessions.value = data.sessions || []
      }
    } catch {
      // 后端不可用时静默失败
    } finally {
      sessionsLoading.value = false
    }
  }

  // --- 发送消息 ---
  async function send(
    content: string,
    options: { deepThinking?: boolean; webSearch?: boolean } = {}
  ): Promise<void> {
    if (!content.trim() || isLoading.value) return

    const { deepThinking = false, webSearch = false } = options

    const isNewSession = !sessionId.value

    // 添加用户消息
    const userMsg: ChatMessage = {
      id: genId(),
      role: 'user',
      content: content.trim(),
      createdAt: Date.now(),
    }
    messages.value.push(userMsg)

    // 创建助手消息占位
    const assistantMsg: ChatMessage = {
      id: genId(),
      role: 'assistant',
      content: '',
      thinking: '',
      createdAt: Date.now(),
    }
    messages.value.push(assistantMsg)
    streamingMessageId.value = assistantMsg.id

    error.value = ''
    isLoading.value = true

    const body: ChatSendRequest = {
      sessionId: sessionId.value || undefined,
      message: content.trim(),
      deepThinking,
      webSearch,
      history: messages.value
        .filter((m) => m.id !== assistantMsg.id)
        .map((m) => ({ role: m.role, content: m.content })),
    }

    abortController = new AbortController()

    try {
      const response = await fetch(`${API_BASE}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: abortController.signal,
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      // 读取 SSE 流
      const reader = response.body?.getReader()
      if (!reader) throw new Error('Response body is not readable')

      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        let currentEvent = ''
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7).trim()
          } else if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim()
            if (!dataStr) continue
            try {
              const data = JSON.parse(dataStr)
              handleSSEEvent(currentEvent, data, assistantMsg)
            } catch { /* skip malformed JSON */ }
            currentEvent = ''
          }
        }
      }
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        // 用户主动取消
      } else if (e instanceof Error) {
        error.value = e.message
        const idx = messages.value.findIndex((m) => m.id === assistantMsg.id)
        if (idx !== -1 && !assistantMsg.content && !assistantMsg.thinking) {
          messages.value.splice(idx, 1)
        }
      }
    } finally {
      isLoading.value = false
      streamingMessageId.value = null
      abortController = null
      // 新会话首次对话完成后刷新列表
      if (isNewSession && sessionId.value) {
        loadSessions()
      }
    }
  }

  function handleSSEEvent(
    eventType: string,
    data: Record<string, unknown>,
    msg: ChatMessage
  ): void {
    switch (eventType) {
      case 'content':
        msg.content += (data.delta as string) || ''
        break
      case 'thinking':
        msg.thinking = (msg.thinking || '') + ((data.delta as string) || '')
        break
      case 'search':
        msg.searchResults = (data.results as SearchResult[]) || []
        break
      case 'done': {
        const sid = data.sessionId as string | undefined
        if (sid && !sessionId.value) {
          sessionId.value = sid
        }
        break
      }
      case 'error':
        error.value = (data.message as string) || '未知错误'
        break
    }
  }

  // --- 取消生成 ---
  async function cancel(): Promise<void> {
    if (!isLoading.value) return
    abortController?.abort()
    if (sessionId.value) {
      try {
        await fetch(`${API_BASE}/cancel`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: sessionId.value }),
        })
      } catch { /* ignore */ }
    }
    isLoading.value = false
    streamingMessageId.value = null
  }

  // --- 重试 ---
  async function retry(): Promise<void> {
    if (messages.value.length < 2) return
    const lastUserIdx = [...messages.value]
      .reverse()
      .findIndex((m) => m.role === 'user')
    if (lastUserIdx === -1) return
    const actualIdx = messages.value.length - 1 - lastUserIdx
    const lastUserMsg = messages.value[actualIdx]
    messages.value.splice(actualIdx)
    await send(lastUserMsg.content)
  }

  // --- 新建会话 ---
  function newSession(): void {
    messages.value = []
    sessionId.value = ''
    error.value = ''
    isLoading.value = false
    streamingMessageId.value = null
  }

  // --- 加载单个会话 ---
  async function loadSession(id: string): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/sessions/${id}`)
      if (!res.ok) throw new Error('加载失败')
      const data: ChatSessionDetail = await res.json()
      sessionId.value = data.id
      messages.value = data.messages || []
      error.value = ''
    } catch (e: unknown) {
      error.value = e instanceof Error ? e.message : '加载会话失败'
    }
  }

  // --- 删除会话 ---
  async function deleteSession(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/sessions/${id}`, { method: 'DELETE' })
      if (id === sessionId.value) {
        newSession()
      }
      if (res.ok) {
        sessions.value = sessions.value.filter((s) => s.id !== id)
      }
      return res.ok
    } catch {
      return false
    }
  }

  return {
    // 状态（只读）
    messages: readonly(messages),
    sessionId: readonly(sessionId),
    isLoading: readonly(isLoading),
    error: readonly(error),
    streamingMessageId: readonly(streamingMessageId),
    sessions: readonly(sessions),
    sessionsLoading: readonly(sessionsLoading),

    // 方法
    send,
    cancel,
    retry,
    newSession,
    loadSessions,
    loadSession,
    deleteSession,
  }
}
