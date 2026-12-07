import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import axios from 'axios'
import toast from 'react-hot-toast'
import slugify from 'slugify'
import { markdownToHtml } from '../lib/markdownToHtml'
import 'react-quill/dist/quill.snow.css'

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false })

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, 4, false] }],
    ['bold', 'italic', 'underline', 'strike', 'blockquote', 'code-block'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link', 'image'],
    [{ color: [] }, { background: [] }],
    ['clean'],
  ],
}

const CATEGORIES = ['AI', 'SQA', 'Technology', 'News', 'Tutorials', 'Reviews']

export default function PostEditor({ initialData = {}, onSave, saving, trendingTopic }) {
  const [form, setForm] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: 'AI',
    tags: '',
    featuredImage: '',
    featuredImageAlt: '',
    metaTitle: '',
    metaDescription: '',
    status: 'draft',
    isTrending: false,
    isFeatured: false,
    ...initialData,
    tags: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : initialData.tags || '',
  })
  const [uploading, setUploading] = useState(false)
  const [activeTab, setActiveTab] = useState('content')
  const [aiGenerating, setAiGenerating] = useState(false)
  const [showAiModal, setShowAiModal] = useState(false)
  const [showAiSuggestions, setShowAiSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState(null)
  const [suggestionsLoading, setSuggestionsLoading] = useState(false)
  const fileRef = useRef()

  // Auto-generate slug from title
  useEffect(() => {
    if (!initialData._id && form.title) {
      setForm((f) => ({ ...f, slug: slugify(form.title, { lower: true, strict: true }) }))
    }
  }, [form.title])

  // Auto-fill meta fields
  useEffect(() => {
    if (!form.metaTitle && form.title) {
      setForm((f) => ({ ...f, metaTitle: form.title.slice(0, 70) }))
    }
    if (!form.metaDescription && form.excerpt) {
      setForm((f) => ({ ...f, metaDescription: form.excerpt.slice(0, 160) }))
    }
  }, [form.title, form.excerpt])

  const handleChange = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  const generateArticleWithAI = async () => {
    if (!form.title.trim()) return toast.error('Title is required')
    
    setAiGenerating(true)
    try {
      const response = await axios.post('/api/ai/generateArticle', {
        topic: form.title,
        keywords: form.tags || form.category,
        category: form.category,
      }, {
        headers: {
          'Authorization': 'Bearer admin-key',
        }
      })

      if (response.data.success) {
        // Convert markdown to HTML
        const htmlContent = markdownToHtml(response.data.article)
        handleChange('content', htmlContent)
        
        // Auto-fill excerpt from first 500 chars
        const excerpt = response.data.article
          .replace(/[*#_\-`\[\]()]/g, '') // Remove markdown chars
          .replace(/\n\n+/g, ' ')
          .slice(0, 500)
        handleChange('excerpt', excerpt)
        
        toast.success(`✨ Article generated! (${response.data.tokensUsed || '~1000'} tokens)`)
        setShowAiModal(false)
      } else {
        toast.error(response.data.message || 'Failed to generate article')
      }
    } catch (err) {
      console.error('AI Generation Error:', err)
      toast.error(err.response?.data?.message || 'Error generating article. Make sure GROQ_API_KEY is set in .env')
    } finally {
      setAiGenerating(false)
    }
  }

  const handleImageUpload = async (file) => {
    if (!file) return
    setUploading(true)
    try {
      const reader = new FileReader()
      reader.onloadend = async () => {
        const res = await axios.post('/api/upload', { image: reader.result })
        handleChange('featuredImage', res.data.url)
        toast.success('Image uploaded!')
      }
      reader.readAsDataURL(file)
    } catch (err) {
      toast.error('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  // Get AI suggestions for trending topic
  const fetchAISuggestions = async () => {
    if (!trendingTopic) return
    
    setSuggestionsLoading(true)
    try {
      const response = await axios.post('/api/ai/generateSuggestions', {
        trendingTopic: trendingTopic,
        category: form.category,
      }, {
        headers: {
          'Authorization': 'Bearer admin-key',
        }
      })

      if (response.data.success) {
        setSuggestions(response.data.suggestions)
        setShowAiSuggestions(true)
      } else {
        toast.error(response.data.message || 'Failed to get suggestions')
      }
    } catch (err) {
      console.error('AI Suggestions Error:', err)
      toast.error('Error fetching suggestions')
    } finally {
      setSuggestionsLoading(false)
    }
  }

  // Apply suggestion to form
  const applySuggestion = (index) => {
    if (suggestions && suggestions.titles && suggestions.titles[index]) {
      handleChange('title', suggestions.titles[index])
      handleChange('tags', suggestions.keywords?.join(', ') || form.tags)
      setShowAiSuggestions(false)
      toast.success('Suggestion applied! You can now generate the article.')
    }
  }

  // Show suggestions on mount if trending topic
  useEffect(() => {
    if (trendingTopic && !suggestions) {
      fetchAISuggestions()
    }
  }, [trendingTopic])

  const handleSubmit = (status) => {
    if (!form.title.trim()) return toast.error('Title is required')
    if (!form.excerpt.trim()) return toast.error('Excerpt is required')
    if (!form.content.trim()) return toast.error('Content is required')

    const tags = form.tags
      ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : []

    onSave({ ...form, tags, status })
  }

  const TABS = ['content', 'seo', 'settings']

  return (
    <div className="space-y-5">
      {/* Tab navigation */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${activeTab === tab ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {tab === 'content' ? '📝 Content' : tab === 'seo' ? '🔍 SEO' : '⚙️ Settings'}
          </button>
        ))}
      </div>

      {/* Content Tab */}
      {activeTab === 'content' && (
        <div className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Post Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className="input-field text-lg font-medium"
              placeholder="Enter a compelling title..."
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">URL Slug</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400 flex-shrink-0">/blog/</span>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => handleChange('slug', slugify(e.target.value, { lower: true, strict: true }))}
                className="input-field font-mono text-sm"
              />
            </div>
          </div>

          {/* Category + Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Category *</label>
              <select value={form.category} onChange={(e) => handleChange('category', e.target.value)} className="input-field">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tags</label>
              <input
                type="text"
                value={form.tags}
                onChange={(e) => handleChange('tags', e.target.value)}
                className="input-field text-sm"
                placeholder="ai, chatgpt, tutorial (comma separated)"
              />
            </div>
          </div>

          {/* Excerpt */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Excerpt * <span className="text-gray-400 font-normal">(shown in listings)</span></label>
            <textarea
              value={form.excerpt}
              onChange={(e) => handleChange('excerpt', e.target.value)}
              rows={3}
              maxLength={500}
              className="input-field resize-none"
              placeholder="Brief summary of the article (max 500 chars)..."
            />
            <p className="text-xs text-gray-400 mt-1">{form.excerpt.length}/500</p>
          </div>

          {/* Featured Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Featured Image</label>
            <div className="flex gap-3 items-start">
              <div
                className={`w-48 h-32 rounded-xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-colors overflow-hidden flex-shrink-0 ${form.featuredImage ? 'border-sky-300' : 'border-gray-300 hover:border-sky-400'}`}
                onClick={() => fileRef.current?.click()}
              >
                {form.featuredImage ? (
                  <Image src={form.featuredImage} alt="Featured" width={192} height={128} className="object-cover w-full h-full" />
                ) : (
                  <div className="text-center text-gray-400">
                    {uploading ? <div className="text-sm">Uploading...</div> : <><div className="text-2xl">🖼️</div><div className="text-xs mt-1">Click to upload</div></>}
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-2">
                <input type="file" ref={fileRef} accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files[0])} />
                <input
                  type="text"
                  value={form.featuredImage}
                  onChange={(e) => handleChange('featuredImage', e.target.value)}
                  className="input-field text-sm"
                  placeholder="Or paste image URL..."
                />
                <input
                  type="text"
                  value={form.featuredImageAlt}
                  onChange={(e) => handleChange('featuredImageAlt', e.target.value)}
                  className="input-field text-sm"
                  placeholder="Alt text for accessibility + SEO"
                />
              </div>
            </div>
          </div>

          {/* Content Editor */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-700">Content *</label>
              <button
                type="button"
                onClick={() => setShowAiModal(true)}
                disabled={aiGenerating}
                className="text-xs px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 font-medium"
              >
                {aiGenerating ? '⏳ Generating...' : '✨ Generate with AI'}
              </button>
            </div>
            <div className="border border-gray-300 rounded-lg overflow-hidden">
              <ReactQuill
                value={form.content}
                onChange={(val) => handleChange('content', val)}
                modules={QUILL_MODULES}
                placeholder="Write your article content here..."
              />
            </div>
          </div>
        </div>
      )}

      {/* SEO Tab */}
      {activeTab === 'seo' && (
        <div className="space-y-5">
          <div className="card bg-blue-50 border-blue-100 text-sm text-blue-700">
            💡 Good SEO: Keep meta title under 70 chars, meta description under 160 chars.
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Meta Title</label>
            <input
              type="text"
              value={form.metaTitle}
              onChange={(e) => handleChange('metaTitle', e.target.value)}
              maxLength={70}
              className="input-field"
              placeholder="SEO title (defaults to post title)"
            />
            <p className="text-xs text-gray-400 mt-1">{form.metaTitle.length}/70</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Meta Description</label>
            <textarea
              value={form.metaDescription}
              onChange={(e) => handleChange('metaDescription', e.target.value)}
              maxLength={160}
              rows={3}
              className="input-field resize-none"
              placeholder="Description for search engines (defaults to excerpt)"
            />
            <p className="text-xs text-gray-400 mt-1">{form.metaDescription.length}/160</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">OG Image URL</label>
            <input
              type="text"
              value={form.ogImage}
              onChange={(e) => handleChange('ogImage', e.target.value)}
              className="input-field"
              placeholder="Social share image (defaults to featured image)"
            />
          </div>

          {/* Preview */}
          <div className="card bg-gray-50">
            <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Search Preview</p>
            <div className="text-sky-700 text-lg font-medium">{form.metaTitle || form.title || 'Post Title'}</div>
            <div className="text-green-700 text-xs mt-0.5">{process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com'}/blog/{form.slug}</div>
            <div className="text-gray-600 text-sm mt-1">{form.metaDescription || form.excerpt || 'Post description...'}</div>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            {[
              { field: 'isTrending', label: '🔥 Mark as Trending', desc: 'Show in trending section on homepage' },
              { field: 'isFeatured', label: '⭐ Mark as Featured', desc: 'Show in featured section on homepage' },
            ].map(({ field, label, desc }) => (
              <div key={field} className="card flex items-start gap-3">
                <input
                  type="checkbox"
                  id={field}
                  checked={form[field]}
                  onChange={(e) => handleChange(field, e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500"
                />
                <label htmlFor={field} className="cursor-pointer">
                  <p className="text-sm font-medium text-gray-800">{label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Save actions */}
      <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
        <button
          onClick={() => handleSubmit('draft')}
          disabled={saving}
          className="btn-secondary"
        >
          💾 Save Draft
        </button>
        <button
          onClick={() => handleSubmit('published')}
          disabled={saving}
          className="btn-primary"
        >
          {saving ? 'Publishing...' : '🚀 Publish'}
        </button>
        <span className="text-sm text-gray-400">{form.status === 'published' ? '✅ Published' : '📋 Draft'}</span>
      </div>

      {/* AI Generation Modal */}
      {showAiModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="text-center">
              <div className="text-4xl mb-2">✨</div>
              <h3 className="text-xl font-bold text-gray-900">Generate Article with AI</h3>
              <p className="text-sm text-gray-500 mt-1">Powered by Groq - Lightning-fast AI</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
              <strong>Title:</strong> {form.title}
              <br />
              <strong>Category:</strong> {form.category}
              <br />
              <strong>Keywords:</strong> {form.tags || 'None specified'}
            </div>

            <p className="text-sm text-gray-600">
              This will generate a complete, SEO-optimized article based on your title and keywords. You can edit the generated content before publishing.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
              ⚡ <strong>Tip:</strong> Make sure your GROQ_API_KEY is set in .env for this to work!
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowAiModal(false)}
                disabled={aiGenerating}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={generateArticleWithAI}
                disabled={aiGenerating}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {aiGenerating ? 'Generating...' : 'Generate Article'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Suggestions Modal (for trending topics) */}
      {showAiSuggestions && suggestions && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="text-center">
              <div className="text-4xl mb-2">💡</div>
              <h3 className="text-xl font-bold text-gray-900">AI Suggestions for {trendingTopic}</h3>
              <p className="text-sm text-gray-500 mt-1">Pick a title and we'll generate the article</p>
            </div>

            {/* Suggested Titles */}
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-700">Suggested Titles:</h4>
              {suggestions.titles?.map((title, idx) => (
                <button
                  key={idx}
                  onClick={() => applySuggestion(idx)}
                  className="w-full p-3 text-left border border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors"
                >
                  <p className="font-medium text-gray-900">{title}</p>
                </button>
              ))}
            </div>

            {/* Keywords */}
            {suggestions.keywords && (
              <div className="card bg-blue-50">
                <p className="text-sm font-semibold text-gray-700 mb-2">Keywords to target:</p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.keywords.map((kw, idx) => (
                    <span key={idx} className="px-2 py-1 bg-blue-200 text-blue-800 text-xs rounded-full">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Angle & Audience */}
            {suggestions.angle && (
              <div className="space-y-2 text-sm">
                <div>
                  <p className="font-semibold text-gray-700">Content Angle:</p>
                  <p className="text-gray-600">{suggestions.angle}</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-700">Target Audience:</p>
                  <p className="text-gray-600">{suggestions.audience}</p>
                </div>
              </div>
            )}

            {/* Outline */}
            {suggestions.outline && (
              <div className="space-y-1">
                <p className="font-semibold text-gray-700 text-sm">Content Outline:</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  {suggestions.outline.map((section, idx) => (
                    <li key={idx} className="ml-3">• {section}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex gap-2 pt-4 border-t">
              <button
                onClick={() => setShowAiSuggestions(false)}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
