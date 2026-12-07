import { useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Code2, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import SEO from '../../components/SEO'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, password)
      toast.success('Welcome back!')
      router.push('/admin')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <SEO title="Admin Login" noindex />
      <div className="grid min-h-screen bg-white lg:grid-cols-2">
        <aside className="hidden flex-col justify-between bg-slate-950 p-10 text-white lg:flex xl:p-14">
          <Link href="/" className="inline-flex items-center gap-3 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500">
              <Code2 size={21} />
            </span>
            <span className="font-semibold tracking-tight">TechBlog <span className="text-slate-400">Studio</span></span>
          </Link>
          <div className="max-w-lg">
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-teal-300">Editorial workspace</p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-white xl:text-5xl">
              Make your next great idea a story.
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-slate-400">
              Create, refine, and publish thoughtful work for the people building what&apos;s next.
            </p>
          </div>
          <p className="text-xs text-slate-500">A secure workspace for your publication.</p>
        </aside>

        <main className="flex items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full max-w-md">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 lg:hidden">
              <ArrowLeft size={16} /> Back to website
            </Link>
            <div className="mb-8 mt-10 lg:mt-0">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-800">
                <ShieldCheck size={23} />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[.16em] text-teal-800">Welcome back</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Sign in to your account</h2>
              <p className="mt-2 text-sm text-slate-600">Manage articles and keep your publication moving.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-slate-700">Email address</label>
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full justify-center py-3"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  <>Sign in <ArrowRight size={17} /></>
                )}
              </button>
            </form>

            <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={14} /> Protected editorial workspace
            </p>
          </div>
        </main>
      </div>
    </>
  )
}
