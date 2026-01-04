export const users = [
  { id: '1', name: 'Rajesh Agro Store', phone: '+919876543210', zone: 'North Delhi', admin: 'Amit Kumar' },
  { id: '2', name: 'Sharma Seeds', phone: '+919876543211', zone: 'South Delhi', admin: 'Priya Singh' },
  { id: '3', name: 'Green Valley Farm', phone: '+919876543212', zone: 'North Delhi', admin: 'Amit Kumar' },
]

export const admins = [
  { id: '1', name: 'Amit Kumar', phone: '+919876543220', zones: ['North Delhi', 'Central Delhi'] },
  { id: '2', name: 'Priya Singh', phone: '+919876543221', zones: ['South Delhi', 'East Delhi'] },
]

export const products = [
  { id: '1', name: 'Chlorpyrifos 20% EC', price: 450, unit: '500ml', category: 'Insecticide', stock: 25, image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg' },
  { id: '2', name: 'Glyphosate 41% SL', price: 320, unit: '1L', category: 'Herbicide', stock: 8, image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg' },
  { id: '3', name: 'Mancozeb 75% WP', price: 280, unit: '1kg', category: 'Fungicide', stock: 15, image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg' },
  { id: '4', name: 'Imidacloprid 17.8% SL', price: 380, unit: '250ml', category: 'Insecticide', stock: 3, image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg' },
  { id: '5', name: 'Atrazine 50% WP', price: 240, unit: '1kg', category: 'Herbicide', stock: 12, image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg' },
  { id: '6', name: 'Cypermethrin 10% EC', price: 520, unit: '1L', category: 'Insecticide', stock: 18, image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg' },
  { id: '7', name: 'Carbendazim 50% WP', price: 350, unit: '500g', category: 'Fungicide', stock: 6, image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg' },
  { id: '8', name: 'Thiamethoxam 25% WG', price: 680, unit: '100g', category: 'Insecticide', stock: 22, image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg' },
]

export const orders = [
  {
    id: 'ORD001',
    userId: '1',
    userName: 'Rajesh Agro Store',
    adminId: '1',
    adminName: 'Amit Kumar',
    status: 'DELIVERED',
    amount: 2340,
    items: [
      { productId: '1', quantity: 2, price: 450 },
      { productId: '3', quantity: 5, price: 280 }
    ],
    createdAt: '2024-01-15T10:30:00Z',
    deliveryOtp: '1234'
  },
  {
    id: 'ORD002',
    userId: '2',
    userName: 'Sharma Seeds',
    adminId: '2',
    adminName: 'Priya Singh',
    status: 'OUT_FOR_DELIVERY',
    amount: 1600,
    items: [
      { productId: '2', quantity: 5, price: 320 }
    ],
    createdAt: '2024-01-16T14:20:00Z',
    deliveryOtp: '5678'
  },
  {
    id: 'ORD003',
    userId: '1',
    userName: 'Rajesh Agro Store',
    adminId: '1',
    adminName: 'Amit Kumar',
    status: 'CONFIRMED',
    amount: 760,
    items: [
      { productId: '4', quantity: 2, price: 380 }
    ],
    createdAt: '2024-01-17T09:15:00Z',
    deliveryOtp: '9012'
  }
]

export const orderStatuses = [
  'PLACED',
  'CONFIRMED', 
  'PACKED',
  'BILLED',
  'OUT_FOR_DELIVERY',
  'DELIVERED'
]

export type User = typeof users[0]
export type Admin = typeof admins[0]
export const categories = ['All', 'Insecticide', 'Herbicide', 'Fungicide']

export type Product = typeof products[0]
export type CartItem = { productId: string; quantity: number }
export type Order = typeof orders[0]
export type OrderStatus = typeof orderStatuses[number]