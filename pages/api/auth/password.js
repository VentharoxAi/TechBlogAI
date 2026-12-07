import { requireAuth } from '../../../lib/auth'
import { getUserById, updateUserPassword, verifyUserPassword } from '../../../lib/users.mjs'

async function handler(req, res) {
  if (req.method !== 'PUT') return res.status(405).end()

  const { currentPassword, newPassword } = req.body

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Both passwords are required' })
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ success: false, message: 'New password must be at least 8 characters' })
  }

  try {
    const user = await getUserById(req.user.id, { includePassword: true })
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    const isMatch = await verifyUserPassword(user, currentPassword)
    if (!isMatch) return res.status(401).json({ success: false, message: 'Current password is incorrect' })

    await updateUserPassword(user._id, newPassword)

    return res.status(200).json({ success: true, message: 'Password updated successfully' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export default requireAuth(handler)
