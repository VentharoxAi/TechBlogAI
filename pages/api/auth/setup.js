import { createUser, getFirstAdmin } from '../../../lib/users.mjs'

// This endpoint creates the first admin - disable after initial setup
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  // Security: only allow in development or with a setup secret
  const setupSecret = req.headers['x-setup-secret']
  if (process.env.NODE_ENV === 'production' && setupSecret !== process.env.SETUP_SECRET) {
    return res.status(403).json({ message: 'Forbidden' })
  }

  try {
    const existingAdmin = await getFirstAdmin()
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin already exists. Use the admin panel to manage users.' })
    }

    const admin = await createUser({
      name: req.body.name || 'Admin',
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      role: 'admin',
    })

    return res.status(201).json({
      success: true,
      message: 'Admin created successfully',
      email: admin.email,
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}
