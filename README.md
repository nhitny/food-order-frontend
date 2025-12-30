# Food Order Frontend

Frontend application cho hệ thống order món ăn, xây dựng với Next.js và TypeScript.

## Tech Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **Lucide React** - Icons

## Features

### Staff Interface
- 📋 Table management with visual status
- 🍽️ Order management with cart system
- 📝 Add notes to items (no onions, less spicy, etc.)
- ✏️ Edit/cancel ordered items
- 🔄 Multiple order batches per table
- 💰 Flexible checkout (total/partial payment)
- 🔀 Merge tables for large groups

### Admin Interface
- 🍴 Menu management (CRUD operations)
- 📊 Revenue reports and analytics
- 📈 Top-selling items tracking
- 📅 Date range filtering

## Project Structure

```
frontend/
├─ app/
│  ├─ page.tsx              # Landing page (role selection)
│  ├─ staff/
│  │  ├─ page.tsx           # Staff dashboard (table grid)
│  │  ├─ order/[sessionId]/ # Order management
│  │  └─ checkout/[sessionId]/ # Checkout page
│  └─ admin/
│     ├─ page.tsx           # Admin dashboard
│     ├─ menu/              # Menu management
│     └─ reports/           # Revenue reports
├─ components/              # Reusable components
├─ services/                # API clients
│  ├─ api.ts               # Axios instance
│  ├─ tables.ts            # Table API
│  ├─ items.ts             # Items API
│  ├─ orders.ts            # Orders API
│  ├─ payments.ts          # Payments API
│  └─ reports.ts           # Reports API
└─ package.json
```

## Quick Start

### With Docker

1. Clone the repository:
```bash
git clone <frontend-repo-url>
cd food-order-frontend
```

2. Create `.env.local` file:
```bash
cp .env.example .env.local
```

3. Start the application:
```bash
docker-compose up -d
```

4. Access at http://localhost:3000

### Local Development

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` with:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

3. Start development server:
```bash
npm run dev
```

4. Open http://localhost:3000

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

## User Flows

### Staff - Order Flow

1. **Select Role**: Choose "Nhân viên" from landing page
2. **Select Table**: Click on empty table (green)
3. **Add Items**: 
   - Browse menu by category
   - Click items to add to cart
   - Adjust quantity with +/- buttons
   - Add notes for each item
4. **Submit Order**: Click "Gửi order" to create batch
5. **Add More**: Repeat steps 3-4 for additional orders
6. **Checkout**: 
   - Click "Thanh toán"
   - Select payment method (Cash/Transfer)
   - Choose total or partial payment
   - Complete transaction

### Staff - Table Merge

1. Click "Chế độ gộp bàn"
2. Select multiple occupied tables
3. Click "Gộp X bàn"
4. Tables are merged into a group
5. Checkout handles combined bill

### Admin - Menu Management

1. Select "Quản lý" from landing page
2. Click "Menu"
3. Filter by category (All/Food/Drink/Extra)
4. Add new item: Click "Thêm món mới"
5. Edit item: Click edit icon
6. Delete item: Click delete icon (soft delete)

### Admin - Reports

1. Select "Quản lý" → "Báo cáo"
2. Choose date range
3. View:
   - Total revenue
   - Number of orders
   - Average per order
   - Breakdown by payment method
   - Breakdown by item type
   - Top 10 selling items

## API Integration

All API calls are handled through service modules in `/services`:

```typescript
// Example: Opening a session
import { orderService } from '@/services/orders';

const session = await orderService.openSession(tableId, userId);
```

## Styling

Uses Tailwind CSS with custom color palette:

- **Primary**: Orange/Red tones for restaurant theme
- **Success**: Green for available tables
- **Warning**: Yellow for alerts
- **Error**: Red for occupied tables

## Components

### Reusable Components (Future)
- `TableCard` - Table display with status
- `MenuItemCard` - Menu item display
- `OrderItemList` - Ordered items list
- `CheckoutForm` - Payment form

## Build & Deploy

### Production Build

```bash
npm run build
npm start
```

### Docker Production

```bash
docker build -t food-order-frontend .
docker run -p 3000:3000 food-order-frontend
```

## Development Notes

### Mock User ID
Currently using a mock user ID for development:
```typescript
const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';
```

In production, implement proper authentication and get user ID from auth context.

### Type Safety
All API responses are typed with TypeScript interfaces in service files.

### Error Handling
Uses `react-hot-toast` for user-friendly error messages.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT
