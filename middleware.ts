import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret'

// Protected routes that require authentication
const protectedRoutes = [
  '/api/users',
  '/api/products',
  '/api/orders',
  '/api/admins',
  '/api/zones',
  '/api/analytics',
  '/api/dashboard',
  '/api/notifications'
]

// Public routes that don't need authentication
const publicRoutes = [
  '/api/auth',
  '/api/products' // GET only
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for public routes
  if (pathname === '/api/auth') {
    return NextResponse.next()
  }

  // Check if route needs authentication
  const needsAuth = protectedRoutes.some(route => pathname.startsWith(route))
  
  if (!needsAuth) {
    return NextResponse.next()
  }

  // Get token from header
  const token = request.headers.get('authorization')?.replace('Bearer ', '')
  
  if (!token) {
    return NextResponse.json(
      { success: false, error: 'Authentication required' },
      { status: 401 }
    )
  }

  try {
    // Verify JWT token
    const payload = jwt.verify(token, JWT_SECRET) as any
    
    // Add user info to headers for API routes to use
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-user-id', payload.userId)
    requestHeaders.set('x-user-role', payload.role)
    requestHeaders.set('x-user-phone', payload.phone)

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Invalid token' },
      { status: 401 }
    )
  }
}

export const config = {
  matcher: '/api/:path*'
}