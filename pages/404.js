import Link from 'next/link'
import PublicLayout from '../components/PublicLayout'
import SEO from '../components/SEO'

export default function Custom404() {
  return (
    <PublicLayout>
      <SEO title="404 – Page Not Found" noindex />
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-8xl font-bold text-gray-100" style={{ fontFamily: 'Playfair Display, serif' }}>
            404
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mt-4 mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
            Page Not Found
          </h1>
          <p className="text-gray-500 mb-8">The page you're looking for doesn't exist or has been moved.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/" className="btn-primary">← Back to Home</Link>
            <Link href="/blog" className="btn-secondary">Browse Articles</Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
