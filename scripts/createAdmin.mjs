import nextEnv from '@next/env'
import { createUser, getUserByEmail } from '../lib/users.mjs'

nextEnv.loadEnvConfig(process.cwd())

async function createAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_PASSWORD
  if (!adminEmail || !adminPassword) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before creating the admin user.')
  }

  const existingAdmin = await getUserByEmail(adminEmail)
  if (existingAdmin) {
    console.log(`Admin already exists: ${existingAdmin.email}`)
    return
  }

  const admin = await createUser({
    name: 'Admin',
    email: adminEmail,
    password: adminPassword,
    role: 'admin',
  })

  console.log(`Admin user created: ${admin.email}`)
}

createAdmin().catch((error) => {
  console.error('Could not create admin:', error.message)
  process.exitCode = 1
})
