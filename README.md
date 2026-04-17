# Kingdom Family Forge 🌱✨

A personalized PWA gift for your parents. Two separate, beautiful apps that celebrate who they are.

## 📱 What's Inside

### 🌿 **The Garden** (Dad's App)
- **Lunar & Solar Cycles**: Track moon phases and planting times
- **Soil & Composting Companion**: AI-powered gardening Q&A via Claude
- **Personal Journal**: 3 daily messages (reset at midnight) to encourage thoughtfulness
- **Date Proposals**: Suggest romantic evenings with full details
- **3 Earthy Themes**: Mossy Forest, Desert Soil, Night Garden
- **Photo Uploads**: Camera and web uploads
- **Voice Recording**: (Ready for integration)

### ✨ **The Studio** (Mom's App)
- **Personal PA**: Powered by Claude for email, schedule, and workflow help
- **Daily Journal**: 3 thoughtful messages per day
- **Wellness Reminders**: Stretch, hydrate, breathe prompts
- **Motivational Quotes**: Fresh inspiration when needed
- **Date Proposals**: Suggest date nights to Dad
- **3 Crystal Themes**: Amethyst Dusk, White Sage, Rose Altar
- **Photo & Voice Support**: Ready for media sharing

### 💝 **Shared Features** (Both Apps)
- **PostBox**: Pass notes back and forth
- **Happiness List**: What makes you happy (they peek silently and act on it)
- **Bell**: Ring if something breaks — we fix it silently
- **Real-time Sync**: Via Firebase (optional, works offline with localStorage)

## 🚀 Getting Started

### Step 1: Set Up Firebase (Optional but Recommended for Sync)

The app works completely offline with localStorage, but Firebase enables real-time sync between phones.

1. Go to [firebase.google.com](https://firebase.google.com)
2. Sign in with a Google account
3. Click **Create Project** → name it `kingdom-family-forge`
4. Once created, go to **Firestore Database** → click **Create Database**
   - Choose **Start in test mode**
   - Select region closest to Cape Town
5. Go to **Project Settings** (gear icon) → **Your apps** → **Add app** (</> Web)
6. Copy the config object that looks like:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```
7. Open `config.js` and replace the placeholder values with your actual Firebase config

### Step 2: Add Claude API Key (Optional for AI Features)

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Get your API key
3. Open `config.js` and replace `YOUR_CLAUDE_API_KEY` with your actual key

**Note**: The app works great without Claude API — you'll just see helpful defaults instead of AI responses.

### Step 3: Run Locally

```bash
# Navigate to project directory
cd /Volumes/Wai_Cosmos/Users/charlene/Kingdom_Family_Forge

# Install dependencies (one-time)
npm install

# Start local server
npm start
```

The app will be available at `http://localhost:8000`

### Step 4: Install as PWA

#### On iPhone:
1. Open Safari and navigate to `http://localhost:8000` (or your server URL)
2. Tap Share → Add to Home Screen
3. Name it **"The Garden"** or **"The Studio"**

#### On Android:
1. Open Chrome and navigate to the app
2. Tap menu (⋮) → Install app
3. Choose your home screen

## 📁 Project Structure

```
Kingdom_Family_Forge/
├── index.html           # Welcome screen + app container
├── app.js              # Main app logic + interactions
├── styles.css          # Complete responsive styling
├── config.js           # Firebase & theme configuration
├── manifest.json       # PWA manifest for installation
├── service-worker.js   # Offline support & caching
├── firebase-setup.js   # Firestore integration
├── claude-api.js       # Claude AI integration
└── package.json        # Project metadata
```

## 🎨 Themes

### Dad's Themes:
- 🌲 **Mossy Forest**: Deep greens, natural feel
- 🏜️ **Desert Soil**: Warm browns, earthy vibes
- 🌙 **Night Garden**: Dark, intimate garden atmosphere

### Mom's Themes:
- 💜 **Amethyst Dusk**: Purple, magical energy
- 🍃 **White Sage**: Soft greens, calming
- 🌹 **Rose Altar**: Warm rose tones, romantic

## 💬 Features Explained

### 3 Messages Per Day
- Encourages thoughtfulness over volume
- Resets at midnight Cape Town time
- Each message can include photos
- Creates a gentle ritual

### Happiness List
- Write what makes you happy in private
- Your partner can peek when it's updated
- They act silently — no discussion needed
- A beautiful way to show love through action

### PostBox
- Notes appear like letters received
- Perfect for sharing thoughts, poems, or plans
- Simple, elegant communication

### Bell
- If something feels wrong or breaks, ring it
- A silent signal that help is needed
- We fix it behind the scenes + add something beautiful

### Date Proposals
- Full details: day, time, venue, attire, vibe
- Partner can: Accept ✓ | Postpone → | Suggest Alternative
- No pressure, just romantic planning together

## 🔧 Technical Details

- **Framework**: Vanilla JavaScript (no build step needed!)
- **Storage**: localStorage (on-device) + Firebase Firestore (synced)
- **AI**: Claude API via Anthropic
- **PWA**: Full offline support via Service Worker
- **Timezone**: Africa/Johannesburg (Cape Town)

## 🚨 Troubleshooting

### "Service Worker failed to register"
- This is OK! The app still works. It just won't have offline support.

### Firebase config not working
- Make sure you replaced the values in `config.js` with your actual Firebase credentials
- Check browser console for specific errors

### Claude API not working
- Verify your API key is correct in `config.js`
- Check your Anthropic account has available credits

### Messages not syncing between phones
- Add Firebase config (see Step 1)
- Both phones must be on same WiFi or connected to internet
- Check both have the latest version installed

## 📞 Support & Enhancements

When the bell is rung:
1. Check Firebase console for recent activity
2. Review localStorage in browser dev tools
3. Fix silently + leave a note

Suggested enhancements:
- Voice note support
- Photo gallery
- Reminder scheduling
- Lunar calendar widgets
- Soil pH tracker integration

## 💝 A Note

This app is a gift made with love. Every feature exists to strengthen connection and celebrate who they are. The 3-message limit, the silent happiness list, the bell for help — these aren't constraints, they're invitations to be more intentional together.

---

**Made with ❤️ for your family**

Cape Town, April 2026
