import { NextRequest } from 'next/server'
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

const updateZoneSchema = {
  name: { required: false },
  description: { required: false }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { zoneId: string } }
) {
  try {
    const authResult = await withAuth(request, ['admin', 'superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { zoneId } = params
    if (!validators.uuid(zoneId)) {
      return errorResponse('Invalid zone ID', 400)
    }

    const { data: zone, error } = await supabaseAdmin
      .from('zones')
      .select('id, name, description, is_active, created_at')
      .eq('id', zoneId)
      .single()

    if (error || !zone) {
      return errorResponse('Zone not found', 404)
    }

    return successResponse({ zone })
  } catch (error) {
    return errorResponse('Failed to fetch zone', 500)
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { zoneId: string } }
) {
  try {
    logRequest(request, 'Update zone')
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { zoneId } = params
    if (!validators.uuid(zoneId)) {
      return errorResponse('Invalid zone ID', 400)
    }

    const data = await request.json()
    const validation = validateRequest(updateZoneSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { name, description } = data

    if (!name && !description) {
      return errorResponse('At least one field is required', 400)
    }

    const updateData: any = {}
    if (name) updateData.name = name
    if (description !== undefined) updateData.description = description

    const { data: zone, error } = await supabaseAdmin
      .from('zones')
      .update(updateData)
      .eq('id', zoneId)
      .select('id, name, description, is_active, created_at')
      .single()

    if (error) {
      return errorResponse('Failed to update zone', 500)
    }

    return successResponse({ zone }, 'Zone updated successfully')
  } catch (error) {
    return errorResponse('Failed to update zone', 500)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { zoneId: string } }
) {
  try {
    logRequest(request, 'Delete zone')
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { zoneId } = params
    if (!validators.uuid(zoneId)) {
      return errorResponse('Invalid zone ID', 400)
    }

    // Soft delete
    const { error } = await supabaseAdmin
      .from('zones')
      .update({ is_active: false })
      .eq('id', zoneId)

    if (error) {
      return errorResponse('Failed to delete zone', 500)
    }

    return successResponse(null, 'Zone deleted successfully')
  } catch (error) {
    return errorResponse('Failed to delete zone', 500)
  }
}
