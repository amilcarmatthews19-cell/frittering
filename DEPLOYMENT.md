# 🚀 Deployment Guide - Kingdom Family Forge

## Quick Deploy to Netlify (5 minutes)

### Step 1: Connect GitHub (one-time setup)
```bash
cd /Volumes/Wai_Cosmos/Users/charlene/Kingdom_Family_Forge
git init
git add .
git commit -m "Initial commit: Kingdom Family Forge PWA"
git branch -M main
```

Then push to GitHub:
1. Create repo on github.com (new public repo named `kingdom-family-forge`)
2. Run the GitHub commands shown

### Step 2: Connect to Netlify
1. Go to [netlify.com](https://netlify.com)
2. Sign up (free account)
3. Click **"New site from Git"**
4. Connect your GitHub account
5. Select the `kingdom-family-forge` repo
6. **Deploy settings:**
   - Branch: `main`
   - Build command: (leave empty, it's a static site)
   - Publish directory: `.`
7. Click **"Deploy Site"**

### Step 3: Get Your Link
- Netlify assigns a random URL like `https://xxx-yyy-zzz.netlify.app`
- You can customize it (Project settings → Site details → Change site name)
- **Rename it to:** `kingdom-family-forge`
- Now it's: `https://kingdom-family-forge.netlify.app`

---

## Share With Parents

Send them this link (works on WiFi or 4G):
```
https://kingdom-family-forge.netlify.app
```

### They Open & Install (2 minutes each):

**iPhone (Safari):**
1. Tap Share button
2. Scroll and tap "Add to Home Screen"
3. Name: "The Garden" or "The Studio"
4. Tap "Add"

**Android (Chrome):**
1. Tap menu (⋮)
2. Tap "Install app"
3. Choose home screen

---

## Alternative: Deploy Without GitHub

If you don't want to use GitHub, use Netlify's **drag & drop**:

1. Go to [netlify.com](https://netlify.com)
2. Sign up free
3. Drag the entire `Kingdom_Family_Forge` folder onto the page
4. Instant deployment! 🎉

---

## Testing Before Deployment

### Local Test:
```bash
cd /Volumes/Wai_Cosmos/Users/charlene/Kingdom_Family_Forge
ruby -run -ehttpd . -p 8000
# Visit: http://localhost:8000/test-simulation.html
```

### Simulation Checklist:
- [ ] Dad's journal entry works
- [ ] Mom's journal entry works  
- [ ] Dad can propose a date
- [ ] Mom can propose a date
- [ ] Date proposals show up (simulated)
- [ ] All theme colors load correctly
- [ ] Buttons are responsive

---

## Troubleshooting

**"Build failed"**
- Make sure you have `netlify.toml` in the root directory ✓

**"404 on refresh"**
- Netlify config has redirect rules - should work automatically

**"Firebase not syncing"**
- Check firebase config in `config.js`
- Ensure Firestore Database is in test mode
- Both apps must be connected to internet

**"PWA won't install"**
- Must be HTTPS (Netlify provides this automatically)
- Must have valid `manifest.json` ✓
- Service worker must be registered ✓

---

## Post-Deployment

Once deployed, you can:
- Monitor usage in Netlify Analytics
- Update site by pushing to GitHub
- Add custom domain (paid feature)
- Enable password protection (paid feature)

---

## 💝 The Gift

Your parents will be able to:
1. ✅ Click the link you send
2. ✅ Install as PWA on home screen
3. ✅ Use completely offline
4. ✅ Sync changes when WiFi available
5. ✅ Share date proposals
6. ✅ Exchange happiness lists
7. ✅ Ring bell for help

**Perfect for Cape Town morning coffee ☕** 

