import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import jwt from 'jsonwebtoken'

const IS_DEV = process.env.NODE_ENV === 'development'

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not set')
}
const JWT_SECRET = process.env.JWT_SECRET

export interface AuthUser {
  id: string
  phone: string
  name: string
  role: 'user' | 'admin' | 'superadmin'
  zone?: string
  is_active: boolean
}

export interface ApiRequest extends NextRequest {
  user?: AuthUser
}

// JWT utilities
export function generateToken(payload: any, expiresIn: string = '7d'): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn })
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch {
    return null
  }
}

// Authentication middleware
export async function withAuth(
  request: ApiRequest,
  requiredRoles?: ('user' | 'admin' | 'superadmin')[]
): Promise<{ success: boolean; error?: string; user?: AuthUser }> {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return { success: false, error: 'No token provided' }
    }

    const payload = verifyToken(token)
    if (!payload) {
      return { success: false, error: 'Invalid token' }
    }

    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id, phone, name, role, zone, is_active')
      .eq('id', payload.userId)
      .single()

    if (!user || !user.is_active) {
      return { success: false, error: 'User not found or inactive' }
    }

    if (requiredRoles && !requiredRoles.includes(user.role)) {
      return { success: false, error: 'Insufficient permissions' }
    }

    request.user = user
    return { success: true, user }
  } catch (error) {
    if (IS_DEV) console.error('Auth middleware error:', error)
    return { success: false, error: 'Authentication failed' }
  }
}

// Rate limiting
const rateLimitMap = new Map<string, { count: number; lastReset: number }>()

export function withRateLimit(
  identifier: string,
  maxRequests: number = 5,
  windowMs: number = 300000
): boolean {
  const now = Date.now()
  const record = rateLimitMap.get(identifier)

  if (!record) {
    rateLimitMap.set(identifier, { count: 1, lastReset: now })
    return true
  }

  if (now - record.lastReset > windowMs) {
    record.count = 1
    record.lastReset = now
    return true
  }

  if (record.count >= maxRequests) {
    return false
  }

  record.count++
  return true
}

// Validation utilities
export const validators = {
  phone: (phone: string): boolean => /^\+[1-9]\d{9,14}$/.test(phone),
  password: (password: string): boolean => password.length >= 6,
  required: (value: any): boolean => value !== undefined && value !== null && value !== '',
  uuid: (id: string): boolean => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
}

// Response helpers
export function errorResponse(message: string, status: number = 400) {
  return NextResponse.json({ success: false, error: message }, { status })
}

export function successResponse(data?: any, message?: string) {
  const response: any = { success: true }
  if (data !== undefined) response.data = data
  if (message) response.message = message
  return NextResponse.json(response)
}

// Request validation
export function validateRequest(schema: Record<string, any>) {
  return (data: any): { valid: boolean; errors: string[] } => {
    const errors: string[] = []

    for (const [field, rules] of Object.entries(schema)) {
      const value = data[field]

      if (rules.required && !validators.required(value)) {
        errors.push(`${field} is required`)
        continue
      }

      if (value && rules.type === 'phone' && !validators.phone(value)) {
        errors.push(`${field} must be valid phone number`)
      }

      if (value && rules.type === 'password' && !validators.password(value)) {
        errors.push(`${field} must be at least 6 characters`)
      }

      if (value && rules.enum && !rules.enum.includes(value)) {
        errors.push(`${field} must be one of: ${rules.enum.join(', ')}`)
      }
    }

    return { valid: errors.length === 0, errors }
  }
}

// Logging
export function logRequest(request: NextRequest, action: string) {
  if (IS_DEV) {
    console.log(`[${new Date().toISOString()}] ${request.method} ${request.url} - ${action}`)
  }
}