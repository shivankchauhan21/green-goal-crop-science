# Green Goal Crop Science - B2B Pesticide Marketplace

A Next.js-based B2B pesticide marketplace UI with role-based dashboards and full shopping experience.

## Features

### 🔐 Authentication
- Mobile number + OTP login
- Role-based routing (no role selector needed)
- Mock authentication with demo credentials

### 🛒 Shopping Experience

**User (Shop Owner) Experience**
- Product catalog as main landing page
- Grid/list view toggle with search and filters
- Shopping cart with quantity management
- Order placement with WhatsApp notifications
- Profile section with order history and account details

**Admin (Sales) Experience**
- Operational dashboard on login
- Zone and user management
- Place orders on behalf of customers using same catalog
- Context-aware ordering ("Placing order for: [Customer]")

**Superadmin Experience**
- KPI dashboard with business metrics
- Complete order management and tracking
- Invoice and delivery management

### 📦 Product Catalog (Shared)
- Single reusable component across roles
- Product cards with stock indicators
- Add to cart functionality
- Search by name and filter by category
- Grid/list view modes
- Stock status (Available/Low Stock)

### 🛍️ Shopping Cart & Checkout
- Persistent cart state
- Quantity adjustment controls
- Order total calculation
- Order success with WhatsApp notification hint
- Context-aware for admin orders

### 👤 User Profile & Settings
- Separated from shopping experience
- Order history and invoice list
- Payment history and outstanding balance
- Profile information management

## Demo Credentials

| Role | Phone Number | OTP | Landing Page |
|------|-------------|-----|-------------|
| Superadmin | 0000000000 | 1234 | KPI Dashboard |
| Sales Admin | 1111111111 | 1234 | Operational Dashboard |
| Shop Owner | 2222222222 | 1234 | Product Catalog |

## User Flows

### Shop Owner Flow
1. Login → Product Catalog (main page)
2. Browse products, add to cart
3. View cart, place order
4. Success screen with WhatsApp notification
5. Access profile for order history

### Sales Admin Flow
1. Login → Operational Dashboard
2. Select customer → Product Catalog (admin mode)
3. Add products to cart for customer
4. Place order on behalf of customer
5. Return to dashboard

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Language**: TypeScript
- **State**: React useState (no external state management)

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Run development server**
   ```bash
   npm run dev
   ```

3. **Open browser**
   Navigate to `http://localhost:3000`

4. **Login with demo credentials**
   - Use any of the demo phone numbers above
   - Enter OTP: 1234
   - Experience role-specific interfaces

## Project Structure

```
├── app/
│   ├── auth/                 # Authentication pages
│   ├── dashboard/
│   │   ├── superadmin/      # Superadmin dashboard
│   │   ├── admin/           # Sales admin dashboard
│   │   └── user/            # Shop owner (product catalog)
│   ├── products/            # Standalone product catalog
│   ├── delivery/            # Delivery & OTP verification
│   ├── billing/             # Invoice & billing
│   └── globals.css          # Global styles
├── components/              # Reusable UI components
│   ├── ProductCatalog.tsx   # Shared catalog component
│   ├── ShoppingCart.tsx     # Cart management
│   ├── UserProfile.tsx      # Profile & settings
│   └── OrderSuccess.tsx     # Success modal
├── lib/
│   └── data.ts             # Mock data and types
└── README.md
```

## Key Components

- **ProductCatalog**: Shared component for all roles with context awareness
- **ShoppingCart**: Cart management with role-specific messaging
- **UserProfile**: Separated profile/settings for clean UX
- **DashboardLayout**: Enhanced with cart and profile icons
- **OrderSuccess**: Success feedback with WhatsApp integration hints

## Role-Based Behavior

### Clean Separation
- **Users**: Shopping-focused experience, operational data hidden in profile
- **Admins**: Operational dashboard first, catalog access per customer
- **Superadmins**: Business intelligence and order management focus

### Shared Components
- Single ProductCatalog component with context props
- Same cart logic with role-aware messaging
- Consistent UI patterns across roles

## Mobile-First Design

- Responsive product grids
- Touch-friendly cart controls
- Optimized for field sales usage
- Clean mobile navigation

## Future Integration Points

The UI is designed for easy Supabase integration:
- Component props accept data objects
- Clear separation of UI and data logic
- TypeScript interfaces for all data models
- Mock API call patterns in place