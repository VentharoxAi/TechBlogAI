import { useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function ArticleExportTools({ article }) {
  const [prompts, setPrompts] = useState(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(null)

  if (!article) return null

  const generatePrompts = async () => {
    setLoading(true)
    try {
      const htmlContent = article.content || ''
      const plainText = htmlContent
        .replace(/<[^>]*>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')

      // Create prompts directly instead of calling API
      const copyArticlePrompt = `${article.title}

Category: ${article.category}
Tags: ${article.tags?.join(', ') || 'N/A'}

---

${plainText}

---
Created with TechBlog Pro AI Generation`

      const thumbnailPrompt = `Create a professional blog thumbnail for: "${article.title}"

Content summary: ${plainText.slice(0, 200)}

Requirements:
- 1200x630px dimensions
- Modern tech blog style
- Bold typography with main topic
- 2-3 contrasting colors
- Professional, not clickbait
- Include relevant icons/imagery

Design suggestions welcome from AI image generators (DALL-E, Midjourney)`

      const groqRegenerationPrompt = `Regenerate this article with improvements:

TITLE: ${article.title}
CATEGORY: ${article.category}

Original content:
${plainText.slice(0, 500)}

Please generate an improved version with:
1. Better structure and clarity
2. More real-world examples
3. Stronger call-to-action
4. Better SEO optimization
5. More engaging introduction`

      setPrompts({
        copyArticle: copyArticlePrompt,
        thumbnail: thumbnailPrompt,
        groq: groqRegenerationPrompt,
        stats: {
          title: article.title,
          category: article.category,
          length: htmlContent.length,
        },
      })
      toast.success('✨ Prompts ready!')
    } catch (err) {
      console.error('Error:', err)
      toast.error('Failed to prepare prompts')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label)
      toast.success(`✅ ${label} copied!`)
      setTimeout(() => setCopied(null), 2000)
    })
  }

  if (!prompts) {
    return (
      <div className="card bg-gradient-to-r from-purple-500 to-pink-500 text-white mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg">📋 Export & Copy Tools</h3>
            <p className="text-sm text-purple-100 mt-1">Generate copy-ready content and prompts</p>
          </div>
          <button
            onClick={generatePrompts}
            disabled={loading}
            className="bg-white text-purple-600 hover:bg-purple-50 px-4 py-2 rounded-lg font-semibold transition-all disabled:opacity-50"
          >
            {loading ? '⏳ Preparing...' : '✨ Generate'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 mb-6">
      {/* Copy Article */}
      <div className="card border-2 border-blue-300 bg-blue-50">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-bold text-gray-900 text-lg">📄 Copy Article</h4>
            <p className="text-xs text-gray-600">Full article in plain text format</p>
          </div>
          <button
            onClick={() => copyToClipboard(prompts.copyArticle, 'Article')}
            className={`px-3 py-2 rounded font-semibold text-sm transition-all whitespace-nowrap ${
              copied === 'Article'
                ? 'bg-green-500 text-white'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            {copied === 'Article' ? '✅ Copied!' : '📋 Copy'}
          </button>
        </div>
        <div className="bg-white rounded-lg p-3 text-xs text-gray-600 max-h-32 overflow-y-auto border border-blue-200">
          <pre className="whitespace-pre-wrap break-words font-mono text-xs">{prompts.copyArticle.slice(0, 400)}...</pre>
        </div>
      </div>

      {/* Thumbnail Prompt */}
      <div className="card border-2 border-orange-300 bg-orange-50">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-bold text-gray-900 text-lg">🖼️ Thumbnail Prompt</h4>
            <p className="text-xs text-gray-600">For designers or AI image tools</p>
          </div>
          <button
            onClick={() => copyToClipboard(prompts.thumbnail, 'Thumbnail')}
            className={`px-3 py-2 rounded font-semibold text-sm transition-all whitespace-nowrap ${
              copied === 'Thumbnail'
                ? 'bg-green-500 text-white'
                : 'bg-orange-500 text-white hover:bg-orange-600'
            }`}
          >
            {copied === 'Thumbnail' ? '✅ Copied!' : '📋 Copy'}
          </button>
        </div>
        <div className="bg-white rounded-lg p-3 text-xs text-gray-600 max-h-32 overflow-y-auto border border-orange-200">
          <p className="whitespace-pre-wrap">{prompts.thumbnail}</p>
        </div>
      </div>

      {/* Groq Regeneration */}
      <div className="card border-2 border-purple-300 bg-purple-50">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-bold text-gray-900 text-lg">⚡ Groq Regen Prompt</h4>
            <p className="text-xs text-gray-600">Regenerate with Groq API</p>
          </div>
          <button
            onClick={() => copyToClipboard(prompts.groq, 'Groq')}
            className={`px-3 py-2 rounded font-semibold text-sm transition-all whitespace-nowrap ${
              copied === 'Groq'
                ? 'bg-green-500 text-white'
                : 'bg-purple-500 text-white hover:bg-purple-600'
            }`}
          >
            {copied === 'Groq' ? '✅ Copied!' : '📋 Copy'}
          </button>
        </div>
        <div className="bg-white rounded-lg p-3 text-xs text-gray-600 max-h-32 overflow-y-auto border border-purple-200">
          <pre className="whitespace-pre-wrap break-words font-mono text-xs">{prompts.groq.slice(0, 400)}...</pre>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card bg-gradient-to-br from-gray-50 to-gray-100 text-center border-l-4 border-blue-500">
          <p className="text-xs font-semibold text-gray-600 uppercase">Title</p>
          <p className="text-sm font-bold text-gray-900 mt-1 truncate">{prompts.stats.title}</p>
        </div>
        <div className="card bg-gradient-to-br from-gray-50 to-gray-100 text-center border-l-4 border-green-500">
          <p className="text-xs font-semibold text-gray-600 uppercase">Category</p>
          <p className="text-sm font-bold text-gray-900 mt-1">{prompts.stats.category}</p>
        </div>
        <div className="card bg-gradient-to-br from-gray-50 to-gray-100 text-center border-l-4 border-purple-500">
          <p className="text-xs font-semibold text-gray-600 uppercase">Length</p>
          <p className="text-sm font-bold text-gray-900 mt-1">{(prompts.stats.length / 1000).toFixed(1)}k</p>
        </div>
      </div>
    </div>
  )
}
