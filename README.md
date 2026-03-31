#  Clicker Game - Dark Fantasy Edition

A fully modular, security-hardened clicker game with prestige system, achievements, and anti-cheat protection.

##  Features

 **Core Gameplay**
- Click to earn gold
- 9 unique upgrades (click-based and passive income)
- Prestige system for permanent multipliers
- 13 achievements to unlock
- Offline earnings while away

 **Security**
- Encrypted save data (XOR encryption with device fingerprint)
- Digital signatures to detect tampering
- Save data validation and sanitization
- Anomaly detection (impossible stat changes)
- Backup recovery system

 **Architecture**
- Fully modular codebase (8 independent systems)
- Clean separation of concerns
- Easy to extend with new features
- Well-documented code

## 📁 Project Structure

```
clicker/
├── index.html                      # Main HTML file
├── style.css                       # Dark fantasy styling
├── js/
│   ├── config.js                   # Constants and definitions
│   ├── GameState.js                # Game data management
│   ├── UpgradeSystem.js            # Upgrade logic
│   ├── PrestigeSystem.js           # Prestige mechanics
│   ├── AchievementSystem.js        # Achievements
│   ├── SecurityManager.js          # Encryption & anti-cheat
│   ├── StorageManager.js           # Save/load with security
│   ├── UIManager.js                # DOM & UI updates
│   └── main.js                     # Game initialization
├── netlify.toml                    # Netlify deployment config
├── vercel.json                     # Vercel deployment config
├── SECURITY_DEPLOYMENT.md          # Security & deployment guide
└── README.md                       # This file
```

## 🚀 Quick Start

### Local Development
1. Clone the repository
2. Open `index.html` in a web browser
3. Start clicking!
4. **Test security**: Open DevTools (F12) → Application → Local Storage, try editing save data, reload - it'll detect tampering!

### Deploy to Netlify (1 min setup)
```bash
# 1. Push to GitHub
git init && git add . && git commit -m "Clicker game"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/clicker.git
git push -u origin main

# 2. Go to netlify.com
# 3. Click "New site from Git"
# 4. Connect GitHub and select your repo
# 5. Deploy! (automatic with each push)
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel
```

### Deploy to GitHub Pages
```bash
# Just push to main branch - GitHub Pages serves static files automatically
# Access at: https://YOUR_USERNAME.github.io/clicker
```

##  How to Play

1. **Click** the golden button to earn gold
2. **Buy Upgrades** to increase click power or passive income
3. **Reach 1 Trillion Gold** to unlock prestige
4. **Prestige** to reset for a permanent bonus (10% per prestige point)
5. **Unlock Achievements** as you play
6. **Your progress saves** automatically every 30 seconds and when closed

##  Security Features Explained

### Encryption
- All saves are XOR-encrypted with your device fingerprint
- Even if your localStorage is accessed, saves are unreadable without your specific device

### Digital Signatures
- Each save is signed with a cryptographic signature
- If someone modifies the save data, the signature won't match and the game detects tampering

### Validation
- Save structure is validated on load
- All numbers are checked for impossible values
- Stat changes are analyzed for anomalies

### Example: What Happens If You Cheat?
```
1. Open DevTools → Application → Local Storage
2. Edit the save data (add extra gold, etc.)
3. Reload the game
4. Console shows: "⚠️ SAVE DATA TAMPERED!"
5. Game uses your last verified backup instead
```

## 🎨 Customization

### Add New Upgrades
Edit `js/config.js`:
```javascript
const upgradeDefinitions = [
    // ... existing upgrades ...
    {
        id: "my-upgrade",
        name: "My New Upgrade",
        type: "auto",  // or "click"
        baseCost: 1000,
        basePower: 10,
        costMult: 1.5
    }
];
```

### Add New Achievements
Edit `js/config.js`:
```javascript
const achievementDefinitions = [
    // ... existing achievements ...
    {
        id: "my-achievement",
        name: "My Achievement",
        description: "Do something cool",
        icon: "🎯",
        check: (stats, game) => stats.totalClicks >= 10000
    }
];
```

### Change Colors
Edit `style.css` (search and replace color values):
- Main: `#4B3D6A`
- Accent: `#7A7C9A`
- Light: `#B1A5C8`
- Dark: `#31373B`
- Gray: `#A3A2A5`

##  Performance

- **Size**: ~40KB JavaScript + 10KB CSS (unminified)
- **Load Time**: < 1 second on 4G
- **Offline**: Works perfectly offline, syncs when reconnected
- **Browser Support**: All modern browsers (Chrome, Firefox, Safari, Edge)

##  Troubleshooting

**Game not saving?**
- Check browser console (F12) for errors
- Make sure localStorage is enabled
- Try a different browser

**Achievements not unlocking?**
- They unlock automatically when conditions are met
- Check that you've actually met the requirements

**Game slow/laggy?**
- Check number of running upgrades/passive income
- 1000+ gold/sec is excellent performance

**Prestige button disabled?**
- You need 1 trillion gold to prestige
- Check the progress bar for how close you are

##  Mobile Support

- Fully responsive design
- Touch-friendly click button (large 200x200px)
- All features work on mobile
- Offline/online aware

##  Future Ideas

- Leaderboards (with backend)
- Cosmetics/skins
- Themes/dark mode toggle
- Mobile app (PWA)
- Multiplayer/trading
- Procedural upgrades
- Storytelling elements
- Sound effects

##  License

MIT - Use freely for personal or commercial projects!

##  Contributing

Found a bug or have an idea? Feel free to open an issue or submit a pull request!

---

**Created with • Dark Fantasy Themed • Fully Modular • Security-First**

For detailed security and deployment information, see [SECURITY_DEPLOYMENT.md](./SECURITY_DEPLOYMENT.md)
