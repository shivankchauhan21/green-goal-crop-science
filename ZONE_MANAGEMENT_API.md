# Zone Management API Implementation

## Overview
Zone management system with role-based access control for user and admin zone assignments.

## Database Structure

### Tables
- **zones**: Main zones table (id, name, description, is_active)
- **user_zone_join**: User-to-zone mapping (user can have 1 zone)
- **admin_zones**: Admin-to-zone mapping (admin can have multiple zones)

## API Endpoints

### 1. Zone CRUD Operations

#### GET /api/zones
- **Access**: Admin, Superadmin
- **Purpose**: List all active zones
- **Response**: Array of zones

#### POST /api/zones
- **Access**: Superadmin only
- **Purpose**: Create new zone
- **Body**: `{ name, description? }`
- **Validation**: Zone name must be unique

#### GET /api/zones/[zoneId]
- **Access**: Admin, Superadmin
- **Purpose**: Get zone details
- **Response**: Single zone object

#### PUT /api/zones/[zoneId]
- **Access**: Superadmin only
- **Purpose**: Update zone
- **Body**: `{ name?, description? }`

#### DELETE /api/zones/[zoneId]
- **Access**: Superadmin only
- **Purpose**: Soft delete zone (sets is_active = false)

### 2. User Zone Management

#### POST /api/users/profile/zone
- **Access**: User only
- **Purpose**: User selects their own zone (one-time only)
- **Body**: `{ zoneId }`
- **Rules**:
  - Can only be done once
  - Cannot change zone after assignment
  - Zone must be active

#### POST /api/users (Updated)
- **Access**: Admin, Superadmin
- **Purpose**: Create user with zone assignment
- **Body**: `{ phone, password, name, role, zoneIds? }`
- **Rules**:
  - **Admin creating user**: Must provide exactly 1 zone (required)
  - **Superadmin creating user**: Can assign 1 zone (optional)
  - **Superadmin creating admin**: Can assign multiple zones (optional)

#### PUT /api/users/[userId] (Updated)
- **Access**: Admin, Superadmin
- **Purpose**: Update user including zone assignment
- **Body**: `{ name?, role?, zoneIds? }`
- **Rules**:
  - User role: Maximum 1 zone
  - Admin role: Multiple zones allowed
  - Users cannot change their own zone once assigned
  - Admins/Superadmins can update other users' zones

## Zone Assignment Rules

### User Role
- Can be assigned to **1 zone only**
- Can self-select zone if not assigned (one-time)
- Cannot change zone once assigned

### Admin Role
- Can be assigned to **multiple zones**
- Only Superadmin can assign zones to admins
- Admins must assign 1 zone when creating users

### Superadmin Role
- Full control over all zone operations
- Can create, update, delete zones
- Can assign zones to users (1) and admins (multiple)

## Implementation Details

### Zone Assignment Flow

1. **User Signs Up (Self-Registration)**
   - User created without zone
   - User can later select zone via `/api/users/profile/zone`
   - Once selected, cannot be changed by user

2. **Admin Creates User**
   - Must provide exactly 1 zone (required)
   - Zone is immediately assigned

3. **Superadmin Creates User**
   - Can optionally assign 1 zone
   - If not assigned, user can self-select later

4. **Superadmin Creates Admin**
   - Can assign multiple zones
   - Zones are optional

### Validation Rules

```typescript
// User creation by Admin
if (admin.role === 'admin') {
  if (!zoneIds || zoneIds.length !== 1) {
    return error('Admin must assign exactly one zone to user')
  }
}

// User creation by Superadmin
if (admin.role === 'superadmin') {
  if (role === 'user' && zoneIds && zoneIds.length > 1) {
    return error('User can only be assigned to one zone')
  }
}

// User self-selection
if (existingZone) {
  return error('Zone already assigned. Cannot change zone.')
}

// User updating own zone
if (admin.id === userId && hasExistingZone) {
  return error('Users cannot change their own zone')
}
```

## Testing

Use the HTTP requests in `/app/api/httprequests/zones.http` to test all endpoints.

### Test Scenarios

1. **Superadmin creates zone**
2. **Admin lists zones**
3. **User self-selects zone** (first time)
4. **User tries to change zone** (should fail)
5. **Admin creates user with zone** (required)
6. **Superadmin creates admin with multiple zones**
7. **Superadmin updates user zone**
8. **User tries to update own zone** (should fail)

## Error Responses

- `400`: Invalid input or validation error
- `401`: Authentication required
- `403`: Insufficient permissions or forbidden action
- `404`: Resource not found
- `409`: Conflict (e.g., zone name already exists)
- `500`: Server error
