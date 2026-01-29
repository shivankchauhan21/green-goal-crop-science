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
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit

    // Role-based access control
    if (admin.role === 'admin') {
      // Admin can only request users, not other admins
      if (role === 'admin' || role === 'superadmin') {
        return errorResponse('Access denied: Admins can only view users', 403)
      }
      // Force role to 'user' for admin requests
      const userRole = 'user'
      
      // Get admin's zones
      const { data: adminZones } = await supabaseAdmin
        .from('user_zone_join')
        .select('zone_id')
        .eq('user_id', admin.id)

      const adminZoneIds = adminZones?.map(az => az.zone_id) || []
      
      if (adminZoneIds.length === 0) {
        return successResponse({ users: [], total: 0, page, limit })
      }

      // Get users in admin's zones
      const { data: zoneUsers } = await supabaseAdmin
        .from('user_zone_join')
        .select('user_id')
        .in('zone_id', adminZoneIds)

      const userIds = zoneUsers?.map(zu => zu.user_id) || []
      
      if (userIds.length === 0) {
        return successResponse({ users: [], total: 0, page, limit })
      }

      // Get users with pagination
      const { data: users, error, count } = await supabaseAdmin
        .from('users')
        .select('id, phone, name, role, created_at', { count: 'exact' })
        .eq('is_active', true)
        .eq('role', userRole)
        .in('id', userIds)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1)

      if (error) {
        return errorResponse(`Database error: ${error.message}`, 500)
      }

      // Add zones to response
      const usersWithZones = await Promise.all(
        (users || []).map(async (user) => {
          const { data: userZones } = await supabaseAdmin
            .from('user_zone_join')
            .select('zones(id, name)')
            .eq('user_id', user.id)

          const zones = userZones?.map(uz => uz.zones).filter(Boolean) || []
          return { ...user, zones }
        })
      )

      return successResponse({ users: usersWithZones, total: count || 0, page, limit })
    }

    // Superadmin logic (existing functionality)
    let userIds: string[] | null = null

    if (zoneId) {
      const { data: zoneUsers } = await supabaseAdmin
        .from('user_zone_join')
        .select('user_id')
        .eq('zone_id', zoneId)

      userIds = zoneUsers?.map(zu => zu.user_id) || []
      
      if (userIds.length === 0) {
        return successResponse({ users: [], total: 0, page, limit })
      }
    }

    let query = supabaseAdmin
      .from('users')
      .select('id, phone, name, role, created_at', { count: 'exact' })
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (userIds) {
      query = query.in('id', userIds)
    }

    if (role) {
      query = query.eq('role', role)
    }

    const { data: users, error, count } = await query

    if (error) {
      return errorResponse(`Database error: ${error.message}`, 500)
    }

    const usersWithZones = await Promise.all(
      (users || []).map(async (user) => {
        const { data: userZones } = await supabaseAdmin
          .from('user_zone_join')
          .select('zones(id, name)')
          .eq('user_id', user.id)

        const zones = userZones?.map(uz => uz.zones).filter(Boolean) || []
        return { ...user, zones }
      })
    )

    return successResponse({ users: usersWithZones, total: count || 0, page, limit })
  } catch (error: any) {
    console.error('Get users error:', error)
    return errorResponse(`Server error: ${error.message}`, 500)
  }
}