import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Image from 'next/image'
import { ClipboardCopy, ImagePlus, Trash2, UploadCloud } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { useAuth } from '../../context/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function MediaLibrary() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [copied, setCopied] = useState(null)

  useEffect(() => {
    if (!loading && !user) router.push('/admin/login')
  }, [user, loading, router])

  // Load images from localStorage (in production, fetch from Cloudinary API)
  useEffect(() => {
    const saved = localStorage.getItem('media_library')
    if (saved) setImages(JSON.parse(saved))
  }, [])

  const saveImages = (imgs) => {
    setImages(imgs)
    localStorage.setItem('media_library', JSON.stringify(imgs))
  }

  const handleUpload = async (files) => {
    if (!files?.length) return
    setUploading(true)
    const newImages = []

    for (const file of Array.from(files)) {
      try {
        const reader = new FileReader()
        await new Promise((resolve) => {
          reader.onloadend = async () => {
            try {
              const res = await axios.post('/api/upload', { image: reader.result, folder: 'techblog/media' })
              newImages.push({
                url: res.data.url,
                publicId: res.data.publicId,
                width: res.data.width,
                height: res.data.height,
                name: file.name,
                uploadedAt: new Date().toISOString(),
              })
            } catch (err) {
              toast.error(`Failed to upload ${file.name}`)
            }
            resolve()
          }
          reader.readAsDataURL(file)
        })
      } catch (err) {
        toast.error('Upload error')
      }
    }

    if (newImages.length) {
      const updated = [...newImages, ...images]
      saveImages(updated)
      toast.success(`${newImages.length} image(s) uploaded!`)
    }
    setUploading(false)
  }

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url)
    setCopied(url)
    toast.success('URL copied!')
    setTimeout(() => setCopied(null), 2000)
  }

  const removeImage = (url) => {
    if (!confirm('Remove this image from library? (File will remain on Cloudinary)')) return
    saveImages(images.filter((img) => img.url !== url))
  }

  if (loading || !user) return null

  return (
    <AdminLayout title="Media Library">
      <div className="space-y-5">
        <div>
          <p className="text-sm text-slate-600">Upload and reuse images across your articles.</p>
        </div>
        <label
          htmlFor="media-upload"
          className={`block rounded-xl border-2 border-dashed p-8 text-center transition-colors sm:p-12 ${uploading ? 'border-teal-300 bg-teal-50' : 'cursor-pointer border-slate-300 bg-white hover:border-teal-500 hover:bg-teal-50/40'}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleUpload(e.dataTransfer.files) }}
        >
          <input
            id="media-upload"
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            disabled={uploading}
            onChange={(e) => handleUpload(e.target.files)}
          />
          {uploading ? (
            <UploadCloud size={29} className="mx-auto animate-pulse text-teal-700" />
          ) : (
            <ImagePlus size={29} className="mx-auto text-slate-500" />
          )}
          <p className="mt-3 font-semibold text-slate-800">
            {uploading ? 'Uploading images...' : 'Drop images here or browse files'}
          </p>
          <p className="mt-1 text-sm text-slate-500">JPG, PNG, WebP, or GIF · Up to 10 MB per image</p>
        </label>

        {images.length > 0 && (
          <p className="text-sm font-medium text-slate-600">{images.length} image{images.length !== 1 ? 's' : ''} in your library</p>
        )}

        {images.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
            <ImagePlus size={28} className="mx-auto text-slate-400" />
            <p className="mt-3 text-sm font-medium text-slate-800">Your media library is empty</p>
            <p className="mt-1 text-sm text-slate-500">Upload an image to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {images.map((img) => (
              <div key={img.url} className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <Image
                  src={img.url}
                  alt={img.name || 'Uploaded image'}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/75 p-3 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                  <p className="w-full truncate text-center text-xs font-medium text-white">{img.name}</p>
                  <button
                    type="button"
                    onClick={() => copyUrl(img.url)}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${copied === img.url ? 'bg-teal-600 text-white' : 'bg-white text-slate-800 hover:bg-slate-100'}`}
                  >
                    <ClipboardCopy size={14} /> {copied === img.url ? 'Copied' : 'Copy URL'}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(img.url)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-red-600 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
