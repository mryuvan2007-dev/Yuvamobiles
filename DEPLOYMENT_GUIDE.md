# 🚀 YUVA MOBILES - ONLINE DEPLOYMENT & PRODUCTION GUIDE

"Premium Quality • Best Price • Trusted Service"  
**Location:** Maccano Estate, Velappanchavadi, Poonamallee High Road, Chennai, Tamil Nadu - 600077  
**Official WhatsApp / Phone:** +91 94432 89258  
**Google Maps:** [https://share.google/tgVATA9iNxbfaAJUW](https://share.google/tgVATA9iNxbfaAJUW)

---

## ⚡ Concurrency & Multi-User Architecture
- **Multi-Threaded Server:** Powered by Python `ThreadingHTTPServer` dispatching concurrent threads per connection.
- **SQLite WAL Mode:** Write-Ahead Logging (`PRAGMA journal_mode=WAL;`) with 15-second busy timeout (`PRAGMA busy_timeout=15000;`) prevents database locks and ensures lag-free simultaneous customer checkouts and admin billing.
- **Automated Test Suite:** Verified across 20 test stages including 25 simultaneous concurrent requests under load.

---

## 🌐 Instant Online Deployment Options

### Option 1: Render.com (Recommended Free Hosting)
1. Push this repository to **GitHub**.
2. Go to [dashboard.render.com](https://dashboard.render.com) and click **New + > Web Service**.
3. Select your GitHub repository.
4. Set:
   - **Environment:** `Python 3`
   - **Build Command:** *(leave empty or `pip install -r requirements.txt`)*
   - **Start Command:** `python server.py`
5. Click **Deploy Web Service**.
   - Your site will be live instantly with free SSL (e.g. `https://yuva-mobiles.onrender.com`).

---

### Option 2: Railway.app
1. Go to [railway.app](https://railway.app) and click **New Project > Deploy from GitHub repo**.
2. Railway detects the `Procfile` / `Dockerfile` and deploys automatically.
3. Under **Settings > Domains**, generate a free public domain (e.g. `yuva-mobiles.up.railway.app`).

---

### Option 3: VPS / Cloud VM (Ubuntu / Debian / AWS EC2 / DigitalOcean)
```bash
# 1. Clone repository
git clone <your-repo-url> /opt/yuva-mobiles
cd /opt/yuva-mobiles

# 2. Test run
python3 server.py

# 3. Setup systemd background service (auto-restart on server reboot)
sudo tee /etc/systemd/system/yuva-mobiles.service <<EOF
[Unit]
Description=Yuva Mobiles Production Web Server
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/yuva-mobiles
ExecStart=/usr/bin/python3 /opt/yuva-mobiles/server.py
Restart=always
RestartSec=5
Environment=PORT=80

[Install]
WantedBy=multi-user.target
EOF

# 4. Start & enable
sudo systemctl daemon-reload
sudo systemctl enable yuva-mobiles
sudo systemctl start yuva-mobiles
```

---

### Option 4: Docker Container
```bash
docker build -t yuva-mobiles .
docker run -d -p 8000:8000 --name yuva-app yuva-mobiles
```

---

## 🔐 Credentials & Default Accounts
- **Admin Portal:**
  - URL: `http://localhost:8000` (Click "Admin Portal" or open the menu)
  - Email: `admin@gmail.com`
  - Password: `admin@123`
- **Customer Demo Account:**
  - Email: `customer@gmail.com`
  - Password: `customer123`
  - *(New customers can also self-register with any email, phone, and password)*

---

## 🛠️ Feature Verification Checklist
- [x] Multi-user registration and simultaneous logins.
- [x] Real-time atomic stock decrement on customer cart orders and admin sales.
- [x] Vyapar POS Billing with Cash and Bank accounts (`City Union Bank`, `Bank Of Baroda`, etc.).
- [x] Received vs Balance calculations (*You'll Get* and *You'll Give*).
- [x] Tax Invoice formatted 1:1 with Vyapar screenshot with live UPI QR code and instant WhatsApp dispatch.
- [x] Inward Purchases with auto-increment of store shelf stock.
- [x] Admin stock management: fix/change prices, add stock, delete stock.
- [x] Admin service pricing portal: fix service rates, repair duration, warranty.
- [x] Healthcheck endpoint `/api/health` returning 200 OK for uptime monitors.

---

## Live audit fixes applied

1. Mobile-first viewport with header toggle for desktop view.
2. Server-side product filtering and pagination (180 products per request) for faster load and working category/search filters across all 1000 products.
3. Certified Refurbished stock created automatically so that filter is never empty.
4. Admin portal is role-guarded and login state is restored from local storage.
5. WhatsApp booking button says “Open WhatsApp (then tap Send)” and the success modal explains that Send must be tapped inside WhatsApp.
6. Google Maps fallback button added beside current-location autofill.
7. SEO/OG metadata and duplicate description removed.
8. Frontend error logger added to local storage for debugging.

## Free-tier sleep and persistent DB

- `.github/workflows/keepalive.yml` pings `/api/health` every 10 minutes to reduce Render cold-start delay.
- For always-on hosting with persistent data, deploy the included `docker-compose.yml`. It stores the SQLite database in the named volume `yuva_data` using `YUVA_DB_PATH=/app/data/yuva_mobiles.db`.
