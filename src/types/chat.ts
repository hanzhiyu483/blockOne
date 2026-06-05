// ============================================================
// AI Chat API 接口定义
// 前端按此接口实现，后端需按此规范提供 API
// ============================================================

// --- 消息角色 ---
export type ChatRole = 'user' | 'assistant' | 'system'

// --- 单条消息 ---
export interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  /** 深度思考过程（仅 assistant 消息可能有） */
  thinking?: string
  /** 联网搜索结果 */
  searchResults?: SearchResult[]
  createdAt: number
}

// --- 联网搜索结果 ---
export interface SearchResult {
  title: string
  url: string
  snippet: string
}

// --- POST /api/chat/send 请求 ---
export interface ChatSendRequest {
  /** 会话 ID，新会话传空字符串或 omit */
  sessionId?: string
  /** 用户当前消息 */
  message: string
  /** 是否开启深度思考 */
  deepThinking: boolean
  /** 是否开启联网搜索 */
  webSearch: boolean
  /** 历史消息（不含当前消息），首次传空数组 */
  history: { role: ChatRole; content: string }[]
}

// --- SSE 事件类型 ---
export type SSEEventType =
  | 'content'    // 正文内容增量
  | 'thinking'   // 深度思考过程增量
  | 'search'     // 联网搜索结果
  | 'done'       // 生成完成
  | 'error'      // 发生错误

// --- SSE content 事件 data ---
export interface SSEContentData {
  type: 'content'
  /** 增量文本 */
  delta: string
}

// --- SSE thinking 事件 data ---
export interface SSEThinkingData {
  type: 'thinking'
  /** 思考过程增量文本 */
  delta: string
}

// --- SSE search 事件 data ---
export interface SSESearchData {
  type: 'search'
  /** 搜索结果列表 */
  results: SearchResult[]
}

// --- SSE done 事件 data ---
export interface SSEDoneData {
  type: 'done'
  /** 后端返回的会话 ID */
  sessionId?: string
}

// --- SSE error 事件 data ---
export interface SSEErrorData {
  type: 'error'
  message: string
}

// --- 联合 SSE 数据类型 ---
export type SSEData =
  | SSEContentData
  | SSEThinkingData
  | SSESearchData
  | SSEDoneData
  | SSEErrorData

// --- 会话摘要（列表用） ---
export interface ChatSession {
  id: string
  title: string
  messageCount: number
  updatedAt: string
}

// --- GET /api/chat/sessions 响应 ---
export interface ChatSessionsResponse {
  sessions: ChatSession[]
}

// --- GET /api/chat/sessions/:id 响应 ---
export interface ChatSessionDetail {
  id: string
  title: string
  messages: ChatMessage[]
}

// --- POST /api/chat/cancel 请求 ---
export interface ChatCancelRequest {
  sessionId: string
}

// ============================================================
// 以下为后端实现参考 — 实际 API 路径和 SSE 协议
// ============================================================

/**
 * ## API 端点总览
 *
 * | 方法 | 路径 | 说明 |
 * |------|------|------|
 * | POST | /api/chat/send | 发送消息（SSE 流式响应） |
 * | POST | /api/chat/cancel | 取消当前生成 |
 * | GET  | /api/chat/sessions | 获取会话列表 |
 * | GET  | /api/chat/sessions/:id | 获取单个会话详情 |
 * | DELETE | /api/chat/sessions/:id | 删除会话 |
 *
 * ## SSE 协议规范
 *
 * Content-Type: text/event-stream
 *
 * 每条消息格式：
 * ```
 * event: <event-type>
 * data: <json-payload>
 *
 * ```
 *
 * 事件类型及 payload：
 * - `content` → `{"type":"content","delta":"文本增量"}`
 * - `thinking` → `{"type":"thinking","delta":"思考过程增量"}`
 * - `search` → `{"type":"search","results":[{"title":"标题","url":"https://...","snippet":"摘要"}]}`
 * - `done` → `{"type":"done","sessionId":"会话ID"}`
 * - `error` → `{"type":"error","message":"错误信息"}`
 *
 * ## 后端实现要点
 *
 * 1. 接收到 POST /api/chat/send 后，将 message 追加到 history，调用 LLM
 * 2. deepThinking=true 时，通过 `thinking` 事件发送思考过程
 * 3. webSearch=true 时，先执行搜索，通过 `search` 事件发送结果，再开始 LLM 生成
 * 4. 生成过程中，通过 `content` 事件逐 token 发送正文
 * 5. 生成完成后，发送 `done` 事件
 * 6. POST /api/chat/cancel 用于中断生成（前端同时使用 AbortController 中断 SSE 连接）
 * 7. 建议在 Java 后端使用 SseEmitter（Spring） 实现 SSE
 */
