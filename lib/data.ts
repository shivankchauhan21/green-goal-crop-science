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
  { 
    id: '1', 
    name: 'Chlorpyrifos 20% EC', 
    price: 450, 
    unit: '500ml', 
    category: 'Insecticide', 
    stock: 25, 
    image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg',
    description: 'Effective broad-spectrum insecticide for controlling various pests in crops. Provides long-lasting protection against aphids, thrips, and other harmful insects.',
    relatedProducts: ['2', '4', '6']
  },
  { 
    id: '2', 
    name: 'Glyphosate 41% SL', 
    price: 320, 
    unit: '1L', 
    category: 'Herbicide', 
    stock: 8, 
    image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg',
    description: 'Non-selective systemic herbicide for effective weed control. Ideal for pre-planting and post-harvest applications.',
    relatedProducts: ['5', '3', '7']
  },
  { 
    id: '3', 
    name: 'Mancozeb 75% WP', 
    price: 280, 
    unit: '1kg', 
    category: 'Fungicide', 
    stock: 15, 
    image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg',
    description: 'Protective fungicide for prevention and control of fungal diseases in various crops. Excellent for blight and rust control.',
    relatedProducts: ['7', '1', '4']
  },
  { 
    id: '4', 
    name: 'Imidacloprid 17.8% SL', 
    price: 380, 
    unit: '250ml', 
    category: 'Insecticide', 
    stock: 3, 
    image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg',
    description: 'Systemic insecticide with excellent residual activity. Effective against sucking pests and soil insects.',
    relatedProducts: ['1', '6', '8']
  },
  { 
    id: '5', 
    name: 'Atrazine 50% WP', 
    price: 240, 
    unit: '1kg', 
    category: 'Herbicide', 
    stock: 12, 
    image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg',
    description: 'Pre and post-emergence herbicide for selective weed control in corn and sugarcane crops.',
    relatedProducts: ['2', '3', '7']
  },
  { 
    id: '6', 
    name: 'Cypermethrin 10% EC', 
    price: 520, 
    unit: '1L', 
    category: 'Insecticide', 
    stock: 18, 
    image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg',
    description: 'Synthetic pyrethroid insecticide with quick knockdown effect. Effective against bollworm and other lepidopteran pests.',
    relatedProducts: ['1', '4', '8']
  },
  { 
    id: '7', 
    name: 'Carbendazim 50% WP', 
    price: 350, 
    unit: '500g', 
    category: 'Fungicide', 
    stock: 6, 
    image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg',
    description: 'Systemic fungicide for seed treatment and foliar application. Controls powdery mildew and other fungal diseases.',
    relatedProducts: ['3', '2', '5']
  },
  { 
    id: '8', 
    name: 'Thiamethoxam 25% WG', 
    price: 680, 
    unit: '100g', 
    category: 'Insecticide', 
    stock: 22, 
    image: 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg',
    description: 'Water dispersible granule insecticide with systemic and contact action. Excellent for aphid and whitefly control.',
    relatedProducts: ['1', '4', '6']
  },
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

export const reviews = [
  { id: '1', productId: '1', userName: 'Rajesh Kumar', rating: 5, comment: 'Excellent product! Very effective against pests. Highly recommended for cotton crops.', date: '2024-01-10' },
  { id: '2', productId: '1', userName: 'Suresh Patel', rating: 4, comment: 'Good quality insecticide. Works well but takes some time to show results.', date: '2024-01-08' },
  { id: '3', productId: '1', userName: 'Amit Singh', rating: 5, comment: 'Best product for aphid control. Using it for 2 years now.', date: '2024-01-05' },
  { id: '4', productId: '1', userName: 'Mohan Sharma', rating: 4, comment: 'Value for money. Good packaging and fast delivery.', date: '2024-01-03' },
  { id: '5', productId: '1', userName: 'Ravi Gupta', rating: 5, comment: 'Outstanding results on my wheat crop. Will order again.', date: '2024-01-01' },
  { id: '6', productId: '1', userName: 'Deepak Yadav', rating: 3, comment: 'Average product. Expected better results for the price.', date: '2023-12-28' },
  { id: '7', productId: '1', userName: 'Vikash Jain', rating: 4, comment: 'Good product but delivery was delayed.', date: '2023-12-25' },
  { id: '8', productId: '2', userName: 'Prakash Verma', rating: 5, comment: 'Excellent herbicide! Cleared all weeds in my field.', date: '2024-01-12' },
  { id: '9', productId: '2', userName: 'Santosh Kumar', rating: 4, comment: 'Effective weed control. Good value for money.', date: '2024-01-09' },
  { id: '10', productId: '2', userName: 'Ramesh Tiwari', rating: 5, comment: 'Best herbicide I have used. Highly effective.', date: '2024-01-06' }
]

export type User = typeof users[0]
export type Admin = typeof admins[0]
export const categories = ['All', 'Insecticide', 'Herbicide', 'Fungicide']

export type Product = typeof products[0]
export type CartItem = { productId: string; quantity: number }
export type Order = typeof orders[0]
export type OrderStatus = typeof orderStatuses[number]
export type Review = typeof reviews[0]