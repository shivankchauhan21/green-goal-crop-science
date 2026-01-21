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

const selectZoneSchema = {
  zoneId: { required: true, type: 'uuid' }
}

export async function POST(request: NextRequest) {
  try {
    logRequest(request, 'User select zone')
    
    const authResult = await withAuth(request, ['user'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const data = await request.json()
    const validation = validateRequest(selectZoneSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { zoneId } = data
    const user = authResult.user!

    // Check if user already has a zone
    const { data: existingZone } = await supabaseAdmin
      .from('user_zone_join')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (existingZone) {
      return errorResponse('Zone already assigned. Cannot change zone.', 403)
    }

    // Verify zone exists and is active
    const { data: zone } = await supabaseAdmin
      .from('zones')
      .select('id, name')
      .eq('id', zoneId)
      .eq('is_active', true)
      .single()

    if (!zone) {
      return errorResponse('Invalid zone', 400)
    }

    // Assign zone to user
    const { error } = await supabaseAdmin
      .from('user_zone_join')
      .insert({ user_id: user.id, zone_id: zoneId })

    if (error) {
      return errorResponse('Failed to assign zone', 500)
    }

    return successResponse({ zone }, 'Zone assigned successfully')
  } catch (error) {
    return errorResponse('Failed to assign zone', 500)
  }
}
