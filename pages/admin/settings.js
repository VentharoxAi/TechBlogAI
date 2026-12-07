import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { CircleHelp, KeyRound, ShieldCheck, UserRound } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { useAuth } from '../../context/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function AdminSettings() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [passwordForm, setPasswordForm] = useState({ current: '', newPass: '', confirm: '' })
  const [changingPass, setChangingPass] = useState(false)

  useEffect(() => {
    if (!loading && !user) router.push('/admin/login')
  }, [user, loading, router])

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwordForm.newPass !== passwordForm.confirm) {
      return toast.error('New passwords do not match')
    }
    if (passwordForm.newPass.length < 8) {
      return toast.error('Password must be at least 8 characters')
    }
    setChangingPass(true)
    try {
      await axios.put('/api/auth/password', {
        currentPassword: passwordForm.current,
        newPassword: passwordForm.newPass,
      })
      toast.success('Password updated successfully')
      setPasswordForm({ current: '', newPass: '', confirm: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password')
    } finally {
      setChangingPass(false)
    }
  }

  if (loading || !user) return null

  const ENV_VARS = [
    { key: 'TURSO_DATABASE_URL', desc: 'Turso database URL', sensitive: false },
    { key: 'TURSO_AUTH_TOKEN', desc: 'Turso authentication token', sensitive: true },
    { key: 'NEXTAUTH_SECRET', desc: 'NextAuth secret (min 32 chars)', sensitive: true },
    { key: 'CLOUDINARY_API_KEY', desc: 'Cloudinary API key for image uploads', sensitive: true },
    { key: 'NEXT_PUBLIC_ADSENSE_CLIENT', desc: 'Google AdSense publisher ID (ca-pub-...)', sensitive: false },
    { key: 'RAPIDAPI_KEY', desc: 'RapidAPI key for Google Trends', sensitive: true },
    { key: 'NEXT_PUBLIC_SITE_URL', desc: 'Your live site URL (https://yourdomain.com)', sensitive: false },
  ]

  return (
    <AdminLayout title="Settings">
      <div className="max-w-3xl space-y-5">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700"><UserRound size={19} /></span>
            <div>
              <h2 className="font-semibold text-slate-900">Your profile</h2>
              <p className="text-sm text-slate-500">Account details for this workspace.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-50 text-xl font-bold text-teal-800">
              {user?.name?.charAt(0)}
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900">{user?.name}</p>
              <p className="text-sm text-slate-500">{user?.email}</p>
              <span className="mt-1 inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {user?.role}
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-800"><KeyRound size={19} /></span>
            <div>
              <h2 className="font-semibold text-slate-900">Change password</h2>
              <p className="text-sm text-slate-500">Choose a strong password with at least 8 characters.</p>
            </div>
          </div>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label htmlFor="current-password" className="mb-1.5 block text-sm font-medium text-slate-700">Current password</label>
              <input
                id="current-password"
                type="password"
                value={passwordForm.current}
                onChange={(e) => setPasswordForm((f) => ({ ...f, current: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label htmlFor="new-password" className="mb-1.5 block text-sm font-medium text-slate-700">New password</label>
              <input
                id="new-password"
                type="password"
                value={passwordForm.newPass}
                onChange={(e) => setPasswordForm((f) => ({ ...f, newPass: e.target.value }))}
                className="input-field"
                minLength={8}
                required
              />
            </div>
            <div>
              <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-medium text-slate-700">Confirm new password</label>
              <input
                id="confirm-password"
                type="password"
                value={passwordForm.confirm}
                onChange={(e) => setPasswordForm((f) => ({ ...f, confirm: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <button type="submit" disabled={changingPass} className="btn-primary">
              <ShieldCheck size={16} /> {changingPass ? 'Updating...' : 'Update password'}
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700"><CircleHelp size={19} /></span>
            <div>
              <h2 className="font-semibold text-slate-900">Configuration reference</h2>
              <p className="text-sm text-slate-500">Review these values in your deployment environment.</p>
            </div>
          </div>
          <p className="mb-4 text-sm text-slate-600">
            Configure these environment variables in your <code className="rounded bg-slate-100 px-1.5 py-0.5">.env.local</code> file:
          </p>
          <div className="space-y-3">
            {ENV_VARS.map(({ key, desc, sensitive }) => (
              <div key={key} className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                <div className="min-w-0">
                  <code className="break-all font-mono text-sm font-semibold text-slate-800">{key}</code>
                  {sensitive && <span className="ml-2 text-xs text-slate-500">(secret)</span>}
                  <p className="mt-0.5 text-xs text-slate-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-3 font-semibold text-slate-900">AdSense setup guide</h2>
          <ol className="list-inside list-decimal space-y-2 text-sm leading-6 text-slate-600">
            <li>Go to <strong>google.com/adsense</strong> and create an account</li>
            <li>Add your site URL and wait for approval (usually 1-4 weeks)</li>
            <li>Once approved, copy your Publisher ID (ca-pub-XXXXXXXX)</li>
            <li>Add it to your <code className="rounded bg-slate-100 px-1">.env.local</code> as <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_ADSENSE_CLIENT</code></li>
            <li>Replace the slot IDs in <code className="rounded bg-slate-100 px-1">components/AdSlot.js</code> with your actual ad unit IDs</li>
            <li>Deploy and ads will appear automatically</li>
          </ol>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-3 font-semibold text-slate-900">SEO checklist</h2>
          <ul className="space-y-2 text-sm leading-6 text-slate-600">
            <li>Sitemap auto-generated at <code className="rounded bg-slate-100 px-1">/api/sitemap.xml</code></li>
            <li>Schema.org JSON-LD on article pages</li>
            <li>Open Graph and Twitter Card meta tags</li>
            <li>Incremental Static Regeneration enabled</li>
            <li>Canonical URLs on pages</li>
            <li>Submit the sitemap to Google Search Console manually</li>
            <li>Configure Google Analytics if required</li>
          </ul>
        </section>
      </div>
    </AdminLayout>
  )
}
