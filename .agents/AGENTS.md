# Biswas Battery House Shop Management - Agent Rules & Guidelines

## 1. Project Overview
- **Business Name**: Biswas Battery House (বিশ্বাস ব্যাটারী হাউস)
- **Domain**: Battery retail & wholesale Shop Management system specializing in Easy Bike, Mishuk, and IPS batteries.
- **Tech Stack**: Next.js 14+ (App Router), MongoDB + Mongoose, Tailwind CSS, Lucide React.

## 2. Brand & UI Design Tokens
- **Primary Green**: `#16a34a` (`green-600`) to `#15803d` (`green-700`) - Core brand color.
- **Accent / Eco Green**: `#84cc16` (`lime-500`) - Highlights, active badges, stock status indicators.
- **Backgrounds**: `#ffffff` (White) and `#f8fafc` (`slate-50`) for modern, high-contrast operational UI.
- **Text & Contrast**: `#0f172a` (`slate-900`) primary text for maximum legibility in retail/warehouse settings.
- **Borders & Radii**: `rounded-lg` or `rounded-md` with subtle `border-slate-200` borders.
- **Full Width Layout**: All pages MUST use full-width containers (`w-full`). Do NOT apply `max-w-7xl`, `max-w-5xl`, or `mx-auto` width constraints to the main app layout.

## 3. Page Header Hero Banner Rule
All main pages MUST feature a dark-gradient Hero Banner at the top with the following elements:
1. **Top Badge**: Green Pill (`বিশ্বাস ব্যাটারী হাউস`) + Module Subtitle (`• Subtitle`)
2. **Page Title**: `<h1>` in `text-2xl font-extrabold tracking-tight text-white`
3. **Description**: `text-sm text-slate-300 mt-1`
4. **Action Controls**: Refresh button (`RefreshCw`) + Primary CTA button
5. **Distinct Module Color Themes**:
   - **Dashboard**: `bg-gradient-to-r from-emerald-900 via-brand-800 to-slate-950` (Rich Emerald Brand Green)
   - **Inventory**: `bg-gradient-to-r from-emerald-900 via-brand-800 to-slate-950` (Rich Emerald Brand Green)
   - **Sales / Memos**: `bg-gradient-to-r from-teal-950 via-slate-900 to-emerald-950` (Teal-Emerald Theme)
   - **Customers**: `bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950` (Blue Accent Theme)
   - **Expenses**: `bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900` (Rose Accent Theme)
   - **Warranty**: `bg-gradient-to-r from-slate-900 via-slate-800 to-purple-950` (Purple Accent Theme)
   - **Settings**: `bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950` (Amber Accent Theme)

## 4. Slide-over Side Drawer Panel Rule (Modals)
All modal dialogs (Add/Edit Product, Customer, Expense, Sale Memo) MUST be designed as **Right Slide-Over Side Drawer Panels**:
- **React Portal Mounting**: Must use `createPortal(..., document.body)` to attach directly to `document.body` (z-index `z-[9999]`), bypassing any parent container CSS stacking context (`transition-all` / `transform`) so that the backdrop overlay covers 100% of the screen from top `0` with zero gap.
- **Background Body Scroll Lock**: Must apply `document.body.style.overflow = 'hidden'` when open, and restore `document.body.style.overflow = 'unset'` on unmount/close.
- **Full Width Form Fields**: All form input fields within the drawer panel MUST be 100% full width (`w-full` stacked single-column layout).
- **Drawer Container**: `relative z-10 w-full max-w-md sm:max-w-lg h-full bg-white shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-300`
- **Scrollable Form Content**: `flex-1 overflow-y-auto p-6 space-y-4`
- **Sticky Action Footer**: `p-4 px-6 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0`
- Centered floating pop-up dialogs are strictly prohibited.

## 5. Database Schema Rules (Mongoose)
- **Product Schema**:
  - `name`: String, required
  - `brand`: String, required, default `'Great Wall Power'`
  - `category`: Enum `['Easy Bike', 'Mishuk', 'IPS']`, required
  - `buyingPrice`: Number, required
  - `sellingPrice`: Number, required
  - `stockQuantity`: Number, required, min 0
  - `warrantyMonths`: Number, default 6
  - `timestamps`: true

- **Customer Schema**:
  - `name`: String, required
  - `phone`: String, required, unique
  - `address`: String
  - `customerType`: Enum `['Garage Owner', 'Driver', 'Retail']`, default `'Driver'`
  - `totalDue`: Number, default 0
  - `timestamps`: true

- **Invoice Schema**:
  - `invoiceNumber`: String, required, unique
  - `customer`: ObjectId ref `'Customer'`
  - `products`: Array of `{ product: ObjectId ref 'Product', serialNumber: String, quantity: Number, unitPrice: Number }`
  - `totalAmount`: Number
  - `paidAmount`: Number
  - `dueAmount`: Number
  - `paymentMethod`: Enum `['Cash', 'Bkash', 'Nagad', 'Bank']`
  - `warrantyEndDate`: Date
  - `timestamps`: true

- **Expense Schema**:
  - `title`: String, required
  - `amount`: Number, required, min 0
  - `category`: Enum `['Rent', 'Utilities', 'Salary', 'Transport', 'Tea/Refreshment', 'Maintenance', 'Other']`, default `'Other'`
  - `date`: Date, default `Date.now`
  - `notes`: String
  - `timestamps`: true

## 6. API & Code Formatting Rules
- Always use async/await and standard `NextResponse.json()` error handling.
- Ensure Mongoose models handle Next.js hot-reloading (`mongoose.models.Product || mongoose.model('Product', ProductSchema)`).
- Document code with helpful Bengali and English inline comments where relevant for business clarity.

## 7. Development Phase Build Policy
- **No Automatic Build Rule**: Do NOT run `npm run build` automatically during the development phase. When build verification is required, advise the user to run `npm run build` manually or ask for explicit confirmation.
