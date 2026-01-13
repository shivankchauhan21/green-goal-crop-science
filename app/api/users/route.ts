import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import bcrypt from 'bcryptjs'
import { 
  withAuth, 
  validateRequest, 
  errorResponse, 
  successResponse, 
  logRequest 
} from '@/lib/api/middleware'

export const dynamic = 'force-dynamic'

const createUserSchema = {
  phone: { required: true, type: 'phone' },
  password: { required: true, type: 'password' },
  name: { required: true },
  role: { required: true, enum: ['user', 'admin', 'superadmin'] }
}

export async function GET(request: NextRequest) {
  try {
    const authResult = await withAuth(request)
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    return successResponse({ user: authResult.user })
  } catch (error) {
    return errorResponse('Failed to get user info', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    logRequest(request, 'Create user')
    
    const authResult = await withAuth(request, ['admin', 'superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const data = await request.json()
    const validation = validateRequest(createUserSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { phone, password, name, role, zone } = data
    const admin = authResult.user!

    // Check permissions
    if (admin.role !== 'superadmin' && (admin.role !== 'admin' || role === 'admin' || role === 'superadmin')) {
      return errorResponse('Insufficient permissions', 403)
    }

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
      .insert({ phone, name, password_hash: passwordHash, role, zone: zone || null })
      .select('id, phone, name, role, zone')
      .single()

    if (error) {
      return errorResponse('Failed to create user', 500)
    }

    return successResponse({ user }, `${role} created successfully`)
  } catch (error) {
    return errorResponse('Failed to create user', 500)
  }
}