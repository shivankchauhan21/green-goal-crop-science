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

const updateProfileSchema = {
  name: { required: false },
  email: { required: false },
  address: { required: false }
}

export async function GET(request: NextRequest) {
  try {
    const authResult = await withAuth(request)
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const userId = authResult.user!.id

    // Get user with address and order count
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select(`
        id, name, phone, email, role, created_at, updated_at,
        addresses!left(street, city, state, pincode, landmark),
        orders!orders_user_id_fkey!left(id),
        user_zone_join!left(zone_id, zones(id, name))
      `)
      .eq('id', userId)
      .eq('addresses.is_primary', true)
      .single()

    if (error || !user) {
      return errorResponse('User not found', 404)
    }

    // Format response
    const profileData = {
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email || null,
        role: user.role,
        address: user.addresses?.[0] ? {
          street: user.addresses[0].street,
          city: user.addresses[0].city,
          state: user.addresses[0].state,
          pincode: user.addresses[0].pincode,
          landmark: user.addresses[0].landmark
        } : null,
        zone: user.user_zone_join?.[0]?.zones ? {
          id: user.user_zone_join[0].zones.id,
          name: user.user_zone_join[0].zones.name
        } : null,
        orderCount: user.orders?.length || 0,
        createdAt: user.created_at,
        updatedAt: user.updated_at
      }
    }

    return successResponse(profileData)
  } catch (error) {
    return errorResponse('Failed to get profile', 500)
  }
}

export async function PUT(request: NextRequest) {
  try {
    logRequest(request, 'Update profile')
    
    const authResult = await withAuth(request)
    if (!authResult.success) {
      return errorResponse(authResult.error!, 401)
    }

    const userId = authResult.user!.id
    const data = await request.json()
    
    const validation = validateRequest(updateProfileSchema)(data)
    if (!validation.valid) {
      return errorResponse(validation.errors.join(', '), 400)
    }

    const { name, email, address } = data

    // Update user basic info
    const userUpdates: any = {}
    if (name !== undefined) userUpdates.name = name
    if (email !== undefined) userUpdates.email = email

    if (Object.keys(userUpdates).length > 0) {
      const { error: userError } = await supabaseAdmin
        .from('users')
        .update(userUpdates)
        .eq('id', userId)

      if (userError) {
        return errorResponse('Failed to update profile', 500)
      }
    }

    // Update address if provided
    if (address) {
      const { street, city, state, pincode, landmark } = address

      // Check if user has existing address
      const { data: existingAddress } = await supabaseAdmin
        .from('addresses')
        .select('id')
        .eq('user_id', userId)
        .eq('is_primary', true)
        .single()

      if (existingAddress) {
        // Update existing address
        const { error: addressError } = await supabaseAdmin
          .from('addresses')
          .update({ street, city, state, pincode, landmark })
          .eq('id', existingAddress.id)

        if (addressError) {
          return errorResponse('Failed to update address', 500)
        }
      } else {
        // Create new address
        const { error: addressError } = await supabaseAdmin
          .from('addresses')
          .insert({
            user_id: userId,
            street,
            city,
            state,
            pincode,
            landmark,
            is_primary: true
          })

        if (addressError) {
          return errorResponse('Failed to create address', 500)
        }
      }
    }

    // Get updated profile
    const { data: updatedUser, error: fetchError } = await supabaseAdmin
      .from('users')
      .select(`
        id, name, phone, email, role, created_at, updated_at,
        addresses!left(street, city, state, pincode, landmark),
        orders!orders_user_id_fkey!left(id),
        user_zone_join!left(zone_id, zones(id, name))
      `)
      .eq('id', userId)
      .eq('addresses.is_primary', true)
      .single()

    if (fetchError) {
      return errorResponse('Failed to fetch updated profile', 500)
    }

    const profileData = {
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        phone: updatedUser.phone,
        email: updatedUser.email || null,
        role: updatedUser.role,
        address: updatedUser.addresses?.[0] ? {
          street: updatedUser.addresses[0].street,
          city: updatedUser.addresses[0].city,
          state: updatedUser.addresses[0].state,
          pincode: updatedUser.addresses[0].pincode,
          landmark: updatedUser.addresses[0].landmark
        } : null,
        zone: updatedUser.user_zone_join?.[0]?.zones ? {
          id: updatedUser.user_zone_join[0].zones.id,
          name: updatedUser.user_zone_join[0].zones.name
        } : null,
        orderCount: updatedUser.orders?.length || 0,
        createdAt: updatedUser.created_at,
        updatedAt: updatedUser.updated_at
      }
    }

    return successResponse(profileData, 'Profile updated successfully')
  } catch (error) {
    return errorResponse('Failed to update profile', 500)
  }
}