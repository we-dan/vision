# CLAUDE.md - Göteborg Weather App Implementation Constraints

## Project Overview
A single-page, minimalist weather app for Gothenburg that prioritizes **speed** and **clarity** over feature completeness. Users should understand the weather within 5 seconds of opening the app.

## Core Requirements (Must Have)

### Performance
- **Page load < 2 seconds** (first paint)
- **Cached load < 500ms** (returning users)
- **SMHI API call < 3 seconds** (or show cached data)
- **Full interactivity < 5 seconds**
- **Bundle size < 150KB** (JS gzipped), **CSS+HTML < 50KB**

### Critical User Flows
1. **Morning Check** - Open app → see current weather in <5s → fatting decision
2. **Activity Planning** - Check next 24-48h wind/rain for outdoor activities
3. **Weekly Planning** - Check 7-day trend for business/event planning

### Design & UX
- **One page, no navigation** - Everything vertical scroll
- **All critical info above the fold** - Current weather visible without scrolling
- **Dark mode** - Toggle in settings, respect system preference
- **Mobile-first** - Responsive from 320px to 4K
- **Accessible** - WCAG 2.1 AA compliance (4.5:1 contrast, focus states, ARIA labels)

### Data & Functionality
- **Current weather** - Temperature, wind, precipitation, humidity, pressure
- **24-hour forecast** - Hourly data with temp, wind, precipitation probability
- **7-day forecast** - Min/max temps, conditions per day
- **Offline support** - Show cached data with "Offline" badge
- **Auto-refresh** - Every 30 minutes in background, manual refresh on demand
- **Settings** - Dark/light toggle, temperature units (C/F), wind units (m/s, km/h, mph)

## Architecture

### Technology Stack
- **Frontend:** React 19 + Vite 7 + TypeScript (strict mode)
- **Styling:** Tailwind CSS 4 + CSS variables
- **Storage:** IndexedDB (browser cache, 30-min TTL, 7-day max age)
- **API:** SMHI Open Data API (public, no auth)
- **Deploy:** Vercel or Netlify (static SPA)

### Key Coordinates
- **Gothenburg:** lat 57.7063, lon 11.9674

### Data Models (from specs)
```typescript
interface CurrentWeather {
  location: "Göteborg";
  temperature: number; // Celsius
  feelsLike: number;
  condition: WeatherCondition; // "sunny" | "cloudy" | "rainy" | etc
  description: string; // e.g., "Molnigt, lätt vind från väst"
  windSpeed: number; // m/s
  windDirection: string; // "N" | "NE" | "E" | ...
  precipitation: number; // mm
  humidity: number; // 0-100
  pressure: number; // hPa
  timestamp: ISO8601String;
}

interface HourlyForecast {
  time: ISO8601String;
  temperature: number;
  condition: WeatherCondition;
  windSpeed: number;
  precipitation: number;
  precipitationProbability: number; // 0-100
  humidity: number;
  pressure: number;
}

interface DailyForecast {
  date: string; // YYYY-MM-DD
  dayName: string; // "Idag", "Imorgon", "Tis 21 jan"
  tempMin: number;
  tempMax: number;
  condition: WeatherCondition;
  description: string;
  windSpeed: number;
  precipitation: number;
  precipitationProbability: number;
  humidity: number;
}
```

## Screen Layouts

### Section 1: Current Weather (Above fold, required)
- Large temperature (64px)
- Location name ("Göteborg")
- Weather icon + description
- One-row details: Wind | Humidity | Precipitation | Pressure
- "Updated X minutes ago" timestamp

### Section 2: 24-Hour Forecast
- Horizontal scroll or vertical list
- Per hour: Time + icon + temp + wind
- Click for expanded detail modal
- Min 24 hours, ideally 48

### Section 3: 7-Day Forecast
- Daily rows: Date + icon + min/max temp
- Compact, scannable format
- Click for expanded details

### Settings Modal
- Dark/light mode toggle
- Temperature unit selector (C/F)
- Wind speed unit selector (m/s, km/h, mph)
- About + credits
- Debug info (last sync, API status)

## Design System

### Colors
- **Primary Blue:** #0066CC (trust, SMHI alignment)
- **Primary Text:** #1A1A1A (light) / #F5F5F5 (dark)
- **Background:** #FFFFFF (light) / #0F0F0F (dark)
- **Success (Sunny):** #FFB81C
- **Warning (Cloudy):** #A0A0A0
- **Danger (Rain):** #4A90E2

### Typography
- **Font Stack:** -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif
- **H1 (Location):** 32px / 700 weight
- **H2 (Temperature):** 64px / 300 weight
- **H3 (Section Title):** 20px / 600 weight
- **Body:** 16px / 400 weight
- **Caption:** 12px / 400 weight

### Spacing (8px grid)
- xs: 4px | sm: 8px | md: 16px | lg: 24px | xl: 32px | 2xl: 48px

### Components
- **Cards:** 12px border-radius, 16px padding, subtle shadow
- **Buttons:** Primary blue, 8px radius, 12px vertical padding
- **Focus states:** 2px outline, 2px offset
- **Touch targets:** Min 44px × 44px

## Error Handling & Resilience

### Offline Scenarios
- **No internet, cache exists:** Show cached data + "Offline — updated at 14:32"
- **No internet, no cache:** Show friendly message + retry button
- **Back online:** Auto-sync, remove offline badge
- **Cache older than 7 days:** Delete and show "No data available"

### API Failures
- **SMHI 503:** Show cached data + "Retrying..." — retry every 60s for 10 min
- **Timeout (>5s):** Show cached data + "Connection slow"
- **Invalid JSON:** Log to error tracking, show cached data + error badge
- **Validation fails:** Use fallback values (missing temp = "-", missing wind = "0 m/s")

### States
- **Loading:** Skeleton loader (pulsing animation)
- **Success:** Smooth fade-in
- **Error:** Red badge with message + retry button
- **Empty:** "No data available" message

## Testing Strategy

### Unit Tests
- Data validation (temperature bounds, humidity %, pressure bounds)
- Wind direction conversion (degrees → compass)
- Weather condition mapping (SMHI codes → app conditions)
- Cache expiration logic (30-min TTL, 7-day max)
- Temperature unit conversion (C ↔ F)
- **Target:** 80%+ coverage for data layer

### Integration Tests
- Fetch → Parse → Validate → Cache → Render
- Offline scenario with cached data
- Cache expiration triggers refresh
- API failure → fallback to cache
- Manual refresh updates data

### E2E Tests
- Open app → see current weather → see 24h forecast → see 7-day forecast
- Offline mode: disable network → show cached data → re-enable → auto-sync
- Dark mode toggle works correctly
- Settings save and persist
- Error recovery: API fails → show cached data → retry succeeds → update UI

### Performance Checks
- Lighthouse CI (target: LCP <2.5s, FID <100ms, CLS <0.1)
- Test on 3G throttle (slow network)
- Test on low-end device (iPhone SE, Samsung A10)

### Accessibility
- axe-core automated checks (WCAG AA)
- Manual screen reader test (NVDA, VoiceOver)
- Contrast ratio 4.5:1+ for all text
- Focus states visible
- Semantic HTML (`<button>`, `<main>`, `<article>`)

## Implementation Roadmap

### Phase 1: MVP (Core Functionality)
1. ✓ Set up React + TypeScript + Tailwind
2. ✓ Build current weather component
3. ✓ Build 24-hour forecast component
4. ✓ Build 7-day forecast component
5. ✓ Integrate SMHI API
6. ✓ Implement IndexedDB caching
7. ✓ Add offline support
8. ✓ Error handling + loading states
9. ✓ Settings modal (dark mode + units)
10. ✓ Mobile responsive design
11. ✓ Performance optimization
12. ✓ Accessibility audit (axe-core)
13. ✓ End-to-end testing

### Phase 2: Polish (Pre-Launch)
- Animations & transitions
- Empty/error state design
- Settings persistence
- PWA manifest + service worker
- Detailed error messages
- Analytics integration (optional)

### Phase 3: Post-Launch
- Monitor with Real User Monitoring (RUM)
- Gather user feedback
- Bug fixes from production
- Plan for multi-city support

## Code Quality Standards

### React Best Practices
- Prefer Server Components where possible (if using Next.js)
- Use React 19 hooks (`useActionState`, `useOptimistic`, `use()`)
- Memoize expensive components with `React.memo()`
- Extract shared logic to custom hooks or utilities
- Avoid prop drilling; use context for theme/settings

### TypeScript
- Strict mode enabled
- No `any` types (use `unknown` + narrowing)
- Brand types for units (ISO8601String, TemperatureCelsius, etc)
- Exhaustive switch statements

### Code Style
- Const > let, never var
- camelCase for functions, PascalCase for components
- Early returns, small functions (<30 lines)
- Comments only for non-obvious logic
- No console.log in production code (use error boundary + Sentry)

### DRY Principle
- Extract repeated logic to utilities
- Don't copy-paste components (use props instead)
- Consolidate similar functions into shared files

### File Structure
```
src/
  components/
    weather/
      CurrentWeather.tsx
      HourlyForecast.tsx
      DailyForecast.tsx
    ui/
      Button.tsx
      Card.tsx
      Modal.tsx
    layout/
      Header.tsx
      Footer.tsx
      SettingsModal.tsx
  hooks/
    useWeatherData.ts
    useOfflineSupport.ts
    useSettings.ts
  utils/
    api.ts (SMHI API calls)
    cache.ts (IndexedDB operations)
    validation.ts (data validation)
    formatting.ts (temperature, wind units)
    weather-conditions.ts (icon mapping, descriptions)
  types/
    weather.ts
    settings.ts
  styles/
    variables.css
    global.css
  app.tsx
  main.tsx
```

## Deployment & Monitoring

### Pre-Launch Checklist
- ✓ Build passes with zero errors/warnings
- ✓ All critical flows tested (morning check, activity planning, weekly planning)
- ✓ Offline mode works with cached data
- ✓ Dark mode toggles correctly
- ✓ Responsive on mobile (320px), tablet (768px), desktop (1440px)
- ✓ WCAG 2.1 AA compliance verified (axe-core)
- ✓ No console errors in DevTools
- ✓ Lighthouse score > 90
- ✓ Performance budget met (<2s load, <150KB JS)

### Monitoring (Production)
- **Real User Monitoring:** Vercel Analytics or Google Analytics 4
- **Error Tracking:** Sentry (free tier)
- **Key Metrics:** LCP, FID, CLS, SMHI API response time, cache hit rate
- **Alerts:** SMHI API down, error rate >1%, LCP >3s

### Deployment Strategy
- Deploy to Vercel (or Netlify)
- Automatic deployment on git push to main
- GitHub Actions CI: lint → test → build → Lighthouse → deploy
- One-click rollback if issues detected

## Browser Support
- Chrome/Edge 111+
- Firefox 128+
- Safari 16.4+
- iOS Safari 16.4+
- Android Chrome latest

## Known Constraints & Out of Scope (V1)

### Out of Scope
- ✗ Multiple cities/locations
- ✗ Maps or radar visualization
- ✗ Air quality data
- ✗ Weather alerts/push notifications
- ✗ User accounts or authentication
- ✗ Weather history
- ✗ Premium features

### Browser Limitations
- No native binaries (Python, Go, etc.) — frontend-only
- Limited to browser APIs (Web Storage, IndexedDB, etc.)
- CORS restrictions when calling SMHI API directly (may need CORS proxy)

### SMHI API Limitations
- No authentication needed (public API)
- Rate limiting not documented but assume reasonable
- Forecast updates every 6 hours
- Historical data not available

---

## Success Criteria for V1 Launch

✓ Loads in <2 seconds
✓ All 3 critical flows work flawlessly
✓ Offline mode functional
✓ Dark mode works
✓ Zero console errors
✓ Responsive on mobile/tablet/desktop
✓ WCAG 2.1 AA compliant
✓ Performance budget met

**Owner:** Ally (AI Assistant)
**Last Updated:** 2026-01-19
**Status:** Implementation Starting
