import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Get auth data from cookies
  const userRole = request.cookies.get('userRole')?.value
  const userPhone = request.cookies.get('userPhone')?.value
  
  // Redirect /dashboard/user to homepage (users use main page)
  if (pathname === '/dashboard/user') {
    return NextResponse.redirect(new URL('/', request.url))
  }
  
  // Protected routes that require authentication
  const protectedRoutes = [
    '/dashboard/superadmin',
    '/dashboard/admin', 
    '/billing',
    '/delivery',
    '/orders'
  ]
  
  // Role-specific route access
  const roleRoutes = {
    superadmin: ['/dashboard/superadmin', '/billing', '/delivery', '/orders'],
    admin: ['/dashboard/admin', '/billing', '/delivery', '/orders']
  }
  
  // Check if route is protected
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
  
  if (isProtectedRoute) {
    // No auth - redirect to home
    if (!userRole || !userPhone) {
      return NextResponse.redirect(new URL('/', request.url))
    }
    
    // Check role-based access
    const allowedRoutes = roleRoutes[userRole as keyof typeof roleRoutes]
    if (allowedRoutes && !allowedRoutes.some(route => pathname.startsWith(route))) {
      // Redirect to appropriate dashboard for their role or home for users
      const redirectPath = userRole === 'user' ? '/' : `/dashboard/${userRole}`
      return NextResponse.redirect(new URL(redirectPath, request.url))
    }
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}