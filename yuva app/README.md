# Yuva Mobiles - Fullstack Web Application & Backend Server
> **"Premium Quality â€¢ Best Price â€¢ Trusted Service"**

Complete production-ready web platform for **Yuva Mobiles**, featuring:
- **Pre-Book Mobile Service**: Doorstep home technician visit or In-Shop fast-track workbench appointment.
- **In-Shop Live Stock & Doorstep Ordering**: Browse live stock, order phones & accessories with express 2-hour doorstep delivery.
- **Automatic Live Stock Management**: Orders automatically decrement store stock in SQLite database.
- **Separate Portals for Admin & Customers**:
  - **Admin Control Center**: Live stock counter adjuster, add products, update repair status, assign technicians/riders, edit store settings & map link.
  - **Customer Dashboard**: View past bookings, order status, saved delivery address.
- **Google Maps Integration**: Direct verified link to [`https://share.google/tgVATA9iNxbfaAJUW`](https://share.google/tgVATA9iNxbfaAJUW).
- **Live Status Tracking**: Search by Booking ID (`YM-SRV-XXXX`), Order ID (`YM-ORD-XXXX`), or Phone Number.

---

## ðŸ”‘ Login Credentials

### 1. Admin Portal
- **Email:** `admin@gmail.com`
- **Password:** `admin@123`
- **Capabilities:**
  - Update product stock numbers & prices in real-time
  - Add new products / Remove items
  - Update service booking status & assign technicians
  - Update doorstep delivery orders & assign riders
  - Edit store address, phone numbers, and Google Maps link

### 2. Customer Portal
- **Email:** `customer@gmail.com`
- **Password:** `customer123`
*(Customers can also register new accounts anytime with their name, phone, and address)*

---

## ðŸš€ Running Locally

```bash
cd c:\antigravity
python server.py
```
Open **[http://localhost:8000](http://localhost:8000)** in your browser.

---

## ðŸŒ Deploying to Live Servers

### Option 1: Render (1-Click Deployment)
1. Push this folder to a GitHub repository.
2. On [Render.com](https://render.com), click **New + > Web Service** and select your repository.
3. Render automatically picks up `render.yaml` or set:
   - **Environment:** `Python`
   - **Build Command:** *(leave empty)*
   - **Start Command:** `python server.py`
4. Click **Deploy**. Your website will be live with free HTTPS (e.g., `https://yuva-mobiles.onrender.com`).

### Option 2: Railway
1. Push to GitHub.
2. On [Railway.app](https://railway.app), click **New Project > Deploy from GitHub repo**.
3. Railway automatically detects `Procfile` / `Dockerfile` and deploys your server.

### Option 3: VPS / Ubuntu Server (DigitalOcean, AWS, Linode)
```bash
git clone <your-repo-url> /var/www/yuva-mobiles
cd /var/www/yuva-mobiles
python3 server.py
```
*(Or run with systemd / PM2 / Docker)*

### Option 4: Docker Container
```bash
docker build -t yuva-mobiles .
docker run -p 8000:8000 yuva-mobiles
```

---

## ðŸ“‚ File Architecture

```
c:\antigravity\
â”œâ”€â”€ server.py             # Multi-threaded production Python backend & REST API
â”œâ”€â”€ yuva_mobiles.db       # Persistent SQLite database (Users, Inventory, Bookings, Orders)
â”œâ”€â”€ index.html            # Single-page frontend with Admin & Customer modals
â”œâ”€â”€ css\
â”‚   â””â”€â”€ style.css         # Responsive modern design system & Admin table styles
â”œâ”€â”€ js\
â”‚   â”œâ”€â”€ app.js            # Frontend logic, REST API client, stock decrement, auth & modals
â”‚   â””â”€â”€ data.js           # Static catalog fallback, services, brands & FAQ constants
â”œâ”€â”€ assets\
â”‚   â””â”€â”€ images\
â”‚       â””â”€â”€ yuva-logo.jpg # Official Yuva Mobiles logo
â”œâ”€â”€ Dockerfile            # Container deployment configuration
â”œâ”€â”€ Procfile              # Cloud process declaration for Render / Railway
â”œâ”€â”€ render.yaml           # Render deployment configuration
â””â”€â”€ requirements.txt      # Clean dependencies manifest
```

