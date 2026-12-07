import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import AdminLayout from '../../../components/AdminLayout'
import { useAuth } from '../../../context/AuthContext'
import { markdownToHtml } from '../../../lib/markdownToHtml'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function GenerateArticle() {
  const { user, loading } = useAuth()
  const router = useRouter()
  
  const [step, setStep] = useState(1) // 1: Input, 2: Generate, 3: Compare
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('AI')
  const [keywords, setKeywords] = useState('')
  
  const [aiContent, setAiContent] = useState('')
  const [manualContent, setManualContent] = useState('')
  const [aiGenerating, setAiGenerating] = useState(false)
  const [aiProgress, setAiProgress] = useState('')
  
  const [useAiContent, setUseAiContent] = useState(true)
  const [saving, setSaving] = useState(false)

  const CATEGORIES = ['AI', 'SQA', 'Technology', 'News', 'Tutorials', 'Reviews']

  useEffect(() => {
    if (!loading && !user) router.push('/admin/login')
  }, [user, loading, router])

  // Load from query parameters
  useEffect(() => {
    if (router.query.title) {
      setTitle(router.query.title)
    }
    if (router.query.category) {
      setCategory(router.query.category)
    }
    if (router.query.keywords) {
      setKeywords(router.query.keywords)
    }
  }, [router.query])

  const generateAIContent = async () => {
    if (!title.trim()) return toast.error('Title is required')
    
    setAiGenerating(true)
    setAiProgress('Starting generation...')
    
    try {
      const response = await axios.post('/api/ai/generateArticle', {
        topic: title,
        keywords: keywords || category,
        category: category,
      }, {
        headers: {
          'Authorization': `Bearer ${user?._id || 'user'}`,
        }
      })

      if (response.data.success) {
        // Convert markdown to HTML
        const htmlContent = markdownToHtml(response.data.article)
        setAiContent(htmlContent)
        setStep(2)
        toast.success(`✨ Article generated! (${response.data.tokensUsed || '~1000'} tokens used)`)
      } else {
        toast.error(response.data.message || 'Failed to generate article')
      }
    } catch (err) {
      console.error('Generation Error:', err)
      toast.error(err.response?.data?.message || 'Error generating article')
    } finally {
      setAiGenerating(false)
      setAiProgress('')
    }
  }

  const handleSavePost = async () => {
    if (!title.trim()) return toast.error('Title is required')
    if (!aiContent.trim() && !manualContent.trim()) {
      return toast.error('Content is required (AI or Manual)')
    }

    setSaving(true)
    try {
      const finalContent = useAiContent ? aiContent : manualContent
      const rawExcerpt = finalContent
        .replace(/<[^>]*>/g, '') // Remove HTML tags
        .replace(/[*#_\-`\[\]()]/g, '') // Remove markdown
        .replace(/\n\n+/g, ' ')
        .trim()
      
      const excerpt = rawExcerpt.slice(0, 500)
      const metaDescription = rawExcerpt.slice(0, 160) // Truncate to SEO limit
      const slug = title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')

      const res = await axios.post('/api/posts', {
        title,
        slug,
        category,
        tags: keywords ? keywords.split(',').map(t => t.trim()) : [],
        content: finalContent,
        excerpt,
        metaDescription,
        status: 'draft',
        isTrending: false,
        isFeatured: false,
      })

      if (res.data.success) {
        toast.success('✅ Article saved as draft!')
        // Redirect to edit page
        const editSlug = res.data.data?.slug || slug
        router.push(`/admin/posts/edit/${editSlug}`)
      } else {
        toast.error(res.data.message || 'Failed to save post')
      }
    } catch (err) {
      console.error('Save error:', err)
      toast.error(err.response?.data?.message || 'Failed to save post')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !user) return null

  return (
    <AdminLayout title="AI Article Generator">
      <div className="max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center gap-3 sm:gap-4">
          {[
            { num: 1, label: 'Details' },
            { num: 2, label: 'Review content' },
            { num: 3, label: 'Save draft' },
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-2">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                  step >= s.num
                    ? 'bg-teal-800 text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {step > s.num ? '✓' : s.num}
              </div>
              <span className={`text-sm ${step >= s.num ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>
                {s.label}
              </span>
              {s.num < 3 && (
                <div className={`hidden h-px w-8 rounded sm:block ${step > s.num ? 'bg-teal-700' : 'bg-slate-200'}`} />
              )}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-6 max-w-2xl">
            <section className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-800">AI</span>
                <div>
                  <p className="font-semibold text-slate-900">AI-assisted first drafts</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Enter your article details and let AI generate professional content. You can manually edit after or write your own.
                  </p>
                </div>
            </section>

            <div>
              <label htmlFor="article-title" className="mb-2 block text-sm font-semibold text-slate-700">Article title *</label>
              <input
                id="article-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., How to Use ChatGPT for Content Creation"
                className="input-field text-lg"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="article-category" className="mb-2 block text-sm font-semibold text-slate-700">Category *</label>
                <select id="article-category" value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="article-keywords" className="mb-2 block text-sm font-semibold text-slate-700">Keywords</label>
                <input
                  id="article-keywords"
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="e.g., AI, ChatGPT, writing"
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Link href="/admin/posts/new" className="btn-secondary flex-1 text-center">
                Back to editor
              </Link>
              <button onClick={generateAIContent} disabled={aiGenerating} className="btn-primary flex-1">
                {aiGenerating ? 'Generating...' : 'Generate with AI'}
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* AI Content */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="font-semibold text-slate-900">AI-generated draft</h3>
                  <span className="badge">Generated</span>
                </div>
                <div className="max-h-[600px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-4">
                  <div className="prose prose-sm max-w-none">
                    {aiContent ? (
                      <div dangerouslySetInnerHTML={{ __html: aiContent }} />
                    ) : (
                      <p className="italic text-slate-400">AI content will appear here...</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Manual Content */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="font-semibold text-slate-900">Your version</h3>
                  <span className="badge">Manual</span>
                </div>
                <textarea
                  value={manualContent}
                  onChange={(e) => setManualContent(e.target.value)}
                  placeholder="Write your own content here or use AI-generated content above..."
                  className="input-field max-h-[600px] resize-y font-mono text-sm"
                  rows={25}
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                <label className="flex flex-1 cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    checked={useAiContent}
                    onChange={() => setUseAiContent(true)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium text-slate-800">Use AI-generated content</span>
                </label>
                <label className="flex flex-1 cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    checked={!useAiContent}
                    onChange={() => setUseAiContent(false)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium text-slate-800">Use your manual content</span>
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <button onClick={() => setStep(1)} className="btn-secondary flex-1">
                Edit details
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!aiContent && !manualContent}
                className="btn-primary flex-1"
              >
                Continue to review
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 max-w-3xl">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full bg-teal-600" />
                <div>
                  <p className="font-semibold text-slate-900">Ready to save</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    This will be saved as a draft. You can edit all details (meta, featured image, etc.) on the next page.
                  </p>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="mb-4 font-semibold text-slate-900">Article details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Title:</span>
                  <span className="max-w-[65%] truncate text-right font-medium text-slate-900">{title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Category:</span>
                  <span className="font-medium text-slate-900">{category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Content source:</span>
                  <span className="font-medium text-slate-900">{useAiContent ? 'AI-generated' : 'Manual'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Content length:</span>
                  <span className="font-medium text-slate-900">
                    {(useAiContent ? aiContent : manualContent).length} characters
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm leading-6 text-slate-600">
                <strong className="text-slate-800">Next step:</strong> After saving, you can edit the meta description, add a featured image, and configure SEO settings.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button onClick={() => setStep(2)} className="btn-secondary flex-1">
                Back to content
              </button>
              <button onClick={handleSavePost} disabled={saving} className="btn-primary flex-1">
                {saving ? 'Saving...' : 'Save as draft'}
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
