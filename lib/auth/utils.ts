import { supabaseAdmin } from '@/lib/supabase/client'

export interface JWTPayload {
  userId: string
  phone: string
  role: 'user' | 'admin' | 'superadmin'
}

export const generateToken = (payload: JWTPayload): string => {
  // Simple token generation for development
  return Buffer.from(JSON.stringify(payload)).toString('base64')
}

export const verifyToken = (token: string): JWTPayload | null => {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8')
    return JSON.parse(decoded) as JWTPayload
  } catch {
    return null
  }
}

export const generateOTP = (): string => {
  return Math.floor(1000 + Math.random() * 9000).toString()
}

export const verifyOTP = async (phone: string, otp: string): Promise<boolean> => {
  const { data } = await supabaseAdmin
    .from('otp_codes')
    .select('*')
    .eq('phone', phone)
    .eq('otp', otp)
    .eq('used', false)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (data) {
    // Mark OTP as used
    await supabaseAdmin
      .from('otp_codes')
      .update({ used: true })
      .eq('id', data.id)
    
    return true
  }
  
  return false
}