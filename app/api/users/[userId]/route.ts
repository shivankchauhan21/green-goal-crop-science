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

const updateUserSchema = {
  name: { required: false },
  role: { required: false, enum: ['user', 'admin', 'superadmin'] },
  zoneIds: { required: false },
  is_active: { required: false }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const authResult = await withAuth(request, ['admin', 'superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { userId } = params
    if (!validators.uuid(userId)) {
      return errorResponse('Invalid user ID', 400)
    }

    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id, phone, name, role, is_active, created_at')
      .eq('id', userId)
      .single()

    if (!user) {
      return errorResponse('User not found', 404)
    }

    // Get user zones separately
    const { data: userZones } = await supabaseAdmin
      .from('user_zone_join')
      .select(`
        zones(
          id,
          name
        )
      `)
      .eq('user_id', userId)

    const zones = userZones?.map(uz => uz.zones).filter(Boolean) || []

    const userWithZones = {
      ...user,
      zones
    }

    return successResponse({ user: userWithZones })
  } catch (error) {
    return errorResponse('Failed to get user', 500)
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    logRequest(request, 'Update user')
    
    const authResult = await withAuth(request, ['admin', 'superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { userId } = params
    if (!validators.uuid(userId)) {
      return errorResponse('Invalid user ID', 400)
    }

    const data = await request.json()
    const validation = validateRequest(updateUserSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { name, role, zoneIds, is_active } = data
    const admin = authResult.user!

    // Get target user
    const { data: targetUser } = await supabaseAdmin
      .from('users')
      .select('id, role, user_zone_join(zone_id)')
      .eq('id', userId)
      .single()

    if (!targetUser) {
      return errorResponse('User not found', 404)
    }

    // Check permissions
    if (admin.role !== 'superadmin' && role && (role === 'admin' || role === 'superadmin')) {
      return errorResponse('Insufficient permissions', 403)
    }

    // Zone update validation
    if (zoneIds !== undefined) {
      const hasExistingZone = targetUser.user_zone_join && targetUser.user_zone_join.length > 0
      
      // User cannot change their own zone once assigned
      if (admin.id === userId && hasExistingZone) {
        return errorResponse('Users cannot change their own zone', 403)
      }

      // Validate zone count based on target user role
      const finalRole = role || targetUser.role
      if (finalRole === 'user' && zoneIds.length > 1) {
        return errorResponse('User can only be assigned to one zone', 400)
      }
    }

    // Update user basic info
    const updateData: any = {}
    if (name) updateData.name = name
    if (role) updateData.role = role
    if (is_active !== undefined) updateData.is_active = is_active

    if (Object.keys(updateData).length > 0) {
      const { error: userError } = await supabaseAdmin
        .from('users')
        .update(updateData)
        .eq('id', userId)

      if (userError) {
        return errorResponse('Failed to update user', 500)
      }
    }

    // Update zones if provided
    if (zoneIds !== undefined) {
      // Remove existing zones
      await supabaseAdmin
        .from('user_zone_join')
        .delete()
        .eq('user_id', userId)

      // Add new zones
      if (zoneIds.length > 0) {
        const zoneInserts = zoneIds.map((zoneId: string) => ({
          user_id: userId,
          zone_id: zoneId
        }))

        const { error: zoneError } = await supabaseAdmin
          .from('user_zone_join')
          .insert(zoneInserts)

        if (zoneError) {
          return errorResponse('Failed to update user zones', 500)
        }
      }
    }

    // Get updated user
    const { data: updatedUser } = await supabaseAdmin
      .from('users')
      .select(`
        id, phone, name, role, is_active,
        user_zone_join(
          zones(id, name)
        )
      `)
      .eq('id', userId)
      .single()

    const userWithZones = {
      ...updatedUser,
      zones: updatedUser?.user_zone_join?.map((uzj: any) => uzj.zones) || []
    }

    return successResponse({ user: userWithZones }, 'User updated successfully')
  } catch (error) {
    return errorResponse('Failed to update user', 500)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    logRequest(request, 'Delete user')
    
    const authResult = await withAuth(request, ['superadmin'])
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const { userId } = params
    if (!validators.uuid(userId)) {
      return errorResponse('Invalid user ID', 400)
    }

    // Soft delete - set is_active to false
    const { error } = await supabaseAdmin
      .from('users')
      .update({ is_active: false })
      .eq('id', userId)

    if (error) {
      return errorResponse('Failed to delete user', 500)
    }

    return successResponse(null, 'User deleted successfully')
  } catch (error) {
    return errorResponse('Failed to delete user', 500)
  }
}