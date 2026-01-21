import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import { 
  withAuth, 
  errorResponse, 
  successResponse, 
  logRequest 
} from '@/lib/api/utils'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    logRequest(request, 'Get all users for admin')
    
    const authResult = await withAuth(request, ['admin', 'superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const admin = authResult.user!
    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role')
    const zoneId = searchParams.get('zoneId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = (page - 1) * limit

    let query = supabaseAdmin
      .from('users')
      .select(`
        id,
        phone,
        name,
        role,
        email,
        address,
        created_at,
        updated_at
      `)

    // If admin (not superadmin), only show users in their zones
    if (admin.role === 'admin') {
      // Get admin's zones first
      const { data: adminZones } = await supabaseAdmin
        .from('user_zone_join')
        .select('zone_id')
        .eq('user_id', admin.id)

      if (adminZones && adminZones.length > 0) {
        const zoneIds = adminZones.map(z => z.zone_id)
        
        // Get users in those zones
        const { data: userZones } = await supabaseAdmin
          .from('user_zone_join')
          .select('user_id')
          .in('zone_id', zoneIds)

        if (userZones && userZones.length > 0) {
          const userIds = userZones.map(uz => uz.user_id)
          query = query.in('id', userIds)
        } else {
          return successResponse({ users: [] })
        }
      } else {
        return successResponse({ users: [] })
      }
    }

    // Apply filters
    if (role) {
      query = query.eq('role', role)
    }

    if (zoneId && admin.role === 'superadmin') {
      const { data: zoneUsers } = await supabaseAdmin
        .from('user_zone_join')
        .select('user_id')
        .eq('zone_id', zoneId)

      if (zoneUsers && zoneUsers.length > 0) {
        const userIds = zoneUsers.map(zu => zu.user_id)
        query = query.in('id', userIds)
      } else {
        return successResponse({ users: [] })
      }
    }

    query = query.range(offset, offset + limit - 1)

    const { data: users, error } = await query

    if (error) {
      console.error('Database error:', error)
      return errorResponse('Failed to fetch users', 500)
    }

    return successResponse({ users: users || [] })
  } catch (error) {
    console.error('Get users error:', error)
    return errorResponse('Failed to fetch users', 500)
  }
}