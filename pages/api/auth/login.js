import { signToken } from '../../../lib/auth'
import { getUserByEmail, verifyUserPassword } from '../../../lib/users.mjs'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' })
    }

    const user = await getUserByEmail(email.toLowerCase(), { includePassword: true })

    if (!user || !user.isActive || !(await verifyUserPassword(user, password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' })
    }

    const token = signToken({
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
    })

    // Set HTTP-only cookie
    res.setHeader('Set-Cookie', `admin_token=${token}; HttpOnly; Path=/; Max-Age=604800; SameSite=Strict${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`)

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    })
  } catch (error) {
    console.error('Login error:', error)
    return res.status(500).json({ success: false, message: 'Server error' })
  }
}
