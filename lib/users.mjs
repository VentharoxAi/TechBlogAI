import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { execute } from './db.mjs'

function mapUser(row, includePassword = false) {
  if (!row) return null
  const user = {
    _id: String(row._id),
    name: row.name,
    email: row.email,
    role: row.role,
    avatar: row.avatar,
    bio: row.bio,
    isActive: Boolean(row.isActive),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
  if (includePassword) user.password = row.password
  return user
}

async function findUser(sql, args, includePassword = false) {
  const result = await execute(sql, args)
  return mapUser(result.rows[0], includePassword)
}

export function getUserByEmail(email, { includePassword = false } = {}) {
  return findUser(
    'SELECT * FROM users WHERE email = ? LIMIT 1',
    [String(email).toLowerCase()],
    includePassword
  )
}

export function getUserById(id, { includePassword = false } = {}) {
  return findUser('SELECT * FROM users WHERE _id = ? LIMIT 1', [id], includePassword)
}

export function getFirstAdmin() {
  return findUser("SELECT * FROM users WHERE role = 'admin' LIMIT 1")
}

export async function createUser(data) {
  const email = String(data.email || '').trim().toLowerCase()
  const name = String(data.name || '').trim()
  const password = String(data.password || '')
  if (!name || !email || password.length < 8) {
    throw new Error('Name, email, and a password of at least 8 characters are required')
  }

  const now = new Date().toISOString()
  const user = {
    _id: data._id || randomUUID(),
    name,
    email,
    password: await bcrypt.hash(password, 12),
    role: data.role || 'author',
    avatar: data.avatar || '',
    bio: data.bio || null,
    isActive: data.isActive === false ? 0 : 1,
    createdAt: data.createdAt || now,
    updatedAt: data.updatedAt || now,
  }

  await execute(
    `INSERT INTO users (_id, name, email, password, role, avatar, bio, isActive, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user._id,
      user.name,
      user.email,
      user.password,
      user.role,
      user.avatar,
      user.bio,
      user.isActive,
      user.createdAt,
      user.updatedAt,
    ]
  )
  return mapUser(user)
}

export async function verifyUserPassword(user, candidatePassword) {
  if (!user?.password) return false
  return bcrypt.compare(candidatePassword, user.password)
}

export async function updateUserPassword(id, newPassword) {
  const password = await bcrypt.hash(newPassword, 12)
  const result = await execute(
    'UPDATE users SET password = ?, updatedAt = ? WHERE _id = ?',
    [password, new Date().toISOString(), id]
  )
  return result.rowsAffected > 0
}
