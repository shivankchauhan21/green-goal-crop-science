import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import { 
  withAuth, 
  validateRequest, 
  errorResponse, 
  successResponse, 
  logRequest,
  validators
} from '@/lib/api/utils'

export const dynamic = 'force-dynamic'

const updateSettingSchema = {
  key: { required: false },
  value: { required: false },
  category: { required: false },
  description: { required: false },
  isActive: { required: false }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { settingId: string } }
) {
  try {
    const { settingId } = params
    if (!validators.uuid(settingId)) {
      return errorResponse('Invalid setting ID', 400)
    }

    const { data: setting, error } = await supabaseAdmin
      .from('app_settings')
      .select('*')
      .eq('id', settingId)
      .single()

    if (error || !setting) {
      return errorResponse('Setting not found', 404)
    }

    return successResponse(setting)
  } catch (error) {
    return errorResponse('Failed to fetch setting', 500)
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { settingId: string } }
) {
  try {
    logRequest(request, `Update setting ${params.settingId}`)
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { settingId } = params
    if (!validators.uuid(settingId)) {
      return errorResponse('Invalid setting ID', 400)
    }

    const data = await request.json()
    const validation = validateRequest(updateSettingSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { key, value, category, description, isActive } = data

    const { data: existingSetting } = await supabaseAdmin
      .from('app_settings')
      .select('id')
      .eq('id', settingId)
      .single()

    if (!existingSetting) {
      return errorResponse('Setting not found', 404)
    }

    const updates: any = {}
    if (key !== undefined) updates.key = key
    if (value !== undefined) updates.value = value
    if (category !== undefined) updates.category = category
    if (description !== undefined) updates.description = description
    if (isActive !== undefined) updates.is_active = isActive

    const { data: setting, error } = await supabaseAdmin
      .from('app_settings')
      .update(updates)
      .eq('id', settingId)
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return errorResponse('Setting key already exists', 409)
      }
      return errorResponse('Failed to update setting', 500)
    }

    return successResponse(setting, 'Setting updated successfully')
  } catch (error) {
    return errorResponse('Failed to update setting', 500)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { settingId: string } }
) {
  try {
    logRequest(request, `Delete setting ${params.settingId}`)
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { settingId } = params
    if (!validators.uuid(settingId)) {
      return errorResponse('Invalid setting ID', 400)
    }

    const { error } = await supabaseAdmin
      .from('app_settings')
      .delete()
      .eq('id', settingId)

    if (error) {
      return errorResponse('Failed to delete setting', 500)
    }

    return successResponse(null, 'Setting deleted successfully')
  } catch (error) {
    return errorResponse('Failed to delete setting', 500)
  }
}
