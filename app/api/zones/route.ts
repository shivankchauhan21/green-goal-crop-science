import { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import { 
  withAuth, 
  validateRequest, 
  errorResponse, 
  successResponse, 
  logRequest 
} from '@/lib/api/utils'

export const dynamic = 'force-dynamic'

const createZoneSchema = {
  name: { required: true },
  description: { required: false }
}

export async function GET(request: NextRequest) {
  try {
    const authResult = await withAuth(request)
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { searchParams } = new URL(request.url)
    const adminId = searchParams.get('adminId')
    const user = authResult.user!

    // If adminId is provided, return zones for that specific admin
    if (adminId) {
      // Only superadmin can query other admin's zones, admin can query their own
      if (user.role !== 'superadmin' && user.id !== adminId) {
        return errorResponse('Access denied', 403)
      }

      const { data: adminZones, error: adminZonesError } = await supabaseAdmin
        .from('user_zone_join')
        .select(`
          zone_id,
          zones!inner(
            id,
            name,
            description,
            is_active,
            created_at
          )
        `)
        .eq('user_id', adminId)
        .eq('zones.is_active', true)

      if (adminZonesError) {
        return errorResponse('Failed to fetch admin zones', 500)
      }

      const zones = adminZones?.map(az => az.zones) || []
      return successResponse({ zones, adminId })
    }

    // Default behavior: return zones based on user role
    if (user.role === 'admin') {
      // Admin sees only their assigned zones
      const { data: adminZones, error: adminZonesError } = await supabaseAdmin
        .from('user_zone_join')
        .select(`
          zone_id,
          zones!inner(
            id,
            name,
            description,
            is_active,
            created_at
          )
        `)
        .eq('user_id', user.id)
        .eq('zones.is_active', true)

      if (adminZonesError) {
        return errorResponse('Failed to fetch zones', 500)
      }

      const zones = adminZones?.map(az => az.zones) || []
      return successResponse({ zones })
    } else {
      // Superadmin and users see all zones
      const { data: zones, error } = await supabaseAdmin
        .from('zones')
        .select('id, name, description, is_active, created_at')
        .eq('is_active', true)
        .order('name')

      if (error) {
        return errorResponse('Failed to fetch zones', 500)
      }

      return successResponse({ zones })
    }
  } catch (error) {
    return errorResponse('Failed to fetch zones', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    logRequest(request, 'Create zone')
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const data = await request.json()
    const validation = validateRequest(createZoneSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { name, description } = data

    // Check if zone exists
    const { data: existingZone } = await supabaseAdmin
      .from('zones')
      .select('id')
      .eq('name', name)
      .single()

    if (existingZone) {
      return errorResponse('Zone already exists', 409)
    }

    const { data: zone, error } = await supabaseAdmin
      .from('zones')
      .insert({ name, description })
      .select('id, name, description, is_active, created_at')
      .single()

    if (error) {
      return errorResponse('Failed to create zone', 500)
    }

    return successResponse({ zone }, 'Zone created successfully')
  } catch (error) {
    return errorResponse('Failed to create zone', 500)
  }
}
