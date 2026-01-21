export type AdminRole = 'sales' | 'inventory' | 'marketing' | 'support' | 'zone' | 'superadmin'

export interface AdminPermissions {
  users: {
    view: boolean
    create: boolean
    edit: boolean
    delete: boolean
  }
  orders: {
    view: boolean
    create: boolean
    edit: boolean
    cancel: boolean
  }
  products: {
    view: boolean
    create: boolean
    edit: boolean
    delete: boolean
  }
  coupons: {
    view: boolean
    create: boolean
    edit: boolean
    delete: boolean
  }
  analytics: {
    view: boolean
  }
  zones: {
    view: boolean
    manage: boolean
  }
}

export const ADMIN_ROLE_PERMISSIONS: Record<AdminRole, AdminPermissions> = {
  sales: {
    users: { view: true, create: true, edit: true, delete: false },
    orders: { view: true, create: true, edit: true, cancel: false },
    products: { view: true, create: false, edit: false, delete: false },
    coupons: { view: true, create: false, edit: false, delete: false },
    analytics: { view: true },
    zones: { view: true, manage: false }
  },
  inventory: {
    users: { view: true, create: false, edit: false, delete: false },
    orders: { view: true, create: false, edit: true, cancel: false },
    products: { view: true, create: true, edit: true, delete: true },
    coupons: { view: false, create: false, edit: false, delete: false },
    analytics: { view: true },
    zones: { view: true, manage: false }
  },
  marketing: {
    users: { view: true, create: false, edit: false, delete: false },
    orders: { view: true, create: false, edit: false, cancel: false },
    products: { view: true, create: false, edit: false, delete: false },
    coupons: { view: true, create: true, edit: true, delete: true },
    analytics: { view: true },
    zones: { view: true, manage: false }
  },
  support: {
    users: { view: true, create: false, edit: true, delete: false },
    orders: { view: true, create: false, edit: true, cancel: true },
    products: { view: true, create: false, edit: false, delete: false },
    coupons: { view: true, create: false, edit: false, delete: false },
    analytics: { view: true },
    zones: { view: true, manage: false }
  },
  zone: {
    users: { view: true, create: true, edit: true, delete: false },
    orders: { view: true, create: true, edit: true, cancel: false },
    products: { view: true, create: false, edit: false, delete: false },
    coupons: { view: true, create: false, edit: false, delete: false },
    analytics: { view: true },
    zones: { view: true, manage: true }
  },
  superadmin: {
    users: { view: true, create: true, edit: true, delete: true },
    orders: { view: true, create: true, edit: true, cancel: true },
    products: { view: true, create: true, edit: true, delete: true },
    coupons: { view: true, create: true, edit: true, delete: true },
    analytics: { view: true },
    zones: { view: true, manage: true }
  }
}

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  sales: 'Sales Admin',
  inventory: 'Inventory Admin', 
  marketing: 'Marketing Admin',
  support: 'Support Admin',
  zone: 'Zone Admin',
  superadmin: 'Super Admin'
}

export const ADMIN_ROLE_DESCRIPTIONS: Record<AdminRole, string> = {
  sales: 'Manages customers and creates orders on their behalf',
  inventory: 'Manages product catalog, stock levels, and inventory',
  marketing: 'Creates and manages coupons, promotions, and campaigns',
  support: 'Handles customer support, order issues, and cancellations',
  zone: 'Manages specific geographical zones and their operations',
  superadmin: 'Full system access with all administrative privileges'
}

export function hasPermission(
  adminRole: AdminRole, 
  resource: keyof AdminPermissions, 
  action: string
): boolean {
  const permissions = ADMIN_ROLE_PERMISSIONS[adminRole]
  if (!permissions || !permissions[resource]) return false
  
  return (permissions[resource] as any)[action] === true
}

export function getAdminCapabilities(adminRole: AdminRole): string[] {
  const permissions = ADMIN_ROLE_PERMISSIONS[adminRole]
  const capabilities: string[] = []
  
  if (permissions.users.create) capabilities.push('Create Users')
  if (permissions.orders.create) capabilities.push('Create Orders')
  if (permissions.products.create) capabilities.push('Manage Products')
  if (permissions.coupons.create) capabilities.push('Manage Coupons')
  if (permissions.zones.manage) capabilities.push('Manage Zones')
  if (permissions.analytics.view) capabilities.push('View Analytics')
  
  return capabilities
}