import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (err) {
    return null
  }
}

export function getTokenFromRequest(req) {
  const authHeader = req.headers.authorization
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }
  // Also check cookie
  const cookies = req.headers.cookie || ''
  const match = cookies.match(/admin_token=([^;]+)/)
  return match ? match[1] : null
}

export function requireAuth(handler) {
  return async (req, res) => {
    const token = getTokenFromRequest(req)
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' })
    }
    const decoded = verifyToken(token)
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' })
    }
    req.user = decoded
    return handler(req, res)
  }
}

export function requireAdmin(handler) {
  return requireAuth(async (req, res) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' })
    }
    return handler(req, res)
  })
}
