import nextEnv from '@next/env'
import { getUserByEmail, updateUserPassword } from '../lib/users.mjs'

nextEnv.loadEnvConfig(process.cwd())

async function resetAdminPassword() {
  const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const adminPassword = String(process.env.ADMIN_PASSWORD || '')

  if (!adminEmail || !adminPassword) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in your environment before resetting the admin password.')
  }
  if (adminPassword.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters.')
  }

  const admin = await getUserByEmail(adminEmail)
  if (!admin) {
    throw new Error('No account exists for ADMIN_EMAIL. Run npm run create-admin first.')
  }
  if (admin.role !== 'admin') {
    throw new Error('The account configured by ADMIN_EMAIL is not an admin.')
  }

  const updated = await updateUserPassword(admin._id, adminPassword)
  if (!updated) {
    throw new Error('The admin password could not be updated.')
  }

  console.log('Admin password updated. Sign in at /admin/login.')
}

resetAdminPassword().catch((error) => {
  console.error('Could not reset admin password:', error.message)
  process.exitCode = 1
})
