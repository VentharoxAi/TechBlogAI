import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import AdminLayout from '../../../components/AdminLayout'
import PostEditor from '../../../components/PostEditor'
import { useAuth } from '../../../context/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function NewPost() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!loading && !user) router.push('/admin/login')
  }, [user, loading, router])

  const handleSave = async (data) => {
    setSaving(true)
    try {
      const res = await axios.post('/api/posts', data)
      toast.success(`Post ${data.status === 'published' ? 'published' : 'saved as draft'}!`)
      router.push(`/admin/posts/edit/${res.data.data.slug}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save post')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !user) return null

  // Get trending topic from query if passed from trends page
  const trendingTopic = router.query.trendingTopic

  return (
    <AdminLayout title="New Post">
      <div className="max-w-4xl">
        <PostEditor onSave={handleSave} saving={saving} trendingTopic={trendingTopic} />
      </div>
    </AdminLayout>
  )
}
