# DESIGN - Göteborg Weather App
## Introduction
The design of the Göteborg Weather App focuses on simplicity, clarity, and speed, ensuring that users can quickly access the weather information they need. This document outlines the visual design, layout, and interaction principles for the app.

## Color Palette
The color palette is designed to be clean, modern, and accessible. The primary colors are:

* **Primary Blue:** `#0066CC` (trust, sky, SMHI brand alignment)
* **Primary Text:** `#1A1A1A` (dark gray, readable)
* **Background:** `#FFFFFF` (light mode) / `#0F0F0F` (dark mode)

Semantic colors are used to convey meaning:

* **Success (Sunny):** `#FFB81C` (warm yellow, sunshine)
* **Warning (Cloudy):** `#A0A0A0` (neutral gray)
* **Danger (Rain):** `#4A90E2` (rain blue)
* **Snow/Ice:** `#E8F4F8` (light cyan tint)

## Typography
The font stack is designed for speed and native feel:

* **Primary Font:** `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif`

The type scale is as follows:

| Role | Size | Weight | Line Height | Usage |
|------|------|--------|-------------|-------|
| **H1 (Location)** | 32px | 700 | 1.2 | "Göteborg" |
| **H2 (Temperature)** | 64px | 300 | 1.1 | "7°C" |
| **H3 (Section Title)** | 20px | 600 | 1.3 | "Nästa 24 timmar" |
| **Body (Description)** | 16px | 400 | 1.5 | "Molnigt, lätt vind" |
| **Body Small (Meta)** | 14px | 400 | 1.4 | "Uppdaterad för 2 min sedan" |
| **Caption (Timestamp)** | 12px | 400 | 1.3 | Hour labels, units |

## Spacing System
The spacing system is based on an 8px grid for consistency:

| Token | Value | Usage |
|-------|-------|-------|
| `xs` | 4px | Tight spacing (icon padding) |
| `sm` | 8px | Small gaps (between elements) |
| `md` | 16px | Standard spacing (card padding) |
| `lg` | 24px | Large sections (vertical spacing) |
| `xl` | 32px | Section separation |
| `2xl` | 48px | Major layout gaps |

## Component Library
The component library includes:

### 1. Weather Card (Current)
```
┌─────────────────────────────────┐
│ Göteborg                         │
│                          🌤️ 7°C  │
│ Molnigt, lätt vind              │
├─────────────────────────────────┤
│ 💨4m/s | 💧72% | 🌧️0mm | 🔽1012 │
│ Uppdaterad för 2 min sedan      │
└─────────────────────────────────┘
```
* **Background:** White (light) / `#1A1A1A` (dark)
* **Border:** `1px solid #E0E0E0` (light) / `1px solid #333` (dark)
* **Border Radius:** 12px
* **Padding:** 16px (md)
* **Box Shadow:** `0 2px 8px rgba(0,0,0,0.08)` (light) / `0 2px 8px rgba(0,0,0,0.4)` (dark)

### 2. Hourly Forecast Card
```
┌──────────────┐
│   10:00      │
│      🌤️      │
│      7°C     │
│   💨4 m/s    │
└──────────────┘
```
* **Width:** ~70px (mobile) / flexible (desktop)
* **Background:** Slightly tinted (light: `#F9F9F9`, dark: `#262626`)
* **Border Radius:** 8px
* **Padding:** 12px
* **Hover:** Slight scale (1.05) + shadow deepens

### 3. Daily Forecast Row
```
Idag        🌤️  4°C — 9°C
```
* **Layout:** Flex row, space-between
* **Background:** Transparent (can alternate rows with `#F5F5F5` for rhythm)
* **Padding:** 12px vertical, 16px horizontal
* **Border-bottom:** `1px solid #E8E8E8` (light) / `1px solid #333` (dark)

### 4. Icon Set
* **Source:** Use simple, recognizable SVG icons
* **Size:** 32px (current weather), 24px (hourly), 20px (details)
* **Fill:** Match semantic colors
* **Animation:** None (keep loading fast)

### 5. Loading State (Skeleton)
```
┌─────────────────────────────────┐
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│                        ░░░░░░░░░ │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
├─────────────────────────────────┤
│ ░░░░░░ ░░░░░░ ░░░░░░ ░░░░░░     │
└─────────────────────────────────┘
```
* **Skeleton Color:** `#E8E8E8` (light) / `#2A2A2A` (dark)
* **Animation:** Pulse effect (opacity 0.6 → 1.0 → 0.6, 1.5s loop)

### 6. Buttons

**Primary Button (Refresh):**
* **Background:** `#0066CC`
* **Text:** White, 16px semibold
* **Padding:** 12px 24px
* **Border Radius:** 8px
* **Hover:** `#0052A3` (darker)
* **Active:** `#003D7A` (even darker)

**Secondary Button (Settings):**
* **Background:** Transparent
* **Border:** `1px solid #0066CC`
* **Text:** `#0066CC`
* **Padding:** 10px 20px
* **Hover:** Background `#F0F6FF`

### 7. Status Badge
```
🔴 Offline — Visar senaste data från 14:32
```
* **Background:** `#FFE8E8` (light red tint)
* **Text:** `#C0392B` (red)
* **Border-left:** 4px solid `#C0392B`
* **Padding:** 12px 16px
* **Border Radius:** 4px
* **Icon:** 16px

## Layout Grid & Responsive
The layout grid is based on a mobile-first approach:

* **Mobile (320px - 640px):**
	+ **Main padding:** 16px (md)
	+ **Container width:** 100% - 32px (16px each side)
	+ **Hourly cards:** Horizontal scroll container
* **Tablet (641px - 1024px):**
	+ **Main padding:** 24px (lg)
	+ **Container width:** 90% max-width 800px
	+ **Hourly cards:** Vertical list or grid
* **Desktop (1025px+):**
	+ **Main padding:** 32px (xl)
	+ **Container width:** max-width 900px, centered
	+ **Hourly cards:** Grid (3-4 columns)

## Motion & Transitions
The motion and transitions are designed to be smooth and subtle:

* **Default transition:** 200ms ease-out (smooth but snappy)
* **Page load:** Fade-in over 300ms
* **Refresh spin:** 1s linear infinite (while loading)
* **Hover effects:** Scale 1.02 + shadow, 150ms ease-out
* **Modal/drawer slide:** 250ms ease-out from right/bottom

## Dark Mode Implementation
The dark mode is implemented using CSS variables:

```css
:root {
  --bg-primary: #FFFFFF;
  --bg-secondary: #F5F5F5;
  --text-primary: #1A1A1A;
  --color-primary: #0066CC;
  --icon-sunny: #FFB81C;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg-primary: #0F0F0F;
    --bg-secondary: #1A1A1A;
    --text-primary: #F5F5F5;
    --color-primary: #66B3FF;
    --icon-sunny: #FFD633;
  }
}

body {
  background-color: var(--bg-primary);
  color: var(--text-primary);
}
```

## Accessibility Compliance
The design is designed to meet accessibility standards:

* **Contrast Ratios:** All text/background ≥ 4.5:1 (AA standard)
* **Focus States:** Clear 2px outline on all interactive elements
* **Touch Targets:** Minimum 44px × 44px
* **Icon + Text:** Every icon paired with visible text
* **Semantic HTML:** `<button>`, `<main>`, `<header>`, etc.
* **ARIA Labels:** `aria-label` for icon buttons, `aria-live` for updates