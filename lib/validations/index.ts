// Input validation utilities
export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[6-9]\d{9}$/
  return phoneRegex.test(phone)
}

export const validateOtp = (otp: string): boolean => {
  const otpRegex = /^\d{4}$/
  return otpRegex.test(otp)
}

export const validateOrderItems = (items: any[]): boolean => {
  if (!Array.isArray(items) || items.length === 0) return false
  
  return items.every(item => 
    typeof item.productId === 'string' &&
    typeof item.quantity === 'number' &&
    item.quantity > 0
  )
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}