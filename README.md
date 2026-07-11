# Amrut — Ayurvedic Super App

A production-ready React Native super app with three independent modules: **Consultation**, **Shop**, and **Health Records**. Built with React Native CLI, TypeScript, and a focus on architecture, scalability, offline-first behavior, and developer experience.

## Quick Start

```bash
# Install dependencies
npm install

# iOS (macOS only)
cd ios && bundle install && bundle exec pod install && cd ..
npm run ios

# Android
npm run android

# Run tests
npm test

# Start Metro bundler
npm start
```

## Folder Structure

```
src/
├── app/                          # Application shell
│   ├── App.tsx                   # Root component
│   ├── navigation/               # React Navigation setup
│   │   ├── RootNavigator.tsx     # Root stack + deep linking
│   │   ├── TabNavigator.tsx      # Bottom tabs
│   │   ├── ConsultationNavigator.tsx
│   │   ├── ShopNavigator.tsx
│   │   ├── HealthRecordsNavigator.tsx
│   │   └── types.ts              # Navigation type definitions
│   ├── providers/
│   │   └── AppProviders.tsx      # Global providers composition
│   └── screens/
│       └── SettingsScreen.tsx    # Theme & language settings
│
├── core/                         # Cross-cutting infrastructure
│   ├── api/
│   │   ├── client.ts             # API abstraction with retry/timeout
│   │   ├── mockServer.ts         # Mock API with 5K/20K/10K datasets
│   │   └── types.ts              # API error types
│   ├── config/
│   │   └── env.ts                # Environment configuration
│   ├── errors/
│   │   └── ErrorBoundary.tsx     # Global error boundary
│   ├── feature-flags/
│   │   └── featureFlags.ts       # Feature flag service
│   ├── i18n/                     # Localization (EN + HI)
│   ├── logging/
│   │   └── logger.ts             # Structured logging utility
│   ├── storage/
│   │   ├── storage.ts            # MMKV fast storage
│   │   └── secureStorage.ts      # Keychain secure storage
│   ├── sync/
│   │   ├── syncQueue.ts          # Offline action queue
│   │   └── syncManager.ts        # Auto-sync on reconnect
│   ├── theme/
│   │   ├── tokens.ts             # Design tokens
│   │   └── ThemeContext.tsx      # Theme + dark mode
│   └── toast/
│       ├── ToastContext.tsx      # Global toast system
│       └── ToastContainer.tsx
│
├── data/
│   └── generators/               # Seeded data generators
│       ├── doctors.ts            # 5,000 doctors
│       ├── products.ts           # 20,000 products
│       └── healthRecords.ts      # 10,000 health records
│
├── modules/                      # Feature modules (independent)
│   ├── consultation/
│   │   ├── hooks/useConsultation.ts
│   │   ├── screens/
│   │   └── store/bookingStore.ts
│   ├── shop/
│   │   ├── hooks/useShop.ts
│   │   ├── screens/
│   │   └── store/cartStore.ts
│   └── health-records/
│       ├── hooks/useHealthRecords.ts
│       └── screens/
│
├── shared/                       # Reusable across modules
│   ├── components/               # Design system components
│   ├── hooks/
│   └── utils/
│
└── __tests__/                    # Unit & integration tests
```

## Architectural Decisions

### Modular Monolith
Each feature module (`consultation`, `shop`, `health-records`) is self-contained with its own screens, hooks, and stores. Modules communicate only through shared infrastructure (`core/`, `shared/`) — never directly with each other. This allows teams to own modules independently.

### State Management: Zustand + TanStack Query
- **TanStack Query** — Server state, caching, pagination, offline cache persistence via AsyncStorage
- **Zustand** — Client state (cart, wishlist, bookings) with MMKV persistence
- This split avoids Redux boilerplate while keeping server and client concerns separate

### API Abstraction Layer
`core/api/client.ts` provides a single entry point for all network requests with:
- Configurable timeouts
- Network connectivity checks
- Simulated failures (dev/staging)
- Session expiration handling
- Invalid JSON / empty response handling

The mock server (`mockServer.ts`) uses **seeded generators** — data is created on-demand by index, not pre-loaded into memory. This supports 5K doctors, 20K products, and 10K records without memory pressure.

## Performance Optimizations

| Technique | Where Applied |
|-----------|---------------|
| **FlashList** virtualized rendering | Doctor list, product grid, health timeline, cart |
| **React.memo** | All list item components, shared UI |
| **useMemo / useCallback** | Filter computations, render callbacks |
| **Infinite scroll pagination** | Doctors (20/page), products (20/page) |
| **Seeded lazy generation** | Data created by index, not bulk-loaded |
| **TanStack Query caching** | 5-min stale time, 24hr garbage collection |
| **MMKV storage** | Sub-millisecond reads for cart/bookings |

## Offline Strategy

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  User Action │────▶│ Online?      │────▶│ API Request │
└─────────────┘     └──────┬───────┘     └─────────────┘
                           │ No
                    ┌──────▼───────┐
                    │ Local Store  │  (MMKV / Zustand)
                    │ + Sync Queue │
                    └──────┬───────┘
                           │ Network restored
                    ┌──────▼───────┐
                    │ Auto Sync    │  (retry up to 3x)
                    └──────────────┘
```

- **Cached API responses** — TanStack Query persisted to AsyncStorage
- **Offline cart** — Zustand + MMKV, always available
- **Offline bookings** — Queued in sync queue, auto-synced on reconnect
- **Offline banner** — Visual indicator when network is unavailable

## Reliability

The API client handles:
- Slow network (configurable delay in dev)
- API timeouts (AbortController)
- Random failures (5% in dev, configurable)
- Empty responses
- Invalid JSON
- Session expiration (401)
- Partial responses

## Bonus Features Implemented

1. **Feature Flags** — `core/feature-flags/` with local + remote config support
2. **Deep Linking** — `amrut://` and `https://amrut.app` URL schemes
3. **Localization** — English + Hindi via i18next
4. **Secure Local Storage** — Keychain abstraction for sensitive data

## Testing

```bash
npm test
```

| Test File | Coverage |
|-----------|----------|
| `utils.test.ts` | Format utilities, data generators, sorting |
| `useDebounce.test.ts` | Custom hook behavior |
| `cartStore.test.ts` | Cart business logic (add, update, total) |
| `e2e-shop-flow.test.ts` | Full shop → cart → checkout flow |

## Trade-offs

| Decision | Trade-off |
|----------|-----------|
| Mock API over real backend | Faster development; swap `mockHandler` for real fetch |
| MMKV over AsyncStorage for hot data | Requires native linking; much faster reads |
| FlashList over FlatList | Extra dependency; significantly better perf at scale |
| Seeded generators vs pre-built JSON | Deterministic but not "real" data; no file bloat |
| Zustand over Redux Toolkit | Less ecosystem tooling; far less boilerplate |

## Future Improvements

- [ ] Real backend integration (replace mock handler)
- [ ] Push notification handling
- [ ] Biometric authentication for health records
- [ ] Performance monitoring (Firebase/ Sentry integration)
- [ ] Background sync with WorkManager (Android) / BGTaskScheduler (iOS)
- [ ] Image caching for product thumbnails
- [ ] E2E tests with Detox or Maestro
- [ ] CI/CD pipeline with GitHub Actions

## Tech Stack

- React Native 0.86 (CLI)
- TypeScript
- React Navigation 7
- TanStack Query 5
- Zustand 5
- FlashList
- MMKV
- i18next
- Jest

## Deep Links

| URL | Screen |
|-----|--------|
| `amrut://doctor/doc-42` | Doctor Detail |
| `amrut://product/prod-100` | Product Detail |
| `amrut://cart` | Cart |
| `amrut://bookings` | Upcoming Consultations |
| `amrut://records` | Health Records |
| `amrut://settings` | Settings |

## License

Private — All rights reserved.
