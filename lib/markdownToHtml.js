/**
 * Convert Markdown to Clean HTML
 * Handles: headings, bold, italic, lists, paragraphs, code blocks
 */
export function markdownToHtml(markdown) {
  if (!markdown) return ''

  let html = markdown
    // Escape HTML special characters first (but not our markers)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  // Headers: ## Title -> <h2>Title</h2>
  html = html.replace(/^### (.*?)$/gm, '<h3 class="text-lg font-bold text-gray-900 mt-6 mb-3">$1</h3>')
  html = html.replace(/^## (.*?)$/gm, '<h2 class="text-xl font-bold text-gray-900 mt-8 mb-4">$1</h2>')
  html = html.replace(/^# (.*?)$/gm, '<h1 class="text-2xl font-bold text-gray-900 mt-8 mb-4">$1</h1>')

  // Bold: **text** or __text__ -> <strong>text</strong>
  html = html.replace(/\*\*(.*?)\*\*/gm, '<strong class="font-bold text-gray-900">$1</strong>')
  html = html.replace(/__(.*?)__/gm, '<strong class="font-bold text-gray-900">$1</strong>')

  // Italic: *text* or _text_ -> <em>text</em>
  html = html.replace(/\*(.*?)\*/gm, '<em class="italic">$1</em>')
  html = html.replace(/_(.*?)_/gm, '<em class="italic">$1</em>')

  // Inline code: `code` -> <code>code</code>
  html = html.replace(/`(.*?)`/gm, '<code class="bg-gray-100 text-red-600 px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')

  // Code blocks: ```language\ncode\n```
  html = html.replace(/```(\w*)\n([\s\S]*?)```/gm, (match, lang, code) => {
    return `<pre class="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto my-4"><code class="text-sm font-mono">${code.trim()}</code></pre>`
  })

  // Unordered lists: - item or * item
  html = html.replace(/^[\*\-] (.*?)$/gm, '<li class="ml-4 mb-2 list-disc list-inside">$1</li>')
  html = html.replace(/(<li class="ml-4 mb-2 list-disc list-inside">.*?<\/li>)/s, '<ul class="my-4">$1</ul>')

  // Ordered lists: 1. item, 2. item, etc.
  html = html.replace(/^\d+\. (.*?)$/gm, '<li class="ml-4 mb-2 list-decimal list-inside">$1</li>')
  html = html.replace(/(<li class="ml-4 mb-2 list-decimal list-inside">.*?<\/li>)/s, '<ol class="my-4">$1</ol>')

  // Horizontal line: ---, ***, ___
  html = html.replace(/^[\*\-_]{3,}$/gm, '<hr class="my-6 border-gray-300">')

  // Links: [text](url) -> <a href="url">text</a>
  html = html.replace(/\[(.*?)\]\((.*?)\)/gm, '<a href="$2" class="text-blue-600 hover:text-blue-800 underline">$1</a>')

  // Blockquote: > text -> <blockquote>text</blockquote>
  html = html.replace(/^&gt; (.*?)$/gm, '<blockquote class="border-l-4 border-blue-500 pl-4 italic text-gray-600 my-4">$1</blockquote>')

  // Paragraphs: double newline = new paragraph
  html = html
    .split(/\n\n+/)
    .map((para) => {
      // Skip if already a block element
      if (
        para.includes('<h') ||
        para.includes('<ul>') ||
        para.includes('<ol>') ||
        para.includes('<pre>') ||
        para.includes('<blockquote>') ||
        para.includes('<hr>') ||
        para.trim() === ''
      ) {
        return para
      }
      return `<p class="mb-4 text-gray-700 leading-relaxed">${para.trim()}</p>`
    })
    .join('\n')

  // Clean up multiple consecutive block elements
  html = html.replace(/<\/p>\n<p class="mb-4/g, '</p>\n<p class="mb-4')

  return html
}

/**
 * Extract clean text without markdown
 */
export function stripMarkdown(markdown) {
  if (!markdown) return ''

  return markdown
    .replace(/^#+\s+/gm, '') // Remove headers
    .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
    .replace(/__(.*?)__/g, '$1') // Remove bold
    .replace(/\*(.*?)\*/g, '$1') // Remove italic
    .replace(/_(.*?)_/g, '$1') // Remove italic
    .replace(/`(.*?)`/g, '$1') // Remove inline code
    .replace(/```[\s\S]*?```/g, '') // Remove code blocks
    .replace(/^\s*[-*]\s+/gm, '') // Remove list markers
    .replace(/^\s*\d+\.\s+/gm, '') // Remove ordered list markers
    .replace(/^>\s+/gm, '') // Remove blockquote markers
    .replace(/[\*\-_]{3,}/g, '') // Remove horizontal lines
    .replace(/\[(.*?)\]\((.*?)\)/g, '$1') // Remove link syntax
    .replace(/\n\n+/g, '\n') // Remove excessive newlines
    .trim()
}
