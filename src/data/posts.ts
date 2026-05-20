export interface Post {
  slug: string
  title: string
  date: string
  tags: string[]
  excerpt: string
  content: string
  coverImage?: string
}

const fallbackPosts: Post[] = [
  {
    slug: 'hello-world',
    title: 'Hello World —— 我的第一篇博客',
    date: '2026-05-19',
    tags: ['随笔', '入门'],
    excerpt: '这是我的第一篇博客文章，记录了我开始搭建个人博客的过程和初衷。',
    content: `<h2>为什么开始写博客</h2>
<p>写博客是一个很好的习惯。通过记录自己的学习和思考，不仅能够加深理解，还能帮助他人。</p>
<h2>技术选型</h2>
<p>这个博客使用了 React + TypeScript + Vite 构建，路由使用了 React Router。后续我会逐步加入更多功能。</p>
<h2>计划</h2>
<p>接下来我会持续更新这个博客，分享前端开发、个人成长相关的内容。</p>`,
  },
]

let posts: Post[]
try {
  const generated = await import('./posts-generated')
  posts = generated.default.length > 0 ? generated.default : fallbackPosts
} catch {
  posts = fallbackPosts
}

export function getAllPosts(): Post[] {
  return posts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
}

export function getPostBySlug(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug)
}

export function getAllTags(): string[] {
  const tagSet = new Set(posts.flatMap((p) => p.tags))
  return Array.from(tagSet).sort()
}

export function getPostsByTag(tag: string): Post[] {
  return getAllPosts().filter((p) => p.tags.includes(tag))
}
