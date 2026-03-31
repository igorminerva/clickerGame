# 🛡️ Clicker Game - Security & Deployment Guide

## Security Implementation

### ✅ What's Implemented

#### 1. **Save Data Protection**
- **Encryption**: All save data is XOR-encrypted using device fingerprint
- **Digital Signature**: Each save is cryptographically signed to detect tampering
- **Validation**: Save structure is validated on load
- **Sanitization**: All numeric values are sanitized and bounded
- **Anomaly Detection**: Detects impossible stat changes (e.g., unrealistic gold jumps)

#### 2. **How It Works**
```
Save Process:
User Data → Sanitize → Sign → Encrypt → Store with Signature

Load Process:
Encrypted Data → Decrypt → Verify Signature → Validate Structure → Restore
                                   ↓ (if tampered)
                           Use Last Verified Backup
```

#### 3. **Anti-Cheat Features**
- **Device Fingerprinting**: Saves are tied to user's browser/device
- **Timestamp Validation**: Detects impossible offline earnings
- **Upgrade Sanity Checks**: Rejects impossible upgrade counts
- **Stat Backups**: Keeps last verified save for corruption recovery

---

## 🚀 Deployment Instructions

### Option 1: Netlify (Recommended - Easiest ⭐)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Clicker game with security"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/clicker.git
   git push -u origin main
   ```

2. **Deploy on Netlify**
   - Go to [netlify.com](https://netlify.com)
   - Click "New site from Git"
   - Connect GitHub
   - Select your repository
   - Deploy! (automatic with each push)

3. **Security Headers** (Netlify)
   - Create `netlify.toml` in root:
   ```toml
   [[headers]]
   for = "/*"
   [headers.values]
   X-Content-Type-Options = "nosniff"
   X-Frame-Options = "SAMEORIGIN"
   X-XSS-Protection = "1; mode=block"
   Referrer-Policy = "no-referrer"
   Content-Security-Policy = "default-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'"
   ```

---

### Option 2: Vercel (Fast & Modern)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```

3. **Create `vercel.json`** for security headers:
   ```json
   {
     "headers": [
       {
         "source": "/(.*)",
         "headers": [
           { "key": "X-Content-Type-Options", "value": "nosniff" },
           { "key": "X-Frame-Options", "value": "SAMEORIGIN" },
           { "key": "X-XSS-Protection", "value": "1; mode=block" },
           { "key": "Referrer-Policy", "value": "no-referrer" }
         ]
       }
     ]
   }
   ```

---

### Option 3: GitHub Pages (Free, No Backend)

1. **Create `.github/workflows/deploy.yml`**:
   ```yaml
   name: Deploy to GitHub Pages
   on:
     push:
       branches: [main]
   
   jobs:
     deploy:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v2
         - name: Deploy
           uses: peaceiris/actions-gh-pages@v3
           with:
             github_token: ${{ secrets.GITHUB_TOKEN }}
             publish_dir: ./
   ```

2. **In GitHub Settings**:
   - Go to Settings → Pages
   - Source: gh-pages branch
   - Your site will be at: `https://YOUR_USERNAME.github.io/clicker`

---

### Option 4: Self-Hosted (VPS)

1. **Setup Server**
   ```bash
   # On your VPS
   sudo apt update
   sudo apt install nginx
   
   # Copy files
   scp -r ./* user@your-vps:/var/www/clicker/
   ```

2. **Nginx Configuration** (`/etc/nginx/sites-available/clicker`):
   ```nginx
   server {
       listen 443 ssl http2;
       server_name yourdomain.com;
   
       ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
   
       # Security Headers
       add_header X-Content-Type-Options "nosniff";
       add_header X-Frame-Options "SAMEORIGIN";
       add_header X-XSS-Protection "1; mode=block";
       add_header Referrer-Policy "no-referrer";
       add_header Content-Security-Policy "default-src 'self' 'unsafe-inline'";
   
       root /var/www/clicker;
       index index.html;
   
       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   
   server {
       listen 80;
       server_name yourdomain.com;
       return 301 https://$server_name$request_uri;
   }
   ```

3. **Enable HTTPS** (Let's Encrypt)
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot certonly --nginx -d yourdomain.com
   sudo systemctl restart nginx
   ```

---

## 🔐 Security Checklist Pre-Deployment

- [x] Save data encryption enabled
- [x] Digital signatures on saves
- [x] Data validation on load
- [x] Anomaly detection active
- [ ] HTTPS enabled (buy certificate or use Let's Encrypt)
- [ ] Security headers configured (see deployment options above)
- [ ] CORS headers set (if backend added later)
- [ ] Rate limiting (optional, if you add server)
- [ ] Error logging (optional, consider Sentry)

---

## 📊 Monitoring & Analytics (Optional)

### Add Privacy-Friendly Analytics
```html
<!-- In index.html, before </body> -->
<script async defer data-website-id="YOUR_ID" src="https://plausible.io/js/plausible.js"></script>
```

Or use Google Analytics:
```html
<!-- Global site tag (gtag.js) - Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

---

## 🐛 Testing Before Deploy

```bash
# Test locally
# 1. Open index.html in browser
# 2. Play the game
# 3. Open DevTools (F12) → Console
# 4. Try to cheat by modifying localStorage:
#    - Go to Application → Local Storage
#    - Try to edit save data manually
#    - Reload - should detect tampering!
# 5. Check for security warnings
```

---

## 📋 What's NOT Protected (Limitations)

- **Client-side code can be viewed**: All JS is browser-readable (could minify if concerned)
- **Offline play**: Can play offline indefinitely, limited only by device storage
- **Leaderboards**: Not implemented (would need backend server)
- **Multiplayer**: Not implemented

---

## 🔮 Future Enhancements

1. **Add Backend** (Node.js + Express):
   - Server-side score validation
   - Global leaderboards
   - Account system

2. **Advanced Anti-Cheat**:
   - Blockchain-based scores (Ethereum-style)
   - Time-locked achievements
   - Server-side prestige verification

3. **Features**:
   - Cloud save sync
   - Achievements sharing
   - Competitive leaderboards

---

## 📞 Support

- **Issues?** Check browser console (F12) for security warnings
- **Tampering detected?** Game will alert you
- **Lost progress?** Uses localStorage backup system
- **Need help?** All code is modular and well-commented

---

**Deploy comfortably knowing your game has anti-cheat protection! 🎮🛡️**
