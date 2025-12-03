# Dashboard Design System

## Overview
This document outlines the unified visual design system used across all dashboard tabs (Admin, Patient, Hospital) to ensure a cohesive and professional user experience.

## Design Principles
1. **Consistency**: All dashboards use the same visual language
2. **Professional**: Premium healthcare software appearance
3. **Accessibility**: Clear contrast and readable typography
4. **Responsive**: Works seamlessly across all device sizes

## Color System

### Primary Colors
- **Primary**: `#11766e` (Teal) - Main brand color
- **Primary Light**: `#14b8a6` - Hover states, accents
- **Primary Dark**: `#0d5d56` - Active states, emphasis
- **Primary Hover**: `#0f6b63` - Interactive hover

### Card Colors
- **Card Background**: `#ffffff` (White)
- **Card Border**: `rgba(17, 118, 110, 0.1)` - Subtle border
- **Card Hover Border**: `rgba(17, 118, 110, 0.2)` - Interactive state
- **Card Shadow**: `0 1px 3px rgba(0, 0, 0, 0.05)` - Default shadow
- **Card Hover Shadow**: `0 2px 6px rgba(0, 0, 0, 0.08)` - Hover shadow

## Typography

### Font Sizes
- **Heading 1**: `1.75rem` (28px) - Page titles
- **Heading 2**: `1.25rem` (20px) - Section titles
- **Heading 3**: `1rem` (16px) - Subsection titles
- **Body**: `0.875rem` (14px) - Body text
- **Small**: `0.75rem` (12px) - Labels, captions
- **Tiny**: `0.6875rem` (11px) - Badges, metadata

### Font Weights
- **Normal**: `400`
- **Medium**: `500`
- **Semibold**: `600`
- **Bold**: `700`

## Spacing Scale

Consistent spacing using multiples of 4px:
- **XS**: `0.25rem` (4px)
- **SM**: `0.5rem` (8px)
- **MD**: `0.75rem` (12px)
- **Base**: `1rem` (16px)
- **LG**: `1.25rem` (20px)
- **XL**: `1.5rem` (24px)
- **2XL**: `2rem` (32px)

### Card Padding
- **Small**: `0.75rem 1rem` (12px 16px)
- **Medium**: `1rem 1.25rem` (16px 20px)
- **Large**: `1.25rem 1.5rem` (20px 24px)

## Border Radius
- **Small**: `6px` - Buttons, inputs
- **Medium**: `8px` - Cards, containers
- **Large**: `12px` - Large containers

## Components

### Cards
All cards follow this pattern:
```css
- Background: White
- Border: 1px solid rgba(17, 118, 110, 0.1)
- Border Radius: 8px
- Padding: 1rem 1.25rem
- Shadow: 0 1px 3px rgba(0, 0, 0, 0.05)
- Transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1)
```

**Hover State:**
- Border: `rgba(17, 118, 110, 0.2)`
- Shadow: `0 2px 6px rgba(0, 0, 0, 0.08)`
- Transform: `translateY(-1px)`

### Buttons

#### Primary Button
```css
- Background: #11766e
- Color: White
- Padding: 0.625rem 1.25rem
- Border Radius: 6px
- Font Size: 0.875rem
- Font Weight: 500
- Transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1)
```

**Hover:**
- Background: #0f6b63
- Transform: translateY(-1px)
- Shadow: 0 2px 6px rgba(0, 0, 0, 0.08)

#### Secondary Button
```css
- Background: White
- Color: #11766e
- Border: 1px solid rgba(17, 118, 110, 0.15)
- Padding: 0.625rem 1.25rem
- Border Radius: 6px
```

**Hover:**
- Background: var(--color-gray-50)
- Border Color: #11766e

### Form Inputs
```css
- Padding: 0.625rem 1rem
- Border: 1px solid rgba(17, 118, 110, 0.15)
- Border Radius: 6px
- Font Size: 0.875rem
- Background: White
```

**Focus:**
- Border: 1px solid #11766e
- Shadow: 0 0 0 3px rgba(17, 118, 110, 0.1)

### Tables
```css
- Header Background: var(--color-gray-50)
- Header Padding: 1rem 1.25rem
- Header Font Size: 0.75rem
- Header Font Weight: 600
- Header Text Transform: uppercase
- Header Border: 1px solid rgba(17, 118, 110, 0.1)
- Cell Padding: 1rem 1.25rem
- Cell Font Size: 0.875rem
- Row Hover: var(--color-gray-50)
```

### Icons
- **XS**: `14px` - Inline icons
- **SM**: `16px` - Small buttons
- **MD**: `20px` - Standard buttons
- **LG**: `24px` - Large buttons
- **XL**: `32px` - Feature icons

## Transitions

All interactive elements use consistent transitions:
- **Fast**: `150ms cubic-bezier(0.4, 0, 0.2, 1)`
- **Base**: `200ms cubic-bezier(0.4, 0, 0.2, 1)`
- **Slow**: `300ms cubic-bezier(0.4, 0, 0.2, 1)`

## Grid System

### Stats Grid
- Gap: `1rem` (16px)
- Min Column Width: `200px`
- Responsive: Auto-fit columns

### Widget Grid
- Gap: `1rem` (16px)
- Min Column Width: `280px`
- Responsive: Auto-fill columns

## Micro-interactions

### Hover Effects
- Cards: Slight lift (`translateY(-1px)`) with shadow increase
- Buttons: Lift with shadow, color change
- Links: Color transition to primary

### Active States
- Buttons: Slight press down effect
- Cards: Border color intensifies

### Focus States
- Inputs: Blue ring (`0 0 0 3px rgba(17, 118, 110, 0.1)`)
- Buttons: Outline with primary color

## Implementation

### CSS Variables
All design tokens are defined in `src/styles/dashboard-design-system.css` and imported in `src/app/globals.css`.

### Usage
Components should use CSS variables and shared classes:
- `.dashboardCard` - For card containers
- `.dashboardButtonPrimary` - For primary actions
- `.dashboardButtonSecondary` - For secondary actions
- `.dashboardInput` - For form inputs
- `.dashboardHeading1/2/3` - For typography

## Consistency Checklist

When adding new dashboard components, ensure:
- [ ] Uses design system colors (`--dashboard-primary`, etc.)
- [ ] Uses consistent spacing scale
- [ ] Uses standard border radius (6px/8px)
- [ ] Includes hover states with transitions
- [ ] Uses consistent typography sizes
- [ ] Follows card styling pattern
- [ ] Includes focus states for accessibility
- [ ] Responsive across breakpoints

## Files Updated

1. `src/styles/dashboard-design-system.css` - Design system tokens
2. `src/app/globals.css` - Imports design system
3. `src/components/dashboard/DashboardLayout.module.css` - Layout consistency
4. `src/components/dashboard/StatCard.module.css` - Already consistent
5. `src/components/dashboard/WidgetWrapper.module.css` - Already consistent
6. `src/app/admin/admin-shared.module.css` - Admin components
7. `src/app/patient/dashboard/dashboard.module.css` - Patient dashboard
8. `src/app/hospital/dashboard/page.tsx` - Hospital dashboard (uses StatCard)

