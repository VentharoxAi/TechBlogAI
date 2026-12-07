import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import AdminLayout from '../../../../components/AdminLayout'
import PostEditor from '../../../../components/PostEditor'
import ArticleExportTools from '../../../../components/ArticleExportTools'
import { useAuth } from '../../../../context/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function EditPost() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const { slug } = router.query
  const [post, setPost] = useState(null)
  const [fetching, setFetching] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!loading && !user) router.push('/admin/login')
  }, [user, loading, router])

  useEffect(() => {
    if (!slug || !user) return
    axios
      .get(`/api/posts/${slug}`)
      .then((res) => {
        if (res.data.success) {
          setPost(res.data.data)
        } else {
          toast.error('Post not found')
        }
      })
      .catch((err) => {
        console.error('Fetch error:', err)
        toast.error('Post not found or error loading')
      })
      .finally(() => setFetching(false))
  }, [slug, user])

  const handleSave = async (data) => {
    setSaving(true)
    try {
      const res = await axios.put(`/api/posts/${slug}`, data)
      const newSlug = res.data.data.slug
      toast.success('Post updated!')
      // If slug changed, redirect to new URL
      if (newSlug !== slug) router.replace(`/admin/posts/edit/${newSlug}`)
      else setPost(res.data.data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !user) return null

  return (
    <AdminLayout title={post ? `Edit: ${post.title}` : 'Edit Post'}>
      <div className="max-w-4xl">
        {/* Breadcrumb + preview */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/admin/posts" className="hover:text-sky-600">Posts</Link>
            <span>/</span>
            <span className="text-gray-800 truncate max-w-xs">{post?.title || 'Edit'}</span>
          </div>
          {post && post.status === 'published' && (
            <Link href={`/blog/${slug}`} target="_blank" className="text-sm text-sky-600 hover:underline">
              View Live ↗
            </Link>
          )}
        </div>

        {fetching ? (
          <div className="card text-center py-12 text-gray-400">Loading post...</div>
        ) : post ? (
          <div className="space-y-6">
            {/* Export Tools */}
            <ArticleExportTools article={post} />
            
            {/* Editor */}
            <PostEditor initialData={post} onSave={handleSave} saving={saving} />
          </div>
        ) : (
          <div className="card text-center py-12">
            <p className="text-gray-500">Post not found.</p>
            <Link href="/admin/posts" className="text-sky-600 hover:underline text-sm mt-2 inline-block">
              Back to posts
            </Link>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
