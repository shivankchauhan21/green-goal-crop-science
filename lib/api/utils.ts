import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET!
const IS_DEV = process.env.NODE_ENV === 'development'

export interface AuthUser {
  id: string
  phone: string
  name: string
  email?: string
  role: 'user' | 'admin' | 'superadmin'
  zones?: { id: string; name: string }[]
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

// Get authenticated user from middleware headers
export async function getAuthUser(request: NextRequest): Promise<AuthUser | null> {
  const userId = request.headers.get('x-user-id')
  if (!userId) return null

  const { data: user } = await supabaseAdmin
    .from('users')
    .select(`
      id, phone, name, email, role, is_active,
      user_zone_join(
        zones(id, name)
      )
    `)
    .eq('id', userId)
    .single()

  if (!user) return null

  return {
    ...user,
    zones: user.user_zone_join?.map((uzj: any) => uzj.zones) || []
  }
}

// Authentication middleware for API routes
export async function withAuth(
  request: ApiRequest,
  requiredRoles?: ('user' | 'admin' | 'superadmin')[]
): Promise<{ success: boolean; error?: string; user?: AuthUser }> {
  try {
    const userId = request.headers.get('x-user-id')
    
    if (!userId) {
      return { success: false, error: 'Authentication required' }
    }

    const { data: user } = await supabaseAdmin
      .from('users')
      .select(`
        id, phone, name, role, is_active,
        user_zone_join(
          zones(id, name)
        )
      `)
      .eq('id', userId)
      .single()

    if (!user || !user.is_active) {
      return { success: false, error: 'User not found or inactive' }
    }

    const userWithZones = {
      ...user,
      zones: user.user_zone_join?.map((uzj: any) => uzj.zones) || []
    }

    if (requiredRoles && !requiredRoles.includes(user.role)) {
      return { success: false, error: 'Insufficient permissions' }
    }

    request.user = userWithZones
    return { success: true, user: userWithZones }
  } catch (error) {
    if (IS_DEV) console.error('Auth middleware error:', error)
    return { success: false, error: 'Authentication failed' }
  }
}

// Rate limiting
const rateLimitMap = new Map<string, { count: number; lastReset: number }>()

export function checkRateLimit(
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

  if (record.count >= maxRequests) return false

  record.count++
  return true
}

export function normalizePhone(phone: string): string {
  const cleanPhone = phone.replace(/\D/g, '')
  if (cleanPhone.length === 12 && cleanPhone.startsWith('91')) {
    return `+${cleanPhone}`
  }
  if (cleanPhone.length === 10) {
    return `+91${cleanPhone}`
  }
  return phone.trim()
}

// Validation utilities
export const validators = {
  phone: (phone: string): boolean => {
    // Handle both +91XXXXXXXXXX and XXXXXXXXXX formats
    const cleanPhone = phone.replace(/\D/g, '')
    if (phone.startsWith('+91')) {
      return cleanPhone.length === 12 && cleanPhone.startsWith('91')
    }
    return cleanPhone.length === 10
  },
  password: (password: string): boolean => password.length >= 6,
  required: (value: any): boolean => value !== undefined && value !== null && value !== '',
  uuid: (id: string): boolean => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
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

      if (value && rules.type === 'uuid' && !validators.uuid(value)) {
        errors.push(`${field} must be valid UUID`)
      }

      if (value && rules.enum && !rules.enum.includes(value)) {
        errors.push(`${field} must be one of: ${rules.enum.join(', ')}`)
      }
    }

    return { valid: errors.length === 0, errors }
  }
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

// Logging
export function logRequest(request: NextRequest, action: string) {
  if (IS_DEV) {
    console.log(`[${new Date().toISOString()}] ${request.method} ${request.url} - ${action}`)
  }
}