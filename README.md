# StayEase

A polished, cross-platform hotel and stay booking app built with React Native, TypeScript, and Expo.

> Find a stay you'll actually look forward to.

---

## Screenshots

```
┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│   Home      │  │  Search     │  │  Detail     │  │  Booking    │
│             │  │             │  │             │  │             │
│ [ image ]   │  │ [ image ]   │  │ [ image ]   │  │ [ image ]   │
│             │  │             │  │             │  │             │
└─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘
```

_Drop real screenshots into `assets/screenshots/` and reference them here once the simulator is running._

---

## Features

- Curated home feed with featured stays, trending nearby, and tappable category pills (Hotels / Apartments / Villas / Cabins)
- Search experience with debounced query, price-range chips, and guest-count chips
- Property detail screen with hero image, amenities, host, and a sticky Book Now CTA
- Booking flow built on Formik + Yup: validated date inputs, guest stepper, live price summary (nights × price + service fee + taxes)
- Bookings dashboard split into Upcoming / Past segments, with cancellation and an empty state
- Profile screen with user card, trip stats, preference toggles (notifications, dark mode, email digest), and account links
- Snackbar confirmation when a booking is created
- Bottom-tab navigation with native-stack flows for Home and Search

## Tech stack

- **React Native** (Expo SDK 50, managed workflow)
- **TypeScript** with `strict: true`
- **React Navigation v6** — `@react-navigation/native-stack` and `@react-navigation/bottom-tabs`
- **Redux Toolkit** + `react-redux` for bookings and auth state
- **React Native Paper** for buttons, chips, switches, and snackbars
- **Formik + Yup** for the booking form
- **Axios** for the (mock) API client layer
- **date-fns** for all date math
- **@expo/vector-icons** (`MaterialCommunityIcons`) for iconography

## Architecture

```
src/
├── api/          Axios client + thin service wrappers around mock data
├── components/   Reusable UI primitives (PropertyCard, GuestStepper, PriceSummary, …)
├── data/         Mock property catalogue (12 real-looking stays)
├── navigation/   Root + tab navigators, fully typed against RootStackParamList
├── screens/      One screen per route, hooks-based
├── store/        Redux Toolkit slices (bookingsSlice, authSlice) and typed hooks
├── theme/        Color palette, spacing scale, typography, Paper theme
├── types/        Shared TypeScript types and navigation param lists
└── utils/        Pure helpers (currency, date parsing, price breakdown)
```

The API layer (`src/api/properties.ts`) is intentionally shaped like a real service — `fetchProperties`, `fetchPropertyById`, `searchProperties` — but resolves from a local mock with a small `delay()` so loading states are visible. Swap in a real backend by replacing the body of each function; nothing in the screens needs to change.

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Run the dev server
npx expo start

# Then press:
#   i  -> open iOS simulator
#   a  -> open Android emulator
#   w  -> open in the browser

# Type-check without emitting:
npm run tsc
```

You'll need Node 18+, the Expo CLI (`npx expo` works without a global install), and Xcode or Android Studio if you want to run native simulators.

## What this demonstrates

- **Cross-platform React Native** with a single codebase running on iOS, Android, and web via Expo
- **TypeScript discipline** — strict mode, typed navigation params, typed Redux hooks, no `any` in app code
- **Redux Toolkit** for predictable global state, including a prepared-action pattern for generated IDs
- **Navigation composition** — nested native-stacks inside bottom-tabs, with deep links between tab flows
- **Form validation** with Formik + Yup, including cross-field date validation
- **Theming** via a shared color/spacing/typography module that backs both StyleSheet usage and the Paper theme
- **API layer pattern** — a real Axios client with interceptors, sitting alongside swappable service functions
- **Mock data** structured to mirror a real backend response shape
- **Component composition** — small, focused presentational components reused across screens

---

Built by **Elvis H. Bogsangit Jr.** as a portfolio piece.
