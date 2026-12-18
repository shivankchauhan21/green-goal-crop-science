import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not set')
}
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET)

// Protected routes that require authentication
const protectedRoutes = [
  '/api/users',
  '/api/orders',
  '/api/admins',
  '/api/zones',
  '/api/analytics',
  '/api/dashboard',
  '/api/notifications'
]

// Routes where GET is public, but POST/PUT/DELETE require authentication
const publicReadRoutes = [
  '/api/products',
  '/api/coupons',
  '/api/settings'
]

function stripInternalHeaders(request: NextRequest) {
  const requestHeaders = new Headers(request.headers)
  requestHeaders.delete('x-user-id')
  requestHeaders.delete('x-user-role')
  requestHeaders.delete('x-user-phone')
  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const method = request.method

  // Handle /api/auth route specifically
  if (pathname === '/api/auth' || pathname === '/api/auth/') {
    // GET requests (user info) need authentication
    if (method === 'GET') {
      return await handleAuthProtectedRequest(request)
    }
    
    // POST requests need to check the action
    if (method === 'POST') {
      return await handleAuthPostRequest(request)
    }
    
    return stripInternalHeaders(request)
  }

  // Handle routes where GET is public and mutations require auth
  if (publicReadRoutes.some(route => pathname.startsWith(route))) {
    if (method === 'GET') {
      return stripInternalHeaders(request)
    }
    return await handleAuthProtectedRequest(request)
  }

  // Check if route needs authentication
  const needsAuth = protectedRoutes.some(route => pathname.startsWith(route))
  
  if (!needsAuth) {
    return stripInternalHeaders(request)
  }

  return await handleAuthProtectedRequest(request)
}

async function handleAuthProtectedRequest(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '')
  
  if (!token) {
    return NextResponse.json(
      { success: false, error: 'Authentication required' },
      { status: 401 }
    )
  }

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-user-id', payload.userId as string)
    requestHeaders.set('x-user-role', (payload.role as string) || '')
    requestHeaders.set('x-user-phone', (payload.phone as string) || '')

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

async function handleAuthPostRequest(request: NextRequest) {
  try {
    // Clone request to read body without consuming it
    const clonedRequest = request.clone()
    const body = await clonedRequest.json()
    const { action, refreshToken } = body
    
    // Public actions don't need token verification
    if (action === 'register' || action === 'login') {
      return NextResponse.next()
    }
    
    // Refresh action needs refresh token verification
    if (action === 'refresh' && refreshToken) {
      try {
        const { payload } = await jwtVerify(refreshToken, JWT_SECRET)
        
        if (payload.type !== 'refresh') {
          return NextResponse.json(
            { success: false, error: 'Invalid refresh token' },
            { status: 401 }
          )
        }
        
        const requestHeaders = new Headers(request.headers)
        requestHeaders.set('x-user-id', payload.userId as string)
        
        return NextResponse.next({
          request: {
            headers: requestHeaders,
          },
        })
      } catch (error) {
        return NextResponse.json(
          { success: false, error: 'Invalid refresh token' },
          { status: 401 }
        )
      }
    }
    
    return NextResponse.json(
      { success: false, error: 'Invalid action or missing token' },
      { status: 400 }
    )
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Invalid request body' },
      { status: 400 }
    )
  }
}

export const config = {
  matcher: '/api/:path*'
}