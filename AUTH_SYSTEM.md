# Authentication System

## Overview
The authentication system has been updated from OTP-based to password-based authentication with JWT tokens.

## Features
- **Login/Register**: Users can register with phone number, name, and password
- **JWT Tokens**: Access and refresh token management
- **Role-based Access**: Support for user, admin, and superadmin roles
- **Token Refresh**: Automatic token refresh on API calls
- **Secure Storage**: Tokens stored in localStorage with proper cleanup

## Demo Credentials
All demo users have the password: `password123`

| Role | Phone Number | Password | Landing Page |
|------|-------------|----------|-------------|
| Superadmin | +919999999999 | password123 | KPI Dashboard |
| Sales Admin | +919876543220 | password123 | Operational Dashboard |
| Shop Owner | +910000000000 | password123 | Product Catalog |
| Shop Owner | +911111111111 | password123 | Product Catalog |
| Shop Owner | +912222222222 | password123 | Product Catalog |

## API Endpoints

### POST /api/auth
**Register User**
```json
{
  "action": "register",
  "phone": "+919876543210",
  "password": "password123",
  "name": "John Doe"
}
```

**Login User**
```json
{
  "action": "login",
  "phone": "+919876543210",
  "password": "password123"
}
```

**Refresh Token**
```json
{
  "action": "refresh",
  "refreshToken": "jwt_refresh_token"
}
```

### GET /api/auth
Get current user information (requires authentication)

## Authentication Flow

1. **Registration**: New users register with phone, name, and password
2. **Login**: Users login with phone and password
3. **Token Storage**: Access and refresh tokens stored in localStorage
4. **API Calls**: Access token sent in Authorization header
5. **Token Refresh**: Automatic refresh when access token expires
6. **Logout**: Tokens cleared from storage and Redux state

## Security Features

- **Password Hashing**: bcrypt with 12 rounds
- **JWT Tokens**: Signed with secret key
- **Rate Limiting**: Login attempts limited
- **Input Validation**: Phone number and password validation
- **CORS Protection**: Configured for API security

## Usage in Components

```typescript
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks'
import { login, logout } from '@/lib/store/slices/authSlice'
import { apiClient } from '@/lib/api-client'

// Check authentication status
const { isAuthenticated, userRole } = useAppSelector(state => state.auth)

// Make authenticated API calls
const data = await apiClient.get('/users')
```

## File Structure

```
lib/
├── auth.ts                 # Auth utilities
├── api-client.ts          # Authenticated API client
├── store/slices/authSlice.ts  # Redux auth state
app/
├── auth/page.tsx          # Login/Register page
├── api/auth/route.ts      # Auth API endpoints
components/
├── LoginModal.tsx         # Login modal component
├── DashboardLayout.tsx    # Layout with auth checks
```

## Migration Notes

- OTP system completely removed
- Password field added to users table
- Demo users seeded with password hashes
- All components updated to use new auth flow
- Redux state includes token management
- Middleware updated for JWT verification