# Theme System Implementation Guide

## ✅ Completed Updates

### Core Theme System
- ✅ `src/hooks/useTheme.ts` - Theme hook with localStorage persistence
- ✅ `src/app/components/ThemeProvider.tsx` - React context provider  
- ✅ `src/app/components/ThemeToggle.tsx` - Sun/Moon toggle button (3 variants)
- ✅ `src/app/globals.css` - CSS variables for light/dark modes
- ✅ `src/app/layout.tsx` - Root layout with ThemeProvider

### Layouts Updated
- ✅ `src/app/dashboard/layout.tsx` - Full theme support with toggle in header
- ✅ `src/app/admin/layout.tsx` - Full theme support with toggle in sidebar
- ✅ `src/app/hotels/[hotelId]/layout.tsx` - Full theme support with toggle

### Pages Updated
- ✅ `src/app/page.tsx` - Landing page with theme toggle in nav
- ✅ `src/app/login/page.tsx` - Login page with theme toggle
- ✅ `src/app/register/page.tsx` - Register page with theme toggle
- ✅ `src/app/dashboard/page.tsx` - Dashboard home with theme colors
- ✅ `src/app/admin/page.tsx` - Admin dashboard (already had good theme support)
- ✅ `src/app/components/DeleteButton.tsx` - Theme-aware delete button

---

## 📋 Pattern for Updating Remaining Pages

### Step 1: Add ThemeToggle Import
```typescript
import { ThemeToggle } from '@/app/components/ThemeToggle';
```

### Step 2: Update Main Container Colors

**Before:**
```tsx
<div className="bg-black">
<div className="bg-slate-900">
<div className="text-white">
<div className="border-slate-800">
```

**After:**
```tsx
<div className="bg-slate-50 dark:bg-black theme-transition">
<div className="bg-white dark:bg-slate-900 theme-transition">
<div className="text-slate-900 dark:text-white">
<div className="border-slate-200 dark:border-slate-800">
```

### Step 3: Update Text Colors

| Old | New |
|-----|-----|
| `text-white` | `text-slate-900 dark:text-white` |
| `text-slate-400` | `text-slate-500 dark:text-slate-400` |
| `text-slate-300` | `text-slate-600 dark:text-slate-300` |
| `text-green-400` | `text-green-600 dark:text-green-400` |
| `text-red-400` | `text-red-600 dark:text-red-400` |

### Step 4: Update Background Colors

| Old | New |
|-----|-----|
| `bg-black/50` | `bg-white/50 dark:bg-black/50` |
| `bg-slate-900/50` | `bg-slate-100 dark:bg-slate-900/50` |
| `hover:bg-slate-800` | `hover:bg-slate-100 dark:hover:bg-slate-800` |
| `bg-red-500/10` | `bg-red-50 dark:bg-red-900/10` |

### Step 5: Update Border Colors

| Old | New |
|-----|-----|
| `border-slate-800` | `border-slate-200 dark:border-slate-800` |
| `border-slate-700` | `border-slate-300 dark:border-slate-700` |

### Step 6: Add ThemeToggle to Header/Toolbar

```tsx
<div className="flex items-center gap-4">
  {/* ... other header items ... */}
  <ThemeToggle variant="compact" />
</div>
```

---

## 🎨 Color Palette Reference

### Light Mode
- Background: `bg-slate-50` (very light gray-blue)
- Cards: `bg-white`
- Text: `text-slate-900` (dark slate)
- Secondary Text: `text-slate-500`
- Borders: `border-slate-200`

### Dark Mode
- Background: `bg-black` or `bg-gradient-to-br from-slate-950 via-gray-900 to-gray-950`
- Cards: `bg-slate-900` or `bg-black/50` with backdrop blur
- Text: `text-white`
- Secondary Text: `text-slate-400`
- Borders: `border-slate-800`

### Brand Colors (Keep in Both Modes)
- Primary Gradient: `from-blue-500 to-purple-500`
- Success: `text-green-600 dark:text-green-400`
- Error: `text-red-600 dark:text-red-400`
- Warning: `text-yellow-600 dark:text-yellow-400`

---

## 📁 Files Still Needing Updates

