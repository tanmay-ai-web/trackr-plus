# Trackr+ 📊

**A subscription management app built with React Native (Expo) for hackathons.**

---

## 🚀 Quick Start

```bash
# 1. Navigate into the project
cd trackr-plus

# 2. Install dependencies
npm install

# 3. Start the Expo dev server
npx expo start
```

Then press:
- `i` — open iOS Simulator
- `a` — open Android Emulator
- Scan QR code with **Expo Go** app on your phone

---

## 📁 Project Structure

```
trackr-plus/
├── App.js                        # Root: providers + navigation
├── app.json                      # Expo config
│
├── theme/
│   ├── theme.js                  # Color definitions (light & dark)
│   └── ThemeContext.js           # Global theme state + toggle
│
├── screens/
│   ├── HomeScreen.js             # Dashboard with stats + subscription list
│   ├── ScanScreen.js             # Fake smart scan feature
│   ├── AddSubscriptionScreen.js  # Form to add subscriptions
│   ├── InsightsScreen.js         # Analytics + charts
│   └── SettingsScreen.js         # Dark mode toggle + preferences
│
├── components/
│   ├── SubscriptionCard.js       # Reusable subscription card
│   ├── AlertBanner.js            # Billing alert banner
│   └── StatCard.js               # Small stat display card
│
├── data/
│   └── mockData.js               # Preloaded & scanned subscriptions
│
└── utils/
    ├── helpers.js                 # Formatting & calculation helpers
    └── SubscriptionContext.js     # Global subscription state
```

---

## ✨ Features

### 🏠 Home (Dashboard)
- Total monthly spend displayed prominently
- Billing alerts ("Netflix renews tomorrow")
- Subscription cards with name, price, next billing
- Category spend stats

### 📡 Scan Screen
- Simulates SMS/bank detection
- Animated scanning with progress + log messages
- Auto-adds detected subscriptions

### ➕ Add Subscription
- Full form with name, price, billing cycle, date, category
- Live preview card updates as you type
- Icon & color picker

### 📊 Insights
- Monthly trend bar chart (6 months)
- Category breakdown with progress bars
- Top spend ranking
- Annual projection card

### ⚙️ Settings
- Light/Dark mode toggle (syncs with system)
- Notification preferences (UI)
- Profile summary

---

## 🎨 Theme System

Both light and dark themes defined in `theme/theme.js`:
- `colors.light` / `colors.dark`
- System theme auto-detected via `Appearance` API
- Manual override in Settings screen
- All screens use `useTheme()` hook

---

## 📦 Tech Stack

- React Native + Expo ~51
- React Navigation (Bottom Tabs + Stack)
- Context API (Theme + Subscriptions)
- useState / useEffect hooks
- No backend — pure mock data

---

## 🏆 Hackathon Notes

This is a **frontend prototype** with:
- No real SMS/bank integration (simulated)
- No real backend (state only, resets on refresh)
- Designed for demo & presentation purposes

Built with ❤️ for hackathons.
