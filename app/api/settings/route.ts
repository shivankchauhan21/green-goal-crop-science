import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import { 
  withAuth, 
  validateRequest, 
  errorResponse, 
  successResponse, 
  logRequest 
} from '@/lib/api/utils'

export const dynamic = 'force-dynamic'

const createSettingSchema = {
  key: { required: true },
  value: { required: true },
  category: { required: true },
  description: { required: false },
  isActive: { required: false }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const activeOnly = searchParams.get('activeOnly') !== 'false'

    let query = supabaseAdmin
      .from('app_settings')
      .select('*')
      .order('category', { ascending: true })

    if (category) {
      query = query.eq('category', category)
    }

    if (activeOnly) {
      query = query.eq('is_active', true)
    }

    const { data: settings, error } = await query

    if (error) {
      return errorResponse('Failed to fetch settings', 500)
    }

    return successResponse({ settings: settings || [] })
  } catch (error) {
    return errorResponse('Failed to fetch settings', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    logRequest(request, 'Create setting')
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const data = await request.json()
    const validation = validateRequest(createSettingSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { key, value, category, description, isActive } = data

    const { data: setting, error } = await supabaseAdmin
      .from('app_settings')
      .insert({
        key,
        value,
        category,
        description,
        is_active: isActive !== undefined ? isActive : true
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return errorResponse('Setting key already exists', 409)
      }
      return errorResponse('Failed to create setting', 500)
    }

    return successResponse(setting, 'Setting created successfully')
  } catch (error) {
    return errorResponse('Failed to create setting', 500)
  }
}