### Admin Pages
- [ ] `src/app/admin/users/page.tsx`
- [ ] `src/app/admin/hotels/page.tsx`
- [ ] `src/app/admin/hotels/[hotelId]/page.tsx`
- [ ] `src/app/admin/demos/page.tsx`
- [ ] `src/app/admin/plans/page.tsx`
- [ ] `src/app/admin/subscriptions/page.tsx`
- [ ] `src/app/admin/devices/page.tsx`
- [ ] `src/app/admin/updates/page.tsx`

### Dashboard Pages
- [ ] `src/app/dashboard/hotels/page.tsx` (partially updated)
- [ ] `src/app/dashboard/staff/page.tsx`
- [ ] `src/app/dashboard/reports/page.tsx`
- [ ] `src/app/dashboard/billing/page.tsx`
- [ ] `src/app/dashboard/settings/page.tsx`

### Hotel Pages
- [ ] `src/app/hotels/[hotelId]/page.tsx`
- [ ] `src/app/hotels/[hotelId]/menu/page.tsx`
- [ ] `src/app/hotels/[hotelId]/staff/page.tsx`
- [ ] `src/app/hotels/[hotelId]/floors/page.tsx`
- [ ] `src/app/hotels/[hotelId]/crm/page.tsx`
- [ ] `src/app/hotels/[hotelId]/orders/page.tsx`
- [ ] `src/app/hotels/[hotelId]/expenses/page.tsx`
- [ ] `src/app/hotels/[hotelId]/reports/page.tsx`
- [ ] `src/app/hotels/[hotelId]/license/page.tsx`
- [ ] `src/app/hotels/[hotelId]/settings/page.tsx`
- [ ] `src/app/hotels/[hotelId]/settings/general/page.tsx`
- [ ] `src/app/hotels/[hotelId]/settings/discounts/page.tsx`
- [ ] `src/app/hotels/[hotelId]/settings/taxes/page.tsx`
- [ ] `src/app/hotels/[hotelId]/settings/printer/page.tsx`
- [ ] `src/app/hotels/[hotelId]/settings/compliance/page.tsx`

### Components
- [ ] `src/app/components/HotelSettingModal.tsx`
- [ ] `src/app/components/ui/animatedBackground.tsx`
- [ ] `src/app/admin/components/SetExpiryModal.tsx`
- [ ] `src/app/admin/hotels/[hotelId]/MenuManager.tsx`
- [ ] `src/app/admin/hotels/[hotelId]/StaffManager.tsx`

---

## 🔍 Quick Find & Replace

### Find these patterns in files:
```
bg-black → bg-slate-50 dark:bg-black
bg-slate-900 → bg-white dark:bg-slate-900  
text-white → text-slate-900 dark:text-white
text-slate-400 → text-slate-500 dark:text-slate-400
border-slate-800 → border-slate-200 dark:border-slate-800
hover:bg-slate-800 → hover:bg-slate-100 dark:hover:bg-slate-800
```

---

## ✅ Testing Checklist

After updating each page:

1. **Light Mode Test:**
   - [ ] All text is readable
   - [ ] Cards are visible with proper contrast
   - [ ] Borders are visible
   - [ ] Hover states work
   - [ ] Buttons are clickable

2. **Dark Mode Test:**
   - [ ] All text is readable
   - [ ] Cards blend with background appropriately
   - [ ] Borders are visible but subtle
   - [ ] Hover states work
   - [ ] Brand colors pop

3. **Theme Toggle Test:**
   - [ ] Toggle button appears in correct location
   - [ ] Smooth 300ms transition between modes
   - [ ] Preference persists after refresh
   - [ ] No flash of unstyled content

---

## 🎯 Priority Order

1. **High Priority** (Core user flows):
   - Dashboard pages
   - Hotel overview pages
   - Menu management
   - Orders page

2. **Medium Priority** (Admin functions):
   - Admin users/hotels pages
   - Staff management
   - Settings pages

3. **Lower Priority** (Less frequently used):
   - Reports pages
   - Compliance pages
   - Device management

---

## 📝 Notes

- Always add `theme-transition` class to elements that change color
- Use `dark:` prefix for dark mode specific styles
- Keep brand gradients (`from-blue-500 to-purple-500`) consistent
- Test both mobile and desktop views
- Ensure all interactive elements have visible hover states in both modes

---

**Last Updated:** March 9, 2026
**Status:** Core system complete, updating remaining pages in progress
