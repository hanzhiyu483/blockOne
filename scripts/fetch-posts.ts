import { Client } from '@notionhq/client'
import { writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'

const __dirname = dirname(fileURLToPath(import.meta.url))
process.loadEnvFile(resolve(__dirname, '..', '.env'))
const secret = process.env.NOTION_API_SECRET
const databaseId = process.env.NOTION_DATABASE_ID

if (!secret || !databaseId || databaseId === 'your-database-id-here') {
  console.log('Notion config not ready, skipping fetch.')
  process.exit(0)
}

const notion = new Client({ auth: secret })

interface Post {
  slug: string
  title: string
  date: string
  tags: string[]
  excerpt: string
  content: string
  coverImage?: string
}

function findTitleProp(props: Record<string, any>): string {
  for (const [, value] of Object.entries(props)) {
    if ((value as any).type === 'title') {
      return (value as any).title?.map((t: any) => t.plain_text).join('') ?? ''
    }
  }
  return ''
}

function getRichText(props: Record<string, any>, name: string): string {
  return props[name]?.rich_text?.map((t: any) => t.plain_text).join('') ?? ''
}

function getDate(props: Record<string, any>, name: string): string {
  return props[name]?.date?.start ?? ''
}

function getTags(props: Record<string, any>, name: string): string[] {
  return props[name]?.multi_select?.map((t: any) => t.name) ?? []
}

function getCheckbox(props: Record<string, any>, name: string): boolean {
  return props[name]?.checkbox ?? false
}

function getUrl(props: Record<string, any>, name: string): string {
  return props[name]?.url ?? ''
}

function richTextToHtml(richTextArray: any[]): string {
  if (!richTextArray) return ''
  return richTextArray.map((t: any) => {
    let text = escapeHtml(t.plain_text ?? '')
    const ann = t.annotations ?? {}
    if (ann.bold) text = `<strong>${text}</strong>`
    if (ann.italic) text = `<em>${text}</em>`
    if (ann.strikethrough) text = `<del>${text}</del>`
    if (ann.underline) text = `<u>${text}</u>`
    if (ann.code) text = `<code>${text}</code>`
    if (t.href || t.text?.link?.url) {
      const url = t.href || t.text?.link?.url
      text = `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${text}</a>`
    }
    return text
  }).join('')
}

function extractTitleFromBlocks(blocks: any[]): string {
  for (const block of blocks) {
    const type = (block as any).type
    if (type === 'heading_1') {
      const text = (block as any).heading_1?.rich_text?.map((t: any) => t.plain_text).join('') ?? ''
      if (text) return text
    }
    if (type === 'heading_2') {
      const text = (block as any).heading_2?.rich_text?.map((t: any) => t.plain_text).join('') ?? ''
      if (text) return text
    }
  }
  for (const block of blocks) {
    const type = (block as any).type
    if (type === 'paragraph') {
      const text = (block as any).paragraph?.rich_text?.map((t: any) => t.plain_text).join('') ?? ''
      if (text) return text.slice(0, 50)
    }
  }
  return ''
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

async function downloadImage(url: string, imageDir: string): Promise<string> {
  const hash = createHash('md5').update(url).digest('hex').slice(0, 12)
  const ext = url.includes('.png') ? 'png' : url.includes('.gif') ? 'gif' : 'jpg'
  const filename = `${hash}.${ext}`
  const filepath = resolve(imageDir, filename)

  if (!existsSync(filepath)) {
    try {
      const response = await fetch(url)
      if (response.ok) {
        const buffer = Buffer.from(await response.arrayBuffer())
        mkdirSync(imageDir, { recursive: true })
        writeFileSync(filepath, buffer)
      }
    } catch {
      return url
    }
  }
  return `/images/${filename}`
}

async function blocksToHtml(blocks: any[], imageDir: string): Promise<string> {
  const lines: string[] = []
  let i = 0

  while (i < blocks.length) {
    const block = blocks[i]
    const type = (block as any).type

    switch (type) {
      case 'paragraph': {
        const html = richTextToHtml((block as any).paragraph?.rich_text)
        if (html) lines.push(`<p>${html}</p>`)
        break
      }
      case 'heading_1': {
        const html = richTextToHtml((block as any).heading_1?.rich_text)
        if (html) lines.push(`<h1>${html}</h1>`)
        break
      }
      case 'heading_2': {
        const html = richTextToHtml((block as any).heading_2?.rich_text)
        if (html) lines.push(`<h2>${html}</h2>`)
        break
      }
      case 'heading_3': {
        const html = richTextToHtml((block as any).heading_3?.rich_text)
        if (html) lines.push(`<h3>${html}</h3>`)
        break
      }
      case 'bulleted_list_item': {
        // Group consecutive bulleted list items
        const items: string[] = []
        while (i < blocks.length && (blocks[i] as any).type === 'bulleted_list_item') {
          const item = blocks[i] as any
          items.push(`<li>${richTextToHtml(item.bulleted_list_item?.rich_text)}</li>`)
          i++
        }
        lines.push(`<ul>${items.join('')}</ul>`)
        continue // skip the outer i++
      }
      case 'numbered_list_item': {
        const items: string[] = []
        while (i < blocks.length && (blocks[i] as any).type === 'numbered_list_item') {
          const item = blocks[i] as any
          items.push(`<li>${richTextToHtml(item.numbered_list_item?.rich_text)}</li>`)
          i++
        }
        lines.push(`<ol>${items.join('')}</ol>`)
        continue
      }
      case 'image': {
        const imageData = (block as any).image
        const url = imageData?.type === 'external'
          ? imageData.external?.url
          : imageData?.file?.url
        const caption = richTextToHtml(imageData?.caption)
        if (url) {
          const localPath = await downloadImage(url, imageDir)
          const captionHtml = caption ? `<figcaption>${caption}</figcaption>` : ''
          lines.push(`<figure><img src="${localPath}" alt="${escapeHtml(caption)}" loading="lazy" />${captionHtml}</figure>`)
        }
        break
      }
      case 'code': {
        const codeData = (block as any).code
        const lang = codeData?.language || ''
        const code = richTextToHtml(codeData?.rich_text) // rich_text to get plain text
        const codeText = codeData?.rich_text?.map((t: any) => escapeHtml(t.plain_text)).join('') ?? ''
        lines.push(`<pre><code class="language-${escapeHtml(lang)}">${codeText}</code></pre>`)
        break
      }
      case 'quote': {
        const html = richTextToHtml((block as any).quote?.rich_text)
        if (html) lines.push(`<blockquote>${html}</blockquote>`)
        break
      }
      case 'divider': {
        lines.push('<hr />')
        break
      }
      case 'callout': {
        const callout = (block as any).callout
        const html = richTextToHtml(callout?.rich_text)
        const emoji = callout?.icon?.emoji || callout?.icon?.type === 'emoji' ? (callout?.icon?.emoji ?? '') : ''
        if (html) lines.push(`<blockquote class="callout">${emoji ? `<span>${emoji}</span> ` : ''}${html}</blockquote>`)
        break
      }
      case 'toggle': {
        const toggleData = (block as any).toggle
        const summary = richTextToHtml(toggleData?.rich_text)
        lines.push(`<details><summary>${summary || '展开'}</summary></details>`)
        break
      }
      case 'bookmark':
      case 'link_preview': {
        const url = (block as any).bookmark?.url || (block as any).link_preview?.url
        if (url) lines.push(`<p><a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(url)}</a></p>`)
        break
      }
      // Skip unsupported block types silently
    }
    i++
  }

  return lines.join('\n')
}

async function main() {
  const db = await notion.databases.retrieve({ database_id: databaseId! })
  const dsId = (db as any).data_sources?.[0]?.id

  if (!dsId) {
    console.error('No data_source found for this database.')
    process.exit(1)
  }

  const response = await notion.dataSources.query({
    data_source_id: dsId,
    sorts: [{ property: 'Date', direction: 'descending' }],
  })

  const posts: Post[] = []
  const imageDir = resolve(__dirname, '..', 'public', 'images')

  for (const page of response.results) {
    if (!('properties' in page)) continue
    const props = page.properties as Record<string, any>

    const published = getCheckbox(props, 'Publish')
    if (!published) continue

    let dbTitle = findTitleProp(props)
    const slug = getRichText(props, 'Slug')
    const date = getDate(props, 'Date')
    const tags = getTags(props, 'Tags')
    const excerpt = getRichText(props, 'Excerpt')

    let content = ''
    try {
      const blocksResponse = await notion.blocks.children.list({
        block_id: page.id,
        page_size: 100,
      })
      content = await blocksToHtml(blocksResponse.results, imageDir)
      if (!dbTitle) {
        dbTitle = extractTitleFromBlocks(blocksResponse.results)
      }
      if (!content) {
        const textContent = getRichText(props, 'Content')
        if (textContent) {
          content = textContent
            .split('\n')
            .map((line) => line ? `<p>${escapeHtml(line)}</p>` : '')
            .join('\n')
        }
      }
    } catch (err: any) {
      console.error(`Failed to fetch blocks for page ${page.id}: ${err.message}`)
      content = getRichText(props, 'Content')
        .split('\n')
        .map((line) => line ? `<p>${escapeHtml(line)}</p>` : '')
        .join('\n')
    }

    const title = dbTitle || slug || 'Untitled'
    const finalSlug = slug || title
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9一-鿿-]/g, '')

    // Cover image: first try Notion URL property (Cover / 封面), then first image in content
    let coverImage = getUrl(props, 'Cover') || getUrl(props, '封面')
    if (!coverImage && content) {
      const m = content.match(/<img[^>]+src="([^"]+)"/)
      if (m) coverImage = m[1]
    }

    const post: Post = {
      slug: finalSlug,
      title,
      date,
      tags,
      excerpt,
      content,
    }
    if (coverImage) post.coverImage = coverImage
    posts.push(post)
  }

  const outDir = resolve(__dirname, '..', 'src', 'data')
  mkdirSync(outDir, { recursive: true })

  const fileContent = `// Auto-generated by scripts/fetch-posts.ts — do not edit manually
import type { Post } from './posts'

const posts: Post[] = ${JSON.stringify(posts, null, 2)}

export default posts
`

  writeFileSync(resolve(outDir, 'posts-generated.ts'), fileContent, 'utf-8')
  console.log(`Fetched ${posts.length} posts from Notion.`)
}

main().catch((err) => {
  console.error('Failed to fetch from Notion:', err.message)
  process.exit(1)
})
