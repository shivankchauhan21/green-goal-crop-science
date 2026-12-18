import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import bcrypt from 'bcryptjs'
import { 
  generateToken, 
  checkRateLimit, 
  validateRequest, 
  normalizePhone,
  errorResponse, 
  successResponse, 
  logRequest 
} from '@/lib/api/utils'

export const dynamic = 'force-dynamic'

const registerSchema = {
  phone: { required: true, type: 'phone' },
  password: { required: true, type: 'password' },
  name: { required: true }
}

const loginSchema = {
  phone: { required: true, type: 'phone' },
  password: { required: true }
}

export async function POST(request: NextRequest) {
  try {
    const { action, ...data } = await request.json()
    logRequest(request, `Auth ${action}`)

    switch (action) {
      case 'register': {
        const validation = validateRequest(registerSchema)(data)
        if (!validation.valid) {
          return errorResponse(validation.errors.join(', '), 400)
        }

        const { password, name } = data
        const phone = normalizePhone(data.phone)

        // Check if user exists
        const { data: existingUser } = await supabaseAdmin
          .from('users')
          .select('id')
          .eq('phone', phone)
          .single()

        if (existingUser) {
          return errorResponse('User already exists', 409)
        }

        // Create user
        const passwordHash = await bcrypt.hash(password, 12)
        const { data: user, error } = await supabaseAdmin
          .from('users')
          .insert({ phone, name, password_hash: passwordHash, role: 'user' })
          .select('id, phone, name, role')
          .single()

        if (error) {
          return errorResponse('Failed to create user', 500)
        }

        return successResponse({ userId: user.id }, 'User registered successfully')
      }

      case 'login': {
        const validation = validateRequest(loginSchema)(data)
        if (!validation.valid) {
          return errorResponse(validation.errors.join(', '), 400)
        }

        const { password } = data
        const phone = normalizePhone(data.phone)

        if (!checkRateLimit(phone, 5, 300000)) {
          return errorResponse('Too many login attempts. Try again later.', 429)
        }

        // Get user
        const { data: user } = await supabaseAdmin
          .from('users')
          .select('*')
          .eq('phone', phone)
          .single()

        if (!user || !user.password_hash) {
          return errorResponse('Invalid credentials', 401)
        }

        if (!user.is_active) {
          return errorResponse('Account is inactive', 403)
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash)
        if (!isValidPassword) {
          return errorResponse('Invalid credentials', 401)
        }

        // Generate tokens
        const accessToken = generateToken({ userId: user.id, phone: user.phone, role: user.role })
        const refreshToken = generateToken({ userId: user.id, type: 'refresh' }, '30d')

        return successResponse({
          user: {
            id: user.id,
            phone: user.phone,
            name: user.name,
            role: user.role
          },
          accessToken,
          refreshToken
        })
      }

      case 'refresh': {
        const { refreshToken } = data
        if (!refreshToken) {
          return errorResponse('Refresh token required', 400)
        }

        // This will be handled by middleware for token validation
        const userId = request.headers.get('x-user-id')
        if (!userId) {
          return errorResponse('Invalid refresh token', 401)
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
          return errorResponse('User not found or inactive', 404)
        }

        const userWithZones = {
          ...user,
          zones: user.user_zone_join?.map((uzj: any) => uzj.zones) || []
        }

        const newAccessToken = generateToken({
          userId: user.id,
          phone: user.phone,
          role: user.role
        })

        return successResponse({ accessToken: newAccessToken })
      }

      default:
        return errorResponse('Invalid action', 400)
    }
  } catch (error) {
    return errorResponse('Authentication failed', 500)
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return errorResponse('Authentication required', 401)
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
      return errorResponse('User not found or inactive', 404)
    }

    const userWithZones = {
      ...user,
      zones: user.user_zone_join?.map((uzj: any) => uzj.zones) || []
    }

    return successResponse({ user: userWithZones })
  } catch (error) {
    return errorResponse('Failed to get user info', 500)
  }
}