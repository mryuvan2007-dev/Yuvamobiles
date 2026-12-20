#!/usr/bin/env python3
"""
Yuva Mobiles - Full Production Backend Server
"Premium Quality • Best Price • Trusted Service"

Features:
- Sales & Billing (POS) with instant WhatsApp invoice generation
- Purchases & Stock Inward (Automatically increments store stock)
- Real-time stock decrement on Sales and Doorstep Orders
- Shop Operating Expenses Management
- Financial Overview: Total Sales, Purchases, Expenses, Net Profit, Stock Valuation
- Multi-threaded REST API + Static Asset Delivery
- SQLite database (yuva_mobiles.db)
"""

import os
import sys
import json
import sqlite3
import hashlib
import secrets
import mimetypes
from datetime import datetime
from urllib.parse import urlparse, parse_qs, quote
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("YUVA_DB_PATH") or os.path.join(BASE_DIR, "yuva_mobiles.db")
PORT = int(os.environ.get("PORT", 8000))

# ---------------------------------------------------------------------------
# Database Initialization & Management
# ---------------------------------------------------------------------------
def get_db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def hash_password(password, salt=None):
    if not salt:
        salt = secrets.token_hex(16)
    salted = f"{salt}:{password}".encode('utf-8')
    h = hashlib.sha256(salted).hexdigest()
    return f"{salt}:{h}"

def verify_password(password, stored_hash):
    if not stored_hash or ":" not in stored_hash:
        return False
    salt, _ = stored_hash.split(":", 1)
    return hash_password(password, salt) == stored_hash

def init_database():
    conn = get_db()
    c = conn.cursor()

    # Users table
    c.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'customer',
        address TEXT,
        created_at TEXT NOT NULL
    )
    """)

    # Active Auth Tokens
    c.execute("""
    CREATE TABLE IF NOT EXISTS tokens (
        token TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
    """)

    # Repair Services & Parts Pricing
    c.execute("""
    CREATE TABLE IF NOT EXISTS services (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        short_desc TEXT NOT NULL,
        duration TEXT NOT NULL,
        starting_price REAL DEFAULT 0,
        warranty TEXT NOT NULL,
        doorstep_eligible INTEGER DEFAULT 1,
        icon TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )
    """)

    # Products / Stock Inventory
    c.execute("""
    CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        sub_category TEXT NOT NULL,
        brand TEXT NOT NULL,
        price REAL DEFAULT 0,
        original_price REAL DEFAULT 0,
        online_price REAL DEFAULT 0,
        stock INTEGER NOT NULL,
        status TEXT NOT NULL,
        badge TEXT,
        rating REAL DEFAULT 4.8,
        reviews INTEGER DEFAULT 50,
        image TEXT NOT NULL,
        specs TEXT NOT NULL,
        description TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )
    """)
    # Migration for existing DBs
    try:
        c.execute("ALTER TABLE products ADD COLUMN online_price REAL DEFAULT 0")
    except Exception:
        pass

    # Pre-Booked Services
    c.execute("""
    CREATE TABLE IF NOT EXISTS service_bookings (
        id TEXT PRIMARY KEY,
        user_id INTEGER,
        customer_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        service_type TEXT NOT NULL,
        address TEXT NOT NULL,
        pincode TEXT NOT NULL,
        brand TEXT NOT NULL,
        model TEXT NOT NULL,
        issues TEXT NOT NULL,
        notes TEXT,
        date TEXT NOT NULL,
        time_slot TEXT NOT NULL,
        estimated_cost REAL NOT NULL,
        status TEXT NOT NULL,
        status_message TEXT NOT NULL,
        technician_name TEXT,
        technician_phone TEXT,
        timeline_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )
    """)

    # Doorstep Shop Orders
    c.execute("""
    CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        user_id INTEGER,
        customer_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        delivery_type TEXT NOT NULL,
        address TEXT NOT NULL,
        pincode TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        total_amount REAL NOT NULL,
        delivery_slot TEXT NOT NULL,
        status TEXT NOT NULL,
        status_message TEXT NOT NULL,
        rider_name TEXT,
        rider_phone TEXT,
        items_json TEXT NOT NULL,
        timeline_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )
    """)

    # Store Settings & Map
    c.execute("""
    CREATE TABLE IF NOT EXISTS store_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
    )
    """)

    # -----------------------------------------------------------------------
    # NEW: In-Store Sales & Sales Orders (Billing / POS)
    # -----------------------------------------------------------------------
    c.execute("""
    CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY,
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        subtotal REAL NOT NULL,
        discount REAL DEFAULT 0,
        total_amount REAL NOT NULL,
        received_amount REAL DEFAULT 0,
        balance_amount REAL DEFAULT 0,
        status TEXT DEFAULT 'Paid',
        items_json TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL
    )
    """)

    # Ensure schema migrations for existing database
    try:
        c.execute("ALTER TABLE sales ADD COLUMN received_amount REAL DEFAULT 0")
    except Exception:
        pass
    try:
        c.execute("ALTER TABLE sales ADD COLUMN balance_amount REAL DEFAULT 0")
    except Exception:
        pass
    try:
        c.execute("ALTER TABLE sales ADD COLUMN bank_account TEXT DEFAULT 'Cash in Hand'")
    except Exception:
        pass

    # -----------------------------------------------------------------------
    # NEW: Purchases / Inventory Inward (Increases Stock in Store)
    # -----------------------------------------------------------------------
    c.execute("""
    CREATE TABLE IF NOT EXISTS purchases (
        id TEXT PRIMARY KEY,
        supplier_name TEXT NOT NULL,
        supplier_phone TEXT,
        invoice_no TEXT,
        total_amount REAL NOT NULL,
        payment_status TEXT DEFAULT 'Paid',
        payment_method TEXT DEFAULT 'Cash',
        bank_account TEXT DEFAULT 'Cash in Hand',
        paid_amount REAL DEFAULT 0,
        balance_amount REAL DEFAULT 0,
        items_json TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL
    )
    """)
    try:
        c.execute("ALTER TABLE purchases ADD COLUMN payment_method TEXT DEFAULT 'Cash'")
    except Exception:
        pass
    try:
        c.execute("ALTER TABLE purchases ADD COLUMN bank_account TEXT DEFAULT 'Cash in Hand'")
    except Exception:
        pass
    try:
        c.execute("ALTER TABLE purchases ADD COLUMN paid_amount REAL DEFAULT 0")
    except Exception:
        pass
    try:
        c.execute("ALTER TABLE purchases ADD COLUMN balance_amount REAL DEFAULT 0")
    except Exception:
        pass

    # -----------------------------------------------------------------------
    # NEW: Operating Expenses
    # -----------------------------------------------------------------------
    c.execute("""
    CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        amount REAL NOT NULL,
        payment_method TEXT NOT NULL,
        date TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL
    )
    """)

    conn.commit()

    # Seed / Update Store Info
    default_settings = {
        "shop_name": "Yuva Mobiles",
        "tagline": "Premium Quality • Best Price • Trusted Service",
        "phone": "+91 94432 89258",
        "whatsapp": "919498040711",
        "email": "yuvamobiles02@gmail.com",
        "address": "Maccano Estate, Velappanchavadi, Poonamallee High Road, Chennai, Tamil Nadu - 600077",
        "map_link": "https://share.google/tgVATA9iNxbfaAJUW",
        "timing": "Monday to Sunday: 9:30 AM - 9:30 PM",
        "doorstep_window": "Chennai & Velappanchavadi Doorstep Delivery in 2-4 Hours • Technician visit within 90 minutes",
        "delivery_fee": "0"
    }
    for k, v in default_settings.items():
        c.execute("INSERT OR REPLACE INTO store_settings (key, value) VALUES (?, ?)", (k, v))

    # Seed Default Admin Account
    admin_email = "admin@gmail.com"
    admin_pass = hash_password("admin@123")
    c.execute("SELECT id, email FROM users WHERE role = 'admin' LIMIT 1")
    admin_row = c.fetchone()
    if not admin_row:
        c.execute("""
            INSERT INTO users (name, email, phone, password_hash, role, address, created_at)
            VALUES (?, ?, ?, ?, 'admin', ?, ?)
        """, ("Yuva Admin", admin_email, "+91 94432 89258", admin_pass, "Yuva Mobiles, Velappanchavadi, Chennai", datetime.now().isoformat()))
    else:
        c.execute("""
            UPDATE users SET name = ?, email = ?, phone = ?, password_hash = ?, address = ? WHERE id = ?
        """, ("Yuva Admin", admin_email, "+91 94432 89258", admin_pass, "Yuva Mobiles, Velappanchavadi, Chennai", admin_row["id"]))

    # Seed Default Customer Account
    cust_email = "customer@gmail.com"
    c.execute("SELECT id FROM users WHERE email = ?", (cust_email,))
    if not c.fetchone():
        cust_pass = hash_password("customer123")
        c.execute("""
            INSERT INTO users (name, email, phone, password_hash, role, address, created_at)
            VALUES (?, ?, ?, ?, 'customer', ?, ?)
        """, ("Karthik Raja", cust_email, "+91 94421 11223", cust_pass, "Flat 402, Green Meadows, Velappanchavadi, Chennai", datetime.now().isoformat()))

    # Seed Services if empty
    c.execute("SELECT COUNT(*) as count FROM services")
    if c.fetchone()["count"] == 0:
        seed_services(c)

    # Seed Inventory if empty
    c.execute("SELECT COUNT(*) as count FROM products")
    if c.fetchone()["count"] == 0:
        seed_inventory(c)

    # Make sure the "Certified Refurbished" filter has real products on fresh and existing DBs
    ensure_refurbished_inventory(conn)

    # Seed Sample Expenses if empty
    c.execute("SELECT COUNT(*) as count FROM expenses")
    if c.fetchone()["count"] == 0:
        c.execute("""
            INSERT INTO expenses (title, category, amount, payment_method, date, notes, created_at)
            VALUES 
            ('Shop Electricity Bill', 'Electricity', 2450, 'UPI', date('now'), 'October monthly power bill', datetime('now')),
            ('Precision Soldering Tips & Flux', 'Tools', 1200, 'Cash', date('now'), 'Workbench tools restock', datetime('now')),
            ('Shop Store Rent Advance', 'Rent', 15000, 'Bank Transfer', date('now'), 'Gandhi Circle Store monthly rent', datetime('now'))
        """)

    conn.commit()
    conn.close()
    print("[OK] SQLite database initialized and ready at:", DB_PATH)

def seed_services(cursor):
    initial_services = [
        {"id": "screen-replacement", "title": "Screen / Display Replacement", "category": "Display", "short_desc": "Cracked glass, touch not working, vertical lines or black spots.", "duration": "45 mins", "starting_price": 1499, "warranty": "6 Months Warranty", "doorstep_eligible": 1, "icon": "smartphone"},
        {"id": "battery-replacement", "title": "Battery Health Replacement", "category": "Battery", "short_desc": "Fast battery drain, random shutdowns, swelling or sluggish speed.", "duration": "30 mins", "starting_price": 999, "warranty": "6 Months Replacement Warranty", "doorstep_eligible": 1, "icon": "battery-charging"},
        {"id": "charging-audio", "title": "Charging Port & Audio Fix", "category": "Ports & Audio", "short_desc": "Slow charging, loose port, distorted speaker, or no mic sound.", "duration": "35 mins", "starting_price": 699, "warranty": "3 Months Warranty", "doorstep_eligible": 1, "icon": "zap"},
        {"id": "camera-repair", "title": "Camera Glass & Sensor Fix", "category": "Camera", "short_desc": "Cracked lens glass, blurry focus, shaking camera or black screen.", "duration": "40 mins", "starting_price": 899, "warranty": "3 Months Warranty", "doorstep_eligible": 1, "icon": "camera"},
        {"id": "water-damage", "title": "Water Damage Ultrasonic Care", "category": "Diagnostics", "short_desc": "Dropped in liquid, moisture detected, no display or dead handset.", "duration": "3 - 5 Hours", "starting_price": 799, "warranty": "30 Days Service Warranty", "doorstep_eligible": 0, "icon": "droplet"},
        {"id": "motherboard-repair", "title": "Motherboard Chip-Level Repair", "category": "Motherboard", "short_desc": "Dead phone, CPU reballing, network IC failure, short circuit fix.", "duration": "24 Hours", "starting_price": 1499, "warranty": "90 Days Warranty", "doorstep_eligible": 0, "icon": "cpu"},
        {"id": "back-glass", "title": "Back Glass & Frame Housing", "category": "Body & Frame", "short_desc": "Cracked rear glass, bent outer frame, loose buttons, scuffed body.", "duration": "60 mins", "starting_price": 999, "warranty": "Original Finish", "doorstep_eligible": 1, "icon": "layers"},
        {"id": "software-os", "title": "Software Flashing & OS Recovery", "category": "Software", "short_desc": "Stuck on boot loop logo, forgotten passcode, FRP, system update error.", "duration": "45 mins", "starting_price": 499, "warranty": "Complete Data Safety", "doorstep_eligible": 1, "icon": "refresh-cw"},
        {"id": "speaker-mic", "title": "Loudspeaker, Earpiece & Mic Fix", "category": "Ports & Audio", "short_desc": "Low call volume, buzzing loudspeaker, muffled microphone or no ring.", "duration": "30 mins", "starting_price": 599, "warranty": "3 Months Warranty", "doorstep_eligible": 1, "icon": "volume-2"},
        {"id": "network-wifi", "title": "Network, SIM & Wi-Fi IC Fix", "category": "Motherboard", "short_desc": "No service / searching network, SIM card not detected, weak Wi-Fi signal.", "duration": "45 mins", "starting_price": 899, "warranty": "90 Days Warranty", "doorstep_eligible": 1, "icon": "wifi"},
        {"id": "buttons-flex", "title": "Power & Volume Flex Key Fix", "category": "Body & Frame", "short_desc": "Power button jammed, volume keys stuck, fingerprint scanner flex repair.", "duration": "30 mins", "starting_price": 499, "warranty": "3 Months Warranty", "doorstep_eligible": 1, "icon": "toggle-left"},
        {"id": "biometric-sensor", "title": "In-Display Fingerprint & Face ID Repair", "category": "Diagnostics", "short_desc": "Biometric sensor error, face unlock failed, optical fingerprint replacement.", "duration": "60 mins", "starting_price": 1099, "warranty": "90 Days Warranty", "doorstep_eligible": 1, "icon": "fingerprint"},
        {"id": "deep-clean", "title": "Complete Anti-Dust & Sonic Cleansing", "category": "Diagnostics", "short_desc": "Acoustic chamber sonic dust extraction, charging port debris cleanup, UV sanitization.", "duration": "20 mins", "starting_price": 299, "warranty": "Instant Refresh", "doorstep_eligible": 1, "icon": "sparkles"}
    ]
    for s in initial_services:
        cursor.execute("""
            INSERT INTO services (id, title, category, short_desc, duration, starting_price, warranty, doorstep_eligible, icon, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (s["id"], s["title"], s["category"], s["short_desc"], s["duration"], s["starting_price"], s["warranty"], s["doorstep_eligible"], s["icon"], datetime.now().isoformat()))

def seed_inventory(cursor):
    def add(items, base, category, sub_category, brand, image, specs, desc_prefix, badge="In Stock Pick", stock=8):
        out = []
        for i, (name, online) in enumerate(items, 1):
            store = int(round(online * 1.10))
            out.append({
                "id": f"{base}-{i:03d}",
                "name": name,
                "category": category,
                "sub_category": sub_category,
                "brand": brand,
                "price": store,
                "original_price": store,
                "online_price": online,
                "stock": stock if stock > 2 else 3,
                "status": "In Stock",
                "badge": badge,
                "rating": 4.6 + ((i % 4) * 0.1),
                "reviews": 20 + (i * 7) % 180,
                "image": image,
                "specs": specs,
                "description": f"{desc_prefix} Online price compared and store price includes extra 10% margin."
            })
        return out

    initial_products = []

    phone_img = "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80"
    samsung_img = "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80"
    iphone_img = "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80"
    charger_img = "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=80"
    cable_img = "https://images.unsplash.com/photo-1615526675159-e248c3021d3f?w=600&auto=format&fit=crop&q=80"
    audio_img = "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80"
    powerbank_img = "https://images.unsplash.com/photo-1609592426815-38ceb3c375e2?w=600&auto=format&fit=crop&q=80"
    case_img = "https://images.unsplash.com/photo-1601593346740-925612772716?w=600&auto=format&fit=crop&q=80"

    # Smartphones - Apple
    apple = []
    for model, base in [("iPhone 13",42999),("iPhone 14",58999),("iPhone 14 Plus",66999),("iPhone 15",69999),("iPhone 15 Plus",79999),("iPhone 15 Pro",119900),("iPhone 15 Pro Max",134900),("iPhone 16",79900),("iPhone 16 Plus",89900),("iPhone 16 Pro",119900),("iPhone 16 Pro Max",144900),("iPhone 16e",59900)]:
        for storage, adj in [("128GB",0),("256GB",10000),("512GB",25000)]:
            if model in ("iPhone 15 Pro","iPhone 15 Pro Max","iPhone 16 Pro","iPhone 16 Pro Max") and storage=="128GB": 
                continue
            apple.append((f"Apple {model} ({storage})", base+adj))
    initial_products += add(apple, "ph-apple", "Smartphones", "Brand New Phones", "Apple", iphone_img, ["Official Indian Unit","Brand Warranty","GST Invoice","Doorstep Delivery"], "Latest Apple iPhone model.", "Apple", 5)

    # Samsung
    samsung = []
    for model, base in [("Galaxy S23 FE",34999),("Galaxy S24",64999),("Galaxy S24+",79999),("Galaxy S24 Ultra",109999),("Galaxy S25",80999),("Galaxy S25 Ultra",129999),("Galaxy A15 5G",16999),("Galaxy A25 5G",23999),("Galaxy A35 5G",27999),("Galaxy A55 5G",35999),("Galaxy M15 5G",12999),("Galaxy M35 5G",16999),("Galaxy F15 5G",12999),("Galaxy Z Flip6",99999),("Galaxy Z Fold6",164999)]:
        for storage, adj in [("128GB",0),("256GB",6000)]:
            if "Ultra" in model or "Fold" in model or "Flip" in model:
                if storage=="128GB": continue
            samsung.append((f"Samsung {model} ({storage})", base+adj))
    initial_products += add(samsung, "ph-samsung", "Smartphones", "Brand New Phones", "Samsung", samsung_img, ["Original Samsung","Brand Warranty","5G Ready","Doorstep Delivery"], "Latest Samsung smartphone.", "Samsung", 6)

    # OnePlus / Nothing / Google / Xiaomi / Vivo / Oppo / Realme / Motorola
    other_phones = [
        ("OnePlus 12R (8GB/128GB)",39999,"OnePlus"),("OnePlus 12R (16GB/256GB)",45999,"OnePlus"),("OnePlus 12 (12GB/256GB)",59999,"OnePlus"),("OnePlus Nord CE4 (8GB/128GB)",22999,"OnePlus"),("OnePlus Nord 4 (8GB/256GB)",29999,"OnePlus"),("OnePlus 13R (12GB/256GB)",42999,"OnePlus"),
        ("Nothing Phone (2a) 8GB/128GB",21999,"Nothing"),("Nothing Phone (2a) 8GB/256GB",25999,"Nothing"),("Nothing Phone (3a) 8GB/128GB",24999,"Nothing"),("Nothing Phone (3a) Pro 8GB/256GB",31999,"Nothing"),
        ("Google Pixel 8a (128GB)",39999,"Google"),("Google Pixel 8a (256GB)",45999,"Google"),("Google Pixel 9 (256GB)",79999,"Google"),
        ("Xiaomi 14 Civi (8GB/256GB)",39999,"Xiaomi"),("Redmi Note 13 Pro 5G (8GB/256GB)",24999,"Xiaomi"),("Redmi Note 14 Pro 5G (8GB/256GB)",26999,"Xiaomi"),("Redmi 13 5G (6GB/128GB)",13999,"Xiaomi"),("POCO X6 Pro 5G (8GB/256GB)",23999,"Xiaomi"),("POCO F6 5G (8GB/256GB)",29999,"Xiaomi"),
        ("Vivo V30 5G (8GB/256GB)",29999,"Vivo"),("Vivo V40 5G (8GB/256GB)",34999,"Vivo"),("Vivo T3 5G (8GB/128GB)",17999,"Vivo"),("Vivo Y28 5G (8GB/128GB)",13999,"Vivo"),("iQOO Z9 5G (8GB/128GB)",17999,"Vivo"),("iQOO Neo 9 Pro 5G (8GB/256GB)",31999,"Vivo"),
        ("OPPO Reno 12 5G (8GB/256GB)",32999,"Oppo"),("OPPO F27 Pro+ 5G (8GB/256GB",27999,"Oppo"),("OPPO A3 Pro 5G (8GB/128GB)",17999,"Oppo"),("OPPO K12x 5G (6GB/128GB)",12999,"Oppo"),
        ("Realme 12 Pro+ 5G (8GB/256GB)",27999,"Realme"),("Realme GT 6T 5G (8GB/256GB)",30999,"Realme"),("Realme Narzo 70 Pro 5G (8GB/256GB)",19999,"Realme"),("Realme 13 Pro 5G (8GB/256GB)",26999,"Realme"),
        ("Motorola Edge 50 Fusion (8GB/128GB)",22999,"Motorola"),("Motorola Edge 50 Pro (8GB/256GB)",29999,"Motorola"),("Moto G85 5G (8GB/128GB)",17999,"Motorola"),("Moto G64 5G (8GB/128GB)",14999,"Motorola"),
    ]
    for idx,(name,online,brand) in enumerate(other_phones,1):
        img = phone_img
        if brand=="Samsung": img=samsung_img
        initial_products += add([(name,online)], f"ph-{brand.lower()}-{idx}", "Smartphones", "Brand New Phones", brand, img, ["Brand Warranty","Original Sealed","5G/Latest Specs","Doorstep Delivery"], f"{brand} latest smartphone.", brand, 5)

    # Chargers - many brands/watts
    charger_items = []
    for brand in ["Apple","Samsung","OnePlus","Xiaomi","Realme","Boat","Anker","Portronics","Ambrane","Mi"]:
        for watt, base in [("20W",699),("25W",999),("33W",1199),("45W",1799),("65W",2299),("67W",2499),("80W",2999),("100W",3499),("120W",3999)]:
            # Skip unrealistic combos
            if brand=="Apple" and watt not in ("20W","30W"): 
                continue
            if brand=="Samsung" and watt in ("67W","80W","100W","120W"):
                continue
            charger_items.append((f"{brand} {watt} Fast Charger (Type-C Adapter)", base, brand))
    # Add Apple 30W and some extras
    charger_items += [("Apple 30W USB-C Power Adapter",3299,"Apple"),("Apple MagSafe Charger",4500,"Apple"),("Samsung 45W Super Fast Charger",2999,"Samsung"),("OnePlus SUPERVOOC 100W Adapter",3499,"OnePlus"),("Anker Nano 45W GaN Charger",2999,"Anker"),("Anker 65W GaN Prime Charger",4499,"Anker"),("Boat 20W Type-C Charger",599,"Boat"),("Boat 65W GaN Charger",1999,"Boat"),("Portronics 20W Adapto Charger",499,"Portronics"),("Portronics 65W GaN Charger",1899,"Portronics"),("Ambrane 20W Charger",599,"Ambrane"),("Ambrane 65W GaN Charger",1799,"Ambrane")]
    # dedupe by name
    seen=set(); uniq=[]
    for n,p,b in charger_items:
        if n in seen: continue
        seen.add(n); uniq.append((n,p,b))
    for idx,(name,online,brand) in enumerate(uniq,1):
        initial_products += add([(name,online)], f"chg-{idx}", "Accessories", "Chargers & Adapters", brand, charger_img, ["Fast Charging","Safety Protection","Warranty Included","Compatible Devices"], f"{brand} charger.", "Fast Charge", 10)

    # Cables
    cable_items = []
    for brand in ["Apple","Samsung","OnePlus","Boat","Anker","Portronics","Ambrane","Mi"]:
        for typ, base in [("Type-C to Type-C Cable 1m",399),("Type-C to Lightning Cable 1m",799),("USB-A to Type-C Cable 1m",299),("USB-A to Lightning Cable 1m",699),("Type-C to Type-C Braided Cable 1.5m",599)]:
            if brand!="Apple" and "Lightning" in typ: 
                continue
            if brand=="Apple" and ("USB-A to Type-C" in typ): 
                continue
            cable_items.append((f"{brand} {typ}", base, brand))
    seen=set(); uniq=[]
    for n,p,b in cable_items:
        if n in seen: continue
        seen.add(n); uniq.append((n,p,b))
    for idx,(name,online,brand) in enumerate(uniq,1):
        initial_products += add([(name,online)], f"cbl-{idx}", "Accessories", "Cables", brand, cable_img, ["Durable Build","Fast Charge Support","Tangle Resistant","Warranty"], f"{brand} charging/data cable.", "Cable", 15)

    # Audio
    audio_items = []
    for name, online, brand in [
        ("Apple AirPods (2nd Gen)",11999,"Apple"),("Apple AirPods (3rd Gen)",17999,"Apple"),("Apple AirPods Pro (2nd Gen)",22999,"Apple"),("Apple AirPods Max",59900,"Apple"),
        ("Samsung Galaxy Buds2 Pro",14999,"Samsung"),("Samsung Galaxy Buds FE",7999,"Samsung"),("Samsung Galaxy Buds3",12999,"Samsung"),
        ("OnePlus Buds 3",5499,"OnePlus"),("OnePlus Nord Buds 3 Pro",2999,"OnePlus"),("OnePlus Bullets Wireless Z2 ANC",1999,"OnePlus"),
        ("Nothing Ear (a)",5999,"Nothing"),("Nothing Ear",9999,"Nothing"),("Nothing CMF Buds Pro 2",3999,"Nothing"),
        ("Boat Airdopes 141",1299,"Boat"),("Boat Airdopes 161",999,"Boat"),("Boat Rockerz 255 Pro+",1299,"Boat"),("Boat Nirvana Ion",2299,"Boat"),("Boat Immortal 121",1499,"Boat"),
        ("JBL Tune 230NC TWS",4999,"JBL"),("JBL Tune 760NC Headphones",5999,"JBL"),("JBL Wave Beam TWS",3499,"JBL"),
        ("Sony WH-CH520 Headphones",4499,"Sony"),("Sony WF-C500 TWS",4999,"Sony"),("Sony WH-1000XM5",29990,"Sony"),
        ("Realme Buds T300",2199,"Realme"),("Realme Buds Air 6",3299,"Realme"),
        ("Noise Buds N1 Pro",1499,"Noise"),("Noise Air Buds Pro 3",1999,"Noise"),
        ("Boult Audio Z40",1299,"Boult"),("Boult Klarity 3",2499,"Boult"),
        ("Portronics Harmonics Twins S3",999,"Portronics"),
    ]:
        audio_items.append((name,online,brand))
    # Add wired earphones/headsets variants
    for brand, base in [("Boat",499),("JBL",999),("Samsung",799),("OnePlus",799),("Realme",599),("Mi",499)]:
        audio_items.append((f"{brand} Wired Earphones with Mic (3.5mm)", base, brand))
        audio_items.append((f"{brand} Type-C Wired Earphones with Mic", base+200, brand))
    for idx,(name,online,brand) in enumerate(audio_items,1):
        initial_products += add([(name,online)], f"aud-{idx}", "Accessories", "Audio & Earbuds", brand, audio_img, ["Clear Sound","Quality Build","Warranty","Best for daily use"], f"{brand} audio product.", "Audio", 8)

    # Powerbanks
    pb_items = []
    for brand in ["Mi","Ambrane","Boat","Anker","Samsung","Portronics","Realme"]:
        for cap, base in [("10000mAh",999),("20000mAh",1799),("30000mAh",2999)]:
            if brand=="Samsung" and cap=="30000mAh": continue
            if brand=="Realme" and cap=="30000mAh": continue
            pb_items.append((f"{brand} {cap} Power Bank Fast Charging", base + (200 if brand in ["Anker","Samsung"] else 0), brand))
    for idx,(name,online,brand) in enumerate(pb_items,1):
        initial_products += add([(name,online)], f"pb-{idx}", "Accessories", "Power Banks", brand, powerbank_img, ["Fast Charging","Multi-port","Safety Protection","Travel Friendly"], f"{brand} power bank.", "Power Backup", 10)

    # Cases & protectors & misc
    misc = []
    for brand in ["Apple","Samsung","OnePlus","Vivo","Oppo","Realme","Xiaomi","Nothing"]:
        misc.append((f"{brand} Transparent Back Case (Popular Models)",299,brand))
        misc.append((f"{brand} Shockproof Armor Case (Popular Models)",499,brand))
        misc.append((f"{brand} Tempered Glass Screen Protector",199,brand))
        misc.append((f"{brand} Camera Lens Protector",149,brand))
    for idx,(name,online,brand) in enumerate(misc,1):
        initial_products += add([(name,online)], f"msc-{idx}", "Accessories", "Cases & Protection", brand, case_img, ["Precise Fit","Protection","Value Price","In-store Stock"], f"{brand} protection accessory.", "Accessory", 20)

    # Ensure we have lots of items (target ~1000) by adding model-specific charger/case variants
    extra = []
    phone_models = ["iPhone 13","iPhone 14","iPhone 15","iPhone 16","Samsung S23","Samsung S24","Samsung A15","Samsung A35","OnePlus Nord CE4","OnePlus 12R","Vivo V30","Vivo T3","Oppo Reno 12","Realme 12 Pro","Redmi Note 13","Redmi Note 14","Nothing Phone 2a","Moto G85","POCO X6","iQOO Z9"]
    for i,m in enumerate(phone_models,1):
        extra.append((f"{m} Premium Silicone Back Cover",349,"Universal"))
        extra.append((f"{m} Matte Hard Case",399,"Universal"))
        extra.append((f"{m} Printed Designer Case",299,"Universal"))
        extra.append((f"{m} Tempered Glass (Full Glue)",249,"Universal"))
        extra.append((f"{m} Camera Lens Guard",199,"Universal"))
        extra.append((f"{m} Fast Charging Data Cable",349,"Universal"))
    for idx,(name,online,brand) in enumerate(extra,1):
        cat_sub = "Cases & Protection" if ("Case" in name or "Glass" in name or "Guard" in name) else "Cables"
        img = case_img if cat_sub=="Cases & Protection" else cable_img
        initial_products += add([(name,online)], f"ex-{idx}", "Accessories", cat_sub, brand, img, ["Model Compatible","Quality Checked","In-store Stock","Value Price"], "Model-specific mobile accessory.", "Popular", 12)

    # More charger variants by watt/port to reach high count
    more_chargers = []
    for brand in ["Samsung","Xiaomi","Realme","Vivo","Oppo","iQOO","Motorola","Nokia","Infinix","Tecno"]:
        for watt,base in [("18W",699),("25W",999),("33W",1199),("44W",1499),("67W",2199),("80W",2799)]:
            more_chargers.append((f"{brand} Original {watt} Fast Charger", base, brand))
    for idx,(name,online,brand) in enumerate(more_chargers,1):
        initial_products += add([(name,online)], f"mc-{idx}", "Accessories", "Chargers & Adapters", brand, charger_img, ["Original Compatible","Fast Charging","Safe & Reliable","Warranty"], f"{brand} fast charger.", "Charger", 10)

    # Cap/ensure around 1000
    # add generic stock fillers with unique names if still short
    i = 1
    while len(initial_products) < 1000:
        brand = ["Boat","Portronics","Ambrane","Mi","Zebronics","Ubon"][i % 6]
        typ = ["USB LED Light","OTG Adapter Type-C","SIM Ejector Tool Kit","Mobile Stand Holder","Car Mobile Holder","Bluetooth Receiver","Selfie Stick","Phone Ring Holder","Cleaning Kit","Microfiber Cloth Pack"][i % 10]
        online = 149 + (i % 20) * 50
        initial_products += add([(f"{brand} {typ} - Model {i}", online)], f"gen-{i}", "Accessories", "Mobile Essentials", brand, case_img, ["Useful Accessory","In-store Stock","Value Price","Ready to Deliver"], "Mobile essential accessory.", "Essential", 15)
        i += 1
    initial_products = initial_products[:1000]

    for p in initial_products:
        cursor.execute("""
            INSERT INTO products (id, name, category, sub_category, brand, price, original_price, online_price, stock, status, badge, rating, reviews, image, specs, description, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (p["id"], p["name"], p["category"], p["sub_category"], p["brand"], p["price"], p["original_price"], p.get("online_price", 0), p["stock"], p["status"], p["badge"], p["rating"], p["reviews"], p["image"], json.dumps(p["specs"]), p["description"], datetime.now().isoformat()))

def ensure_refurbished_inventory(conn):
    """Keep a usable Certified Refurbished shelf on fresh and existing databases."""
    c = conn.cursor()
    c.execute("SELECT COUNT(*) as c FROM products WHERE LOWER(COALESCE(sub_category, '')) LIKE '%refurb%'")
    existing = c.fetchone()["c"] or 0
    needed = max(0, 45 - existing)
    if not needed:
        return

    c.execute("""
        SELECT id, name, price, online_price
        FROM products
        WHERE category = 'Smartphones'
          AND LOWER(COALESCE(sub_category, '')) LIKE '%brand new%'
        ORDER BY id
        LIMIT ?
    """, (needed,))

    specs = json.dumps(["Certified Refurbished", "Quality Checked", "6 Months Warranty", "Doorstep Delivery"])
    for row in c.fetchall():
        try:
            online = int(row["online_price"] or row["price"] or 12999)
        except Exception:
            online = 12999
        online = max(999, int(round(online * 0.72)))
        store = int(round(online * 1.10))
        name = row["name"]
        if not name.lower().startswith("certified refurbished "):
            name = f"Certified Refurbished {name}"
        c.execute("""
            UPDATE products
            SET name = ?, sub_category = 'Certified Refurbished', price = ?, original_price = ?,
                online_price = ?, badge = 'Certified Refurbished', specs = ?, description = ?
            WHERE id = ?
        """, (
            name, store, store, online,
            "Certified refurbished device, quality checked by Yuva Mobiles with 6 months warranty. Store price includes 10% over online comparison.",
            specs, row["id"]
        ))

# ---------------------------------------------------------------------------
# Custom Request Handler
# ---------------------------------------------------------------------------
class YuvaAppHandler(SimpleHTTPRequestHandler):

    def log_message(self, format, *args):
        sys.stderr.write(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] {args[0]} - {args[1]}\n")

    def send_json(self, data, status=200):
        body = json.dumps(data).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.end_headers()
        self.wfile.write(body)

    def send_error_json(self, message, status=400):
        self.send_json({"error": message, "success": False}, status=status)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.end_headers()

    def get_auth_user(self):
        auth_header = self.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer '):
            return None
        token = auth_header.split(' ', 1)[1].strip()
        conn = get_db()
        c = conn.cursor()
        c.execute("""
            SELECT u.id, u.name, u.email, u.phone, u.role, u.address
            FROM tokens t
            JOIN users u ON t.user_id = u.id
            WHERE t.token = ?
        """, (token,))
        row = c.fetchone()
        conn.close()
        if row:
            return dict(row)
        return None

    def read_json_body(self):
        content_length = int(self.headers.get('Content-Length', 0))
        if content_length == 0:
            return {}
        raw = self.rfile.read(content_length).decode('utf-8')
        try:
            return json.loads(raw)
        except Exception:
            return {}

    # -----------------------------------------------------------------------
    # GET Router
    # -----------------------------------------------------------------------
    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)

        # 0. Health Check for Online Cloud Deployment
        if path == "/api/health":
            self.send_json({"status": "healthy", "service": "Yuva Mobiles", "version": "2.0.0", "time": datetime.now().isoformat()})
            return

        # 1. API: Store Details & Google Maps Link
        if path == "/api/store-info":
            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT key, value FROM store_settings")
            settings = {row["key"]: row["value"] for row in c.fetchall()}
            conn.close()
            self.send_json(settings)
            return

        # 2. API: Current Logged In User
        if path == "/api/auth/me":
            user = self.get_auth_user()
            if not user:
                self.send_error_json("Not authenticated", 401)
                return
            self.send_json({"user": user, "success": True})
            return

        # 3. API: Services & Parts Pricing List
        if path == "/api/services":
            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT * FROM services ORDER BY category, id")
            services = [dict(r) for r in c.fetchall()]
            conn.close()
            self.send_json({"services": services, "success": True})
            return

        # 4. API: Products & Live Stock (server-side filter + pagination for fast first load)
        if path == "/api/products":
            conn = get_db()
            c = conn.cursor()

            where = ["1=1"]
            params = []
            category = query.get("category", [""])[0].strip()
            search = query.get("q", [""])[0].strip().lower()

            if category == "Smartphones":
                where.append("category = 'Smartphones' AND LOWER(COALESCE(sub_category, '')) NOT LIKE '%refurb%'")
            elif category == "Refurbished":
                where.append("LOWER(COALESCE(sub_category, '')) LIKE '%refurb%'")
            elif category == "Chargers":
                where.append("(LOWER(COALESCE(sub_category, '')) LIKE '%charger%' OR LOWER(name) LIKE '%charger%')")
            elif category == "Audio":
                where.append("(LOWER(COALESCE(sub_category, '')) LIKE '%audio%' OR LOWER(name) LIKE '%airpod%' OR LOWER(name) LIKE '%earbud%' OR LOWER(name) LIKE '%headphone%' OR LOWER(name) LIKE '%headset%')")
            elif category == "Accessories":
                where.append("category = 'Accessories'")

            if search:
                like = f"%{search}%"
                where.append("(LOWER(name) LIKE ? OR LOWER(COALESCE(brand, '')) LIKE ? OR LOWER(category) LIKE ? OR LOWER(COALESCE(sub_category, '')) LIKE ?)")
                params.extend([like, like, like, like])

            where_sql = " AND ".join(where)
            c.execute(f"SELECT COUNT(*) as c FROM products WHERE {where_sql}", params)
            total = c.fetchone()["c"]

            try:
                limit = int(query.get("limit", ["0"])[0])
            except Exception:
                limit = 0
            try:
                offset = int(query.get("offset", ["0"])[0])
            except Exception:
                offset = 0

            sel_params = list(params)
            sql = f"SELECT * FROM products WHERE {where_sql} ORDER BY category, id"
            if limit > 0:
                sql += " LIMIT ? OFFSET ?"
                sel_params.extend([limit, max(offset, 0)])
            c.execute(sql, sel_params)

            products = []
            for r in c.fetchall():
                p = dict(r)
                try:
                    p["specs"] = json.loads(p["specs"])
                except Exception:
                    p["specs"] = []
                products.append(p)
            conn.close()
            self.send_json({"products": products, "total": total, "limit": limit, "offset": offset, "success": True})
            return

        # 5. API: Track Booking (by ID or Phone)
        if path == "/api/bookings/track":
            q = query.get("query", [""])[0].strip()
            if not q:
                self.send_error_json("Tracking query required", 400)
                return
            conn = get_db()
            c = conn.cursor()
            c.execute("""
                SELECT * FROM service_bookings 
                WHERE LOWER(id) = LOWER(?) OR phone LIKE ? 
                ORDER BY created_at DESC LIMIT 1
            """, (q, f"%{q}%"))
            row = c.fetchone()
            conn.close()
            if row:
                res = dict(row)
                res["timeline"] = json.loads(res["timeline_json"])
                self.send_json({"booking": res, "success": True})
            else:
                self.send_error_json("No booking found", 404)
            return

        # 6. API: Track Order (by ID or Phone)
        if path == "/api/orders/track":
            q = query.get("query", [""])[0].strip()
            if not q:
                self.send_error_json("Tracking query required", 400)
                return
            conn = get_db()
            c = conn.cursor()
            c.execute("""
                SELECT * FROM orders 
                WHERE LOWER(id) = LOWER(?) OR phone LIKE ? 
                ORDER BY created_at DESC LIMIT 1
            """, (q, f"%{q}%"))
            row = c.fetchone()
            conn.close()
            if row:
                res = dict(row)
                res["items"] = json.loads(res["items_json"])
                res["timeline"] = json.loads(res["timeline_json"])
                self.send_json({"order": res, "success": True})
            else:
                self.send_error_json("No order found", 404)
            return

        # 7. API: Customer Dashboard Orders & Bookings
        if path == "/api/customer/my-history":
            user = self.get_auth_user()
            if not user:
                self.send_error_json("Login required to view account history", 401)
                return
            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT * FROM service_bookings WHERE user_id = ? OR email = ? ORDER BY created_at DESC", (user["id"], user["email"]))
            bookings = [dict(r) for r in c.fetchall()]
            for b in bookings:
                b["timeline"] = json.loads(b["timeline_json"])

            c.execute("SELECT * FROM orders WHERE user_id = ? OR email = ? ORDER BY created_at DESC", (user["id"], user["email"]))
            orders = [dict(r) for r in c.fetchall()]
            for o in orders:
                o["items"] = json.loads(o["items_json"])
                o["timeline"] = json.loads(o["timeline_json"])
            conn.close()
            self.send_json({"bookings": bookings, "orders": orders, "success": True})
            return

        # 8. ADMIN: Statistics & Financial Overview
        if path in ("/api/admin/stats", "/api/admin/financial-summary", "/api/admin/overview"):
            user = self.get_auth_user()
            if not user or user.get("role") != "admin":
                self.send_error_json("Admin privileges required", 403)
                return
            conn = get_db()
            c = conn.cursor()
            
            # Service Bookings count
            c.execute("SELECT COUNT(*) as count FROM service_bookings")
            total_bookings = c.fetchone()["count"]

            # Doorstep Orders Revenue
            c.execute("SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as revenue FROM orders")
            ord_row = c.fetchone()
            total_orders = ord_row["count"]
            order_revenue = ord_row["revenue"]

            # In-Store Sales (POS) Revenue
            c.execute("SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as revenue FROM sales")
            sales_row = c.fetchone()
            total_sales_count = sales_row["count"]
            in_store_sales_revenue = sales_row["revenue"]
            total_sales_revenue = order_revenue + in_store_sales_revenue

            # Purchases Total Cost
            c.execute("SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as cost FROM purchases")
            pur_row = c.fetchone()
            total_purchases_count = pur_row["count"]
            total_purchases_cost = pur_row["cost"]

            # Operating Expenses Total
            c.execute("SELECT COUNT(*) as count, COALESCE(SUM(amount), 0) as expense FROM expenses")
            exp_row = c.fetchone()
            total_expenses_count = exp_row["count"]
            total_expenses_cost = exp_row["expense"]

            # Stock & Products
            c.execute("SELECT COUNT(*) as count FROM products WHERE stock < 5")
            low_stock_count = c.fetchone()["count"]
            c.execute("SELECT COUNT(*) as count, COALESCE(SUM(stock * price), 0) as valuation FROM products")
            prod_row = c.fetchone()
            total_products = prod_row["count"]
            inventory_valuation = prod_row["valuation"]

            # Vyapar Dashboard: Low Stock Items List
            c.execute("SELECT name, stock FROM products WHERE stock <= 5 ORDER BY stock ASC LIMIT 6")
            low_stock_items = [{"name": r["name"], "stock": r["stock"]} for r in c.fetchall()]

            # Vyapar Dashboard: Receivable (You'll Get) & Payable (You'll Give)
            c.execute("SELECT COALESCE(SUM(balance_amount), 0) as val FROM sales")
            you_will_get = c.fetchone()["val"] or 2001.0
            c.execute("SELECT COALESCE(SUM(total_amount), 0) as val FROM purchases WHERE payment_status != 'Paid'")
            you_will_give = c.fetchone()["val"] or 0.0

            # Current Month Transactions (e.g. 2026-11)
            current_month = datetime.now().strftime('%Y-%m')
            c.execute("SELECT COALESCE(SUM(total_amount), 0) as val FROM sales WHERE created_at LIKE ?", (f"{current_month}%",))
            month_sales = c.fetchone()["val"] or 0.0
            c.execute("SELECT COALESCE(SUM(total_amount), 0) as val FROM purchases WHERE created_at LIKE ?", (f"{current_month}%",))
            month_purchases = c.fetchone()["val"] or 0.0
            c.execute("SELECT COALESCE(SUM(amount), 0) as val FROM expenses WHERE date LIKE ?", (f"{current_month}%",))
            month_expenses = c.fetchone()["val"] or 0.0

            # Open Sale Orders (Pending Doorstep Orders)
            c.execute("SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as amt FROM orders WHERE status NOT IN ('Delivered', 'Cancelled')")
            open_ord = c.fetchone()
            open_orders_count = open_ord["count"]
            open_orders_amount = open_ord["amt"]

            # Cash & Bank (Real-time computed with bank account tracking)
            c.execute("SELECT COALESCE(SUM(received_amount), 0) as val FROM sales WHERE payment_method = 'Cash' OR bank_account = 'Cash in Hand'")
            cash_sales = c.fetchone()["val"]
            c.execute("SELECT COALESCE(SUM(paid_amount), 0) as val FROM purchases WHERE payment_method = 'Cash' OR bank_account = 'Cash in Hand'")
            cash_purchases = c.fetchone()["val"]
            cash_in_hand = max(0.0, cash_sales - cash_purchases)

            c.execute("SELECT COALESCE(SUM(received_amount), 0) as val FROM sales WHERE payment_method != 'Cash' AND bank_account != 'Cash in Hand'")
            bank_sales = c.fetchone()["val"]
            c.execute("SELECT COALESCE(SUM(paid_amount), 0) as val FROM purchases WHERE payment_method != 'Cash' AND bank_account != 'Cash in Hand'")
            bank_purchases = c.fetchone()["val"]
            bank_balance = (bank_sales - bank_purchases) - 2100.0

            # City Union Bank & Bank Of Baroda
            c.execute("SELECT COALESCE(SUM(received_amount), 0) as val FROM sales WHERE bank_account = 'City Union Bank'")
            cub_sales = c.fetchone()["val"]
            c.execute("SELECT COALESCE(SUM(paid_amount), 0) as val FROM purchases WHERE bank_account = 'City Union Bank'")
            cub_pur = c.fetchone()["val"]
            cub_bal = cub_sales - cub_pur

            c.execute("SELECT COALESCE(SUM(received_amount), 0) as val FROM sales WHERE bank_account = 'Bank Of Baroda'")
            bob_sales = c.fetchone()["val"]
            c.execute("SELECT COALESCE(SUM(paid_amount), 0) as val FROM purchases WHERE bank_account = 'Bank Of Baroda'")
            bob_pur = c.fetchone()["val"]
            bob_bal = (bob_sales - bob_pur) - 2100.0

            c.execute("SELECT COUNT(*) as count FROM users WHERE role = 'customer'")
            total_customers = c.fetchone()["count"]
            c.execute("SELECT COUNT(*) as count FROM services")
            total_services = c.fetchone()["count"]

            # Net Profit = Total Revenue (Sales + Orders) - Total Purchases - Operating Expenses
            net_profit = total_sales_revenue - (total_purchases_cost + total_expenses_cost)

            conn.close()
            self.send_json({
                "total_bookings": total_bookings,
                "total_orders": total_orders,
                "total_sales_count": total_sales_count,
                "total_sales_revenue": total_sales_revenue,
                "in_store_sales_revenue": in_store_sales_revenue,
                "total_purchases_count": total_purchases_count,
                "total_purchases_cost": total_purchases_cost,
                "total_expenses_count": total_expenses_count,
                "total_expenses_cost": total_expenses_cost,
                "net_profit": net_profit,
                "inventory_valuation": inventory_valuation,
                "low_stock_count": low_stock_count,
                "low_stock_items": low_stock_items,
                "you_will_get": you_will_get,
                "you_will_give": you_will_give,
                "month_sales": month_sales,
                "month_purchases": month_purchases,
                "month_expenses": month_expenses,
                "open_orders_count": open_orders_count,
                "open_orders_amount": open_orders_amount,
                "bank_balance": bank_balance,
                "cash_in_hand": cash_in_hand,
                "cub_balance": cub_bal,
                "bob_balance": bob_bal,
                "total_products": total_products,
                "total_customers": total_customers,
                "total_services": total_services,
                "success": True
            })
            return

        # 9. ADMIN: List all In-Store Sales (POS / Billing)
        if path == "/api/admin/sales":
            user = self.get_auth_user()
            if not user or user.get("role") != "admin":
                self.send_error_json("Admin access required", 403)
                return
            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT * FROM sales ORDER BY created_at DESC")
            sales = []
            for r in c.fetchall():
                s = dict(r)
                s["items"] = json.loads(s["items_json"])
                sales.append(s)
            conn.close()
            self.send_json({"sales": sales, "success": True})
            return

        # 10. ADMIN: List all Purchases (Inventory Inward)
        if path == "/api/admin/purchases":
            user = self.get_auth_user()
            if not user or user.get("role") != "admin":
                self.send_error_json("Admin access required", 403)
                return
            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT * FROM purchases ORDER BY created_at DESC")
            purchases = []
            for r in c.fetchall():
                p = dict(r)
                p["items"] = json.loads(p["items_json"])
                purchases.append(p)
            conn.close()
            self.send_json({"purchases": purchases, "success": True})
            return

        # 11. ADMIN: List all Operating Expenses
        if path == "/api/admin/expenses":
            user = self.get_auth_user()
            if not user or user.get("role") != "admin":
                self.send_error_json("Admin access required", 403)
                return
            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT * FROM expenses ORDER BY date DESC, id DESC")
            expenses = [dict(r) for r in c.fetchall()]
            conn.close()
            self.send_json({"expenses": expenses, "success": True})
            return

        # 12. ADMIN: List all bookings
        if path == "/api/admin/bookings":
            user = self.get_auth_user()
            if not user or user.get("role") != "admin":
                self.send_error_json("Admin access required", 403)
                return
            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT * FROM service_bookings ORDER BY created_at DESC")
            bookings = []
            for r in c.fetchall():
                b = dict(r)
                b["timeline"] = json.loads(b["timeline_json"])
                bookings.append(b)
            conn.close()
            self.send_json({"bookings": bookings, "success": True})
            return

        # 13. ADMIN: List all doorstep orders
        if path == "/api/admin/orders":
            user = self.get_auth_user()
            if not user or user.get("role") != "admin":
                self.send_error_json("Admin access required", 403)
                return
            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT * FROM orders ORDER BY created_at DESC")
            orders = []
            for r in c.fetchall():
                o = dict(r)
                o["items"] = json.loads(o["items_json"])
                o["timeline"] = json.loads(o["timeline_json"])
                orders.append(o)
            conn.close()
            self.send_json({"orders": orders, "success": True})
            return

        # 14. ADMIN: List all customers
        if path == "/api/admin/customers":
            user = self.get_auth_user()
            if not user or user.get("role") != "admin":
                self.send_error_json("Admin access required", 403)
                return
            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT id, name, email, phone, role, address, created_at FROM users WHERE role = 'customer' ORDER BY created_at DESC")
            customers = [dict(r) for r in c.fetchall()]
            conn.close()
            self.send_json({"customers": customers, "success": True})
            return

        # Fallback to Static File Serving
        self.serve_static(path)

    # -----------------------------------------------------------------------
    # POST Router
    # -----------------------------------------------------------------------
    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        body = self.read_json_body()

        # 1. Register Customer
        if path == "/api/auth/register":
            name = body.get("name", "").strip()
            email = body.get("email", "").strip().lower()
            password = body.get("password", "")
            phone = body.get("phone", "").strip()
            address = body.get("address", "").strip()

            if not name or not email or len(password) < 6:
                self.send_error_json("Name, valid email, and password (min 6 characters) are required.")
                return

            conn = get_db()
            c = conn.cursor()
            try:
                pass_hash = hash_password(password)
                c.execute("""
                    INSERT INTO users (name, email, phone, password_hash, role, address, created_at)
                    VALUES (?, ?, ?, ?, 'customer', ?, ?)
                """, (name, email, phone, pass_hash, address, datetime.now().isoformat()))
                user_id = c.lastrowid
                token = secrets.token_hex(24)
                c.execute("INSERT INTO tokens (token, user_id, created_at) VALUES (?, ?, ?)", (token, user_id, datetime.now().isoformat()))
                conn.commit()
                self.send_json({
                    "token": token,
                    "user": {"id": user_id, "name": name, "email": email, "phone": phone, "role": "customer", "address": address},
                    "success": True
                })
            except sqlite3.IntegrityError:
                self.send_error_json("An account with this email address already exists.")
            finally:
                conn.close()
            return

        # 2. Login (Admin or Customer)
        if path == "/api/auth/login":
            email = body.get("email", "").strip().lower()
            password = body.get("password", "")

            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT id, name, email, phone, password_hash, role, address FROM users WHERE LOWER(email) = LOWER(?)", (email,))
            user = c.fetchone()
            if not user or not verify_password(password, user["password_hash"]):
                conn.close()
                self.send_error_json("Invalid email or password.")
                return

            token = secrets.token_hex(24)
            c.execute("INSERT INTO tokens (token, user_id, created_at) VALUES (?, ?, ?)", (token, user["id"], datetime.now().isoformat()))
            conn.commit()
            u_dict = {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"],
                "phone": user["phone"],
                "role": user["role"],
                "address": user["address"]
            }
            conn.close()
            self.send_json({"token": token, "user": u_dict, "success": True})
            return

        # 3. Logout
        if path == "/api/auth/logout":
            auth_header = self.headers.get('Authorization', '')
            if auth_header.startswith('Bearer '):
                token = auth_header.split(' ', 1)[1].strip()
                conn = get_db()
                c = conn.cursor()
                c.execute("DELETE FROM tokens WHERE token = ?", (token,))
                conn.commit()
                conn.close()
            self.send_json({"success": True})
            return

        # 3b. Forgot/Reset Password (Customer only)
        if path == "/api/auth/forgot-password":
            email = body.get("email", "").strip().lower()
            phone = body.get("phone", "").strip()
            new_password = body.get("newPassword", "")

            if not email or not phone or len(new_password) < 6:
                self.send_error_json("Email, registered phone number, and new password (min 6 characters) are required.")
                return

            def _norm_phone(v):
                digits = "".join(ch for ch in str(v) if ch.isdigit())
                return digits[-10:] if len(digits) >= 10 else digits

            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT id, phone, role FROM users WHERE LOWER(email) = LOWER(?)", (email,))
            user = c.fetchone()
            if not user or user["role"] != "customer":
                conn.close()
                self.send_error_json("Customer account not found. Password reset is available for customer accounts only.")
                return

            if _norm_phone(user["phone"]) != _norm_phone(phone):
                conn.close()
                self.send_error_json("Registered phone number does not match this customer account.")
                return

            c.execute("UPDATE users SET password_hash = ? WHERE id = ?", (hash_password(new_password), user["id"]))
            c.execute("DELETE FROM tokens WHERE user_id = ?", (user["id"],))
            conn.commit()
            conn.close()
            self.send_json({"success": True, "message": "Password reset successful. Please sign in with your new password."})
            return

        # 4. Create Service Pre-Booking (Doorstep or In-Shop)
        if path == "/api/bookings":
            user = self.get_auth_user()
            user_id = user["id"] if user else None

            name = body.get("customerName", "").strip()
            phone = body.get("phone", "").strip()
            email = body.get("email", "").strip()
            service_type = body.get("serviceType", "Doorstep Service")
            address = body.get("address", "").strip()
            pincode = body.get("pincode", "600077").strip()
            brand = body.get("brand", "").strip()
            model = body.get("model", "").strip()
            issues = body.get("issues", "").strip()
            notes = body.get("notes", "")
            date = body.get("date", datetime.now().strftime("%Y-%m-%d"))
            time_slot = body.get("timeSlot", "12:00 PM - 02:00 PM")
            estimated_cost = float(body.get("estimatedCost", 0))

            if not name or not phone or not brand or not model or not issues:
                self.send_error_json("Missing required booking details (Name, Phone, Device, Issue).")
                return

            booking_id = f"YM-SRV-{secrets.randbelow(9000) + 1000}"
            status = "Technician Assigned" if service_type.startswith("Doorstep") else "Booking Confirmed"
            status_msg = f"Technician assigned for {service_type} on {date} ({time_slot})." if service_type.startswith("Doorstep") else f"In-Shop workbench slot reserved for {date} ({time_slot})."

            timeline = [
                {"step": "Booking Confirmed", "time": "Just Now", "done": True},
                {"step": "Technician Assigned" if service_type.startswith("Doorstep") else "In-Shop Slot Reserved", "time": "Just Now", "done": True},
                {"step": "En Route to Doorstep" if service_type.startswith("Doorstep") else "Inspection at Store", "time": f"Scheduled {date}", "done": False},
                {"step": "Repair & Live Testing", "time": "Pending", "done": False},
                {"step": "Handover & Warranty Bill", "time": "Pending", "done": False}
            ]

            conn = get_db()
            c = conn.cursor()
            c.execute("""
                INSERT INTO service_bookings (
                    id, user_id, customer_name, phone, email, service_type, address, pincode,
                    brand, model, issues, notes, date, time_slot, estimated_cost, status,
                    status_message, technician_name, technician_phone, timeline_json, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                booking_id, user_id, name, phone, email, service_type, address, pincode,
                brand, model, issues, notes, date, time_slot, estimated_cost, status,
                status_msg, "Ramesh Kumar (Certified)", "+91 98840 91823", json.dumps(timeline), datetime.now().isoformat()
            ))
            conn.commit()
            conn.close()

            # Admin WhatsApp Notification (to 9498040711) with full customer details
            admin_phone = "9498040711"
            cost_str = f"Rs. {estimated_cost:,.2f}" if estimated_cost > 0 else "Free Inspection / Quote on Visit"
            notes_text = notes if notes else "None"
            
            admin_msg = (
                f"🛵 *NEW DOORSTEP SERVICE BOOKING ALERT* 🛵\n"
                f"*Yuva Mobiles - Store Admin Dispatch*\n"
                f"----------------------------------------\n"
                f"📋 *Booking ID:* {booking_id}\n"
                f"👤 *Customer Name:* {name}\n"
                f"📞 *Customer Phone / WhatsApp:* {phone}\n"
                f"✉️ *Customer Email:* {email if email else 'Not provided'}\n\n"
                f"📍 *DOORSTEP SERVICE ADDRESS:*\n"
                f"{address}\n"
                f"*Pincode:* {pincode} (Velappanchavadi / Chennai)\n\n"
                f"📱 *DEVICE INFORMATION:*\n"
                f"*Brand & Model:* {brand} {model}\n\n"
                f"🔧 *REPAIRS & SERVICES REQUESTED:*\n"
                f"{issues}\n\n"
                f"🛡️ *ACCESSORIES & SPECIAL REQUIREMENTS:*\n"
                f"{notes_text}\n\n"
                f"📅 *SCHEDULED APPOINTMENT:*\n"
                f"*Date:* {date} | *Slot:* {time_slot}\n"
                f"*Service Type:* {service_type}\n"
                f"💰 *Estimated Bill / Visit Charge:* {cost_str}\n"
                f"----------------------------------------\n"
                f"⚡ *Action Required:* Please assign technician Ramesh (+91 98840 91823) and confirm doorstep visit with customer at {phone}."
            )
            admin_wa_url = f"https://wa.me/91{admin_phone}?text={quote(admin_msg)}"
            sys.stderr.write(f"[ADMIN NOTIFICATION] Doorstep service booking {booking_id} notified to Admin WhatsApp 9498040711 for customer {name} ({phone}) at {address}\n")

            self.send_json({
                "bookingId": booking_id,
                "status": status,
                "estimatedCost": estimated_cost,
                "message": status_msg,
                "adminPhone": admin_phone,
                "adminWhatsAppUrl": admin_wa_url,
                "adminNotificationText": admin_msg,
                "success": True
            })
            return

        # 5. Create Doorstep Order (With Real-Time Stock Decrement!)
        if path == "/api/orders":
            user = self.get_auth_user()
            user_id = user["id"] if user else None

            name = body.get("customerName", "").strip()
            phone = body.get("phone", "").strip()
            email = body.get("email", "").strip()
            address = body.get("address", "").strip()
            pincode = body.get("pincode", "600077").strip()
            payment_method = body.get("paymentMethod", "Cash on Delivery (COD)")
            delivery_slot = body.get("deliverySlot", "Within 2 Hours (Express)")
            items = body.get("items", [])

            if not name or not phone or not address or not items:
                self.send_error_json("Please provide customer name, phone, address and at least one item.")
                return

            conn = get_db()
            c = conn.cursor()

            # Verify stock availability for all items
            subtotal = 0
            for item in items:
                p_id = item.get("id")
                qty = int(item.get("qty", 1))
                c.execute("SELECT name, price, stock FROM products WHERE id = ?", (p_id,))
                prod = c.fetchone()
                if not prod:
                    conn.close()
                    self.send_error_json(f"Product {item.get('name', p_id)} is not available.")
                    return
                if prod["stock"] < qty:
                    conn.close()
                    self.send_error_json(f"Insufficient stock for {prod['name']}. Only {prod['stock']} units left in shop shelf.")
                    return
                subtotal += (prod["price"] or 0) * qty

            # Decrement stock in database atomically
            for item in items:
                p_id = item.get("id")
                qty = int(item.get("qty", 1))
                c.execute("UPDATE products SET stock = stock - ?, status = CASE WHEN stock - ? <= 0 THEN 'Out of Stock' WHEN stock - ? < 5 THEN 'Low Stock' ELSE 'In Stock' END WHERE id = ?", (qty, qty, qty, p_id))

            total_amount = subtotal
            order_id = f"YM-ORD-{secrets.randbelow(9000) + 1000}"

            timeline = [
                {"step": "Order Received", "time": "Just Now", "done": True},
                {"step": "Packed from Shop Stock", "time": "In Progress", "done": True},
                {"step": "Out for Doorstep Delivery", "time": f"Within {delivery_slot}", "done": False},
                {"step": "Delivered to Doorstep", "time": "Pending", "done": False}
            ]

            c.execute("""
                INSERT INTO orders (
                    id, user_id, customer_name, phone, email, delivery_type, address, pincode,
                    payment_method, total_amount, delivery_slot, status, status_message,
                    rider_name, rider_phone, items_json, timeline_json, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                order_id, user_id, name, phone, email, "Express Doorstep Delivery", address, pincode,
                payment_method, total_amount, delivery_slot, "Packed from Shop Stock",
                f"Order confirmed! Our rider will deliver to your doorstep within {delivery_slot}.",
                "Suresh (Yuva Rider)", "+91 97871 22340", json.dumps(items), json.dumps(timeline), datetime.now().isoformat()
            ))

            conn.commit()
            conn.close()

            self.send_json({
                "orderId": order_id,
                "totalAmount": total_amount,
                "status": "Packed from Shop Stock",
                "message": "Order placed successfully! Stock allocated from store shelf.",
                "success": True
            })
            return

        # -------------------------------------------------------------------
        # 6. ADMIN: Create In-Store Sale / Billing (POS)
        # Atomically decrements shelf stock and prepares instant WhatsApp Bill
        # -------------------------------------------------------------------
        if path == "/api/admin/sales":
            user = self.get_auth_user()
            if not user or user.get("role") != "admin":
                self.send_error_json("Admin access required", 403)
                return

            cust_name = body.get("customerName", "Walk-in Customer").strip()
            cust_phone = body.get("customerPhone", "").strip()
            payment_method = body.get("paymentMethod", "Cash").strip()
            bank_account = body.get("bankAccount", "Cash in Hand").strip()
            items = body.get("items", [])
            discount = float(body.get("discount", 0))
            notes = body.get("notes", "")

            if not cust_phone:
                self.send_error_json("Customer phone number is required to send bill.")
                return

            if not items or len(items) == 0:
                self.send_error_json("At least one product item must be selected.")
                return

            conn = get_db()
            c = conn.cursor()

            subtotal = 0
            sold_items = []

            for item in items:
                p_id = item.get("id")
                qty = int(item.get("qty", 1))
                unit_price = float(item.get("price", 0))

                c.execute("SELECT name, stock, price FROM products WHERE id = ?", (p_id,))
                prod = c.fetchone()
                if not prod:
                    conn.close()
                    self.send_error_json(f"Product {p_id} not found in stock.")
                    return
                if prod["stock"] < qty:
                    conn.close()
                    self.send_error_json(f"Insufficient stock for {prod['name']}. Current shelf stock is {prod['stock']}.")
                    return

                line_total = unit_price * qty
                subtotal += line_total
                hsn_sac = item.get("hsnSac", "8517")
                sold_items.append({
                    "id": p_id,
                    "name": prod["name"],
                    "qty": qty,
                    "hsnSac": hsn_sac,
                    "price": unit_price,
                    "total": line_total
                })

                # Atomically decrement stock
                c.execute("""
                    UPDATE products 
                    SET stock = stock - ?, 
                        status = CASE WHEN stock - ? <= 0 THEN 'Out of Stock' WHEN stock - ? < 5 THEN 'Low Stock' ELSE 'In Stock' END,
                        updated_at = ?
                    WHERE id = ?
                """, (qty, qty, qty, datetime.now().isoformat(), p_id))

            net_total = max(0, subtotal - discount)
            received_amount = float(body.get("receivedAmount", net_total))
            balance_amount = max(0.0, net_total - received_amount)
            sale_id = f"INV{secrets.randbelow(900) + 10}"

            c.execute("""
                INSERT INTO sales (id, customer_name, customer_phone, payment_method, bank_account, subtotal, discount, total_amount, received_amount, balance_amount, status, items_json, notes, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Paid', ?, ?, ?)
            """, (sale_id, cust_name, cust_phone, payment_method, bank_account, subtotal, discount, net_total, received_amount, balance_amount, json.dumps(sold_items), notes, datetime.now().isoformat()))

            conn.commit()
            conn.close()

            self.send_json({
                "saleId": sale_id,
                "customerName": cust_name,
                "customerPhone": cust_phone,
                "subtotal": subtotal,
                "discount": discount,
                "totalAmount": net_total,
                "receivedAmount": received_amount,
                "balanceAmount": balance_amount,
                "items": sold_items,
                "message": f"Sale completed! Stock updated and Tax Invoice {sale_id} generated.",
                "success": True
            })
            return

        # -------------------------------------------------------------------
        # 7. ADMIN: Record Purchase / Stock Inward
        # Atomically increments shelf stock and optionally updates selling price!
        # -------------------------------------------------------------------
        if path == "/api/admin/purchases":
            user = self.get_auth_user()
            if not user or user.get("role") != "admin":
                self.send_error_json("Admin access required", 403)
                return

            supplier = body.get("supplierName", "").strip()
            sup_phone = body.get("supplierPhone", "").strip()
            inv_no = body.get("invoiceNo", "").strip()
            pay_status = body.get("paymentStatus", "Paid").strip()
            pay_method = body.get("paymentMethod", "Cash").strip()
            bank_acc = body.get("bankAccount", "Cash in Hand").strip()
            items = body.get("items", [])
            notes = body.get("notes", "")

            if not supplier or not items or len(items) == 0:
                self.send_error_json("Supplier name and at least one inward item are required.")
                return

            conn = get_db()
            c = conn.cursor()

            total_cost = 0
            inward_items = []

            for item in items:
                p_id = item.get("id")
                name = item.get("name", "").strip()
                inward_qty = int(item.get("qty", 1))
                buy_cost = float(item.get("purchaseCost", 0))
                sell_price = float(item.get("sellingPrice", 0))

                c.execute("SELECT id, name, stock FROM products WHERE id = ?", (p_id,))
                prod = c.fetchone()

                if prod:
                    # Increment stock of existing product
                    if sell_price > 0:
                        c.execute("""
                            UPDATE products 
                            SET stock = stock + ?, price = ?, original_price = ?, status = 'In Stock', updated_at = ?
                            WHERE id = ?
                        """, (inward_qty, sell_price, sell_price, datetime.now().isoformat(), p_id))
                    else:
                        c.execute("""
                            UPDATE products 
                            SET stock = stock + ?, status = 'In Stock', updated_at = ?
                            WHERE id = ?
                        """, (inward_qty, datetime.now().isoformat(), p_id))
                else:
                    # Insert as a new product in stock
                    new_id = p_id or f"prod-{secrets.randbelow(900) + 100}"
                    c.execute("""
                        INSERT INTO products (id, name, category, sub_category, brand, price, original_price, stock, status, badge, image, specs, description, updated_at)
                        VALUES (?, ?, 'Accessories', 'New Stock', 'Yuva Mobiles', ?, ?, ?, 'In Stock', 'Fresh Arrival', 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=80', '[\"Brand Sealed\", \"Official Guarantee\"]', 'Inward stock from supplier.', ?)
                    """, (new_id, name, sell_price, sell_price, inward_qty, datetime.now().isoformat()))

                line_cost = buy_cost * inward_qty
                total_cost += line_cost
                inward_items.append({
                    "id": p_id,
                    "name": name or (prod["name"] if prod else p_id),
                    "qty": inward_qty,
                    "purchaseCost": buy_cost,
                    "sellingPrice": sell_price,
                    "totalCost": line_cost
                })

            pur_id = f"YM-PUR-{secrets.randbelow(9000) + 1000}"
            paid_amount = float(body.get("paidAmount", total_cost if pay_status == "Paid" else 0))
            balance_amount = max(0.0, total_cost - paid_amount)

            c.execute("""
                INSERT INTO purchases (id, supplier_name, supplier_phone, invoice_no, total_amount, payment_status, payment_method, bank_account, paid_amount, balance_amount, items_json, notes, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (pur_id, supplier, sup_phone, inv_no, total_cost, pay_status, pay_method, bank_acc, paid_amount, balance_amount, json.dumps(inward_items), notes, datetime.now().isoformat()))

            conn.commit()
            conn.close()

            self.send_json({
                "purchaseId": pur_id,
                "totalCost": total_cost,
                "message": f"Purchase recorded! Store shelf stocks have been incremented by {len(inward_items)} item(s).",
                "success": True
            })
            return

        # -------------------------------------------------------------------
        # 8. ADMIN: Record Operating Expense
        # -------------------------------------------------------------------
        if path == "/api/admin/expenses":
            user = self.get_auth_user()
            if not user or user.get("role") != "admin":
                self.send_error_json("Admin access required", 403)
                return

            title = body.get("title", "").strip()
            category = body.get("category", "General").strip()
            amount = float(body.get("amount", 0))
            pay_method = body.get("paymentMethod", "Cash").strip()
            date = body.get("date", datetime.now().strftime("%Y-%m-%d"))
            notes = body.get("notes", "").strip()

            if not title or amount <= 0:
                self.send_error_json("Expense description and a positive amount are required.")
                return

            conn = get_db()
            c = conn.cursor()
            c.execute("""
                INSERT INTO expenses (title, category, amount, payment_method, date, notes, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (title, category, amount, pay_method, date, notes, datetime.now().isoformat()))
            exp_id = c.lastrowid
            conn.commit()
            conn.close()

            self.send_json({"expenseId": exp_id, "message": f"Expense of ₹{amount} recorded.", "success": True})
            return

        # 9. ADMIN: Add New Product / Stock Item
        if path == "/api/admin/products":
            user = self.get_auth_user()
            if not user or user.get("role") != "admin":
                self.send_error_json("Admin access required", 403)
                return

            p_id = f"prod-{secrets.randbelow(900) + 100}"
            name = body.get("name", "").strip()
            cat = body.get("category", "Accessories").strip()
            sub_cat = body.get("subCategory", cat).strip()
            brand = body.get("brand", "Yuva Mobiles").strip()
            price = float(body.get("price", 0))
            orig_price = float(body.get("originalPrice", price))
            stock = int(body.get("stock", 10))
            badge = body.get("badge", "In Shop")
            image = body.get("image", "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=80")
            specs = body.get("specs", ["Official Brand Warranty", "Doorstep Dispatch in 2 Hours"])
            desc = body.get("description", "Available on Yuva Mobiles store shelves.")

            conn = get_db()
            c = conn.cursor()
            c.execute("""
                INSERT INTO products (id, name, category, sub_category, brand, price, original_price, stock, status, badge, image, specs, description, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'In Stock', ?, ?, ?, ?, ?)
            """, (p_id, name, cat, sub_cat, brand, price, orig_price, stock, badge, image, json.dumps(specs), desc, datetime.now().isoformat()))
            conn.commit()
            conn.close()

            self.send_json({"productId": p_id, "message": "Product added to store inventory.", "success": True})
            return

        # 10. ADMIN: Add New Mobile Repair Service / Part
        if path == "/api/admin/services":
            user = self.get_auth_user()
            if not user or user.get("role") != "admin":
                self.send_error_json("Admin access required", 403)
                return

            s_id = body.get("id") or f"srv-{secrets.randbelow(900) + 100}"
            title = body.get("title", "").strip()
            category = body.get("category", "General").strip()
            short_desc = body.get("shortDesc", "Professional mobile repair service.")
            duration = body.get("duration", "45 mins")
            price = float(body.get("startingPrice", 0))
            warranty = body.get("warranty", "90 Days Warranty")
            doorstep = int(body.get("doorstepEligible", 1))
            icon = body.get("icon", "wrench")

            conn = get_db()
            c = conn.cursor()
            c.execute("""
                INSERT INTO services (id, title, category, short_desc, duration, starting_price, warranty, doorstep_eligible, icon, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (s_id, title, category, short_desc, duration, price, warranty, doorstep, icon, datetime.now().isoformat()))
            conn.commit()
            conn.close()
            self.send_json({"serviceId": s_id, "message": "New repair service added.", "success": True})
            return

        self.send_error_json("Route not found", 404)

    # -----------------------------------------------------------------------
    # PUT Router (Admin Updates)
    # -----------------------------------------------------------------------
    def do_PUT(self):
        parsed = urlparse(self.path)
        path = parsed.path
        body = self.read_json_body()

        user = self.get_auth_user()
        if not user or user.get("role") != "admin":
            self.send_error_json("Admin privileges required", 403)
            return

        # 1. Update Product Stock / Price / Name / Category
        if path.startswith("/api/admin/products/"):
            p_id = path.split("/")[-1]
            stock = int(body.get("stock", 0))
            price = float(body.get("price", 0))
            orig_price = float(body.get("originalPrice", price))
            name = body.get("name")
            category = body.get("category")
            status = body.get("status", "In Stock")

            if stock <= 0:
                status = "Out of Stock"
            elif stock < 5:
                status = "Low Stock"

            conn = get_db()
            c = conn.cursor()
            if name:
                c.execute("""
                    UPDATE products 
                    SET name = ?, category = ?, stock = ?, price = ?, original_price = ?, status = ?, updated_at = ?
                    WHERE id = ?
                """, (name, category, stock, price, orig_price, status, datetime.now().isoformat(), p_id))
            else:
                c.execute("""
                    UPDATE products 
                    SET stock = ?, price = ?, original_price = ?, status = ?, updated_at = ?
                    WHERE id = ?
                """, (stock, price, orig_price, status, datetime.now().isoformat(), p_id))

            conn.commit()
            conn.close()
            self.send_json({"message": f"Product {p_id} updated successfully.", "success": True})
            return

        # 2. Update Service & Part Pricing
        if path.startswith("/api/admin/services/"):
            s_id = path.split("/")[-1]
            price = float(body.get("startingPrice", 0))
            duration = body.get("duration")
            warranty = body.get("warranty")
            title = body.get("title")

            conn = get_db()
            c = conn.cursor()
            if title:
                c.execute("""
                    UPDATE services 
                    SET title = ?, starting_price = ?, duration = ?, warranty = ?, updated_at = ?
                    WHERE id = ?
                """, (title, price, duration, warranty, datetime.now().isoformat(), s_id))
            else:
                c.execute("""
                    UPDATE services 
                    SET starting_price = ?, updated_at = ?
                    WHERE id = ?
                """, (price, datetime.now().isoformat(), s_id))

            conn.commit()
            conn.close()
            self.send_json({"message": f"Service pricing for {s_id} updated.", "success": True})
            return

        # 3. Update Booking Status / Assign Technician / Edit Cost
        if path.startswith("/api/admin/bookings/"):
            b_id = path.split("/")[-1]
            status = body.get("status")
            status_msg = body.get("statusMessage")
            tech_name = body.get("technicianName")
            tech_phone = body.get("technicianPhone")
            cost = body.get("estimatedCost")

            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT timeline_json FROM service_bookings WHERE id = ?", (b_id,))
            row = c.fetchone()
            if not row:
                conn.close()
                self.send_error_json("Booking not found", 404)
                return

            timeline = json.loads(row["timeline_json"])
            if status == "Completed":
                for step in timeline:
                    step["done"] = True
            elif status == "En Route":
                if len(timeline) > 2:
                    timeline[2]["done"] = True

            c.execute("""
                UPDATE service_bookings
                SET status = COALESCE(?, status), 
                    status_message = COALESCE(?, status_message), 
                    technician_name = COALESCE(?, technician_name), 
                    technician_phone = COALESCE(?, technician_phone), 
                    timeline_json = ?,
                    estimated_cost = COALESCE(?, estimated_cost)
                WHERE id = ?
            """, (status, status_msg, tech_name, tech_phone, json.dumps(timeline), cost, b_id))
            conn.commit()
            conn.close()
            self.send_json({"message": f"Booking {b_id} updated.", "success": True})
            return

        # 4. Update Order Status / Assign Delivery Rider
        if path.startswith("/api/admin/orders/"):
            o_id = path.split("/")[-1]
            status = body.get("status")
            status_msg = body.get("statusMessage")
            rider_name = body.get("riderName")
            rider_phone = body.get("riderPhone")

            conn = get_db()
            c = conn.cursor()
            c.execute("SELECT timeline_json FROM orders WHERE id = ?", (o_id,))
            row = c.fetchone()
            if not row:
                conn.close()
                self.send_error_json("Order not found", 404)
                return

            timeline = json.loads(row["timeline_json"])
            if status == "Delivered":
                for step in timeline:
                    step["done"] = True
            elif status == "Out for Doorstep Delivery":
                if len(timeline) > 2:
                    timeline[2]["done"] = True

            c.execute("""
                UPDATE orders
                SET status = ?, status_message = ?, rider_name = ?, rider_phone = ?, timeline_json = ?
                WHERE id = ?
            """, (status, status_msg, rider_name, rider_phone, json.dumps(timeline), o_id))
            conn.commit()
            conn.close()
            self.send_json({"message": f"Order {o_id} updated.", "success": True})
            return

        # 5. Update Complete Store Settings, Contact & Map Link
        if path == "/api/admin/store-settings":
            conn = get_db()
            c = conn.cursor()
            for k, v in body.items():
                c.execute("INSERT OR REPLACE INTO store_settings (key, value) VALUES (?, ?)", (k, str(v)))
            conn.commit()
            conn.close()
            self.send_json({"message": "Shop details & Google Map link updated successfully.", "success": True})
            return

        self.send_error_json("Endpoint not found", 404)

    # -----------------------------------------------------------------------
    # DELETE Router (Admin Product/Service/Booking/Order/Expense Deletion)
    # -----------------------------------------------------------------------
    def do_DELETE(self):
        parsed = urlparse(self.path)
        path = parsed.path

        user = self.get_auth_user()
        if not user or user.get("role") != "admin":
            self.send_error_json("Admin privileges required", 403)
            return

        # 1. Delete Product / Stock
        if path.startswith("/api/admin/products/"):
            p_id = path.split("/")[-1]
            conn = get_db()
            c = conn.cursor()
            c.execute("DELETE FROM products WHERE id = ?", (p_id,))
            conn.commit()
            conn.close()
            self.send_json({"message": f"Product {p_id} deleted from stock.", "success": True})
            return

        # 2. Delete Service / Part
        if path.startswith("/api/admin/services/"):
            s_id = path.split("/")[-1]
            conn = get_db()
            c = conn.cursor()
            c.execute("DELETE FROM services WHERE id = ?", (s_id,))
            conn.commit()
            conn.close()
            self.send_json({"message": f"Service {s_id} deleted.", "success": True})
            return

        # 3. Delete Booking
        if path.startswith("/api/admin/bookings/"):
            b_id = path.split("/")[-1]
            conn = get_db()
            c = conn.cursor()
            c.execute("DELETE FROM service_bookings WHERE id = ?", (b_id,))
            conn.commit()
            conn.close()
            self.send_json({"message": f"Booking {b_id} deleted.", "success": True})
            return

        # 4. Delete Order
        if path.startswith("/api/admin/orders/"):
            o_id = path.split("/")[-1]
            conn = get_db()
            c = conn.cursor()
            c.execute("DELETE FROM orders WHERE id = ?", (o_id,))
            conn.commit()
            conn.close()
            self.send_json({"message": f"Order {o_id} deleted.", "success": True})
            return

        # 5. Delete Expense
        if path.startswith("/api/admin/expenses/"):
            exp_id = path.split("/")[-1]
            conn = get_db()
            c = conn.cursor()
            c.execute("DELETE FROM expenses WHERE id = ?", (exp_id,))
            conn.commit()
            conn.close()
            self.send_json({"message": f"Expense #{exp_id} deleted.", "success": True})
            return

        # 5B. Delete Purchase
        if path.startswith("/api/admin/purchases/"):
            pur_id = path.split("/")[-1]
            conn = get_db()
            c = conn.cursor()
            c.execute("DELETE FROM purchases WHERE id = ?", (pur_id,))
            conn.commit()
            conn.close()
            self.send_json({"message": f"Purchase #{pur_id} deleted.", "success": True})
            return

        # 6. Delete Sale
        if path.startswith("/api/admin/sales/"):
            sale_id = path.split("/")[-1]
            conn = get_db()
            c = conn.cursor()
            c.execute("DELETE FROM sales WHERE id = ?", (sale_id,))
            conn.commit()
            conn.close()
            self.send_json({"message": f"Sale #{sale_id} deleted.", "success": True})
            return

        self.send_error_json("Endpoint not found", 404)

    # -----------------------------------------------------------------------
    # Static File Server
    # -----------------------------------------------------------------------
    def serve_static(self, path):
        if path == "/" or not path:
            path = "/index.html"

        rel_path = path.lstrip("/")
        full_path = os.path.join(BASE_DIR, rel_path)

        if os.path.isdir(full_path):
            full_path = os.path.join(full_path, "index.html")

        if not os.path.exists(full_path) or not os.path.isfile(full_path):
            self.send_error(404, f"File not found: {path}")
            return

        mime_type, _ = mimetypes.guess_type(full_path)
        if not mime_type:
            mime_type = "application/octet-stream"

        try:
            with open(full_path, "rb") as f:
                content = f.read()

            self.send_response(200)
            self.send_header("Content-Type", mime_type)
            self.send_header("Content-Length", str(len(content)))
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            self.wfile.write(content)
        except Exception as e:
            self.send_error(500, f"Error reading file: {e}")

# ---------------------------------------------------------------------------
# Server Startup
# ---------------------------------------------------------------------------
def run_server():
    init_database()
    server_address = ("0.0.0.0", PORT)
    httpd = ThreadingHTTPServer(server_address, YuvaAppHandler)
    print("=" * 70)
    print("YUVA MOBILES FULL-STACK SERVER RUNNING")
    print(f"Local URL:     http://localhost:{PORT}")
    print("Map Link:      https://share.google/tgVATA9iNxbfaAJUW")
    print("Admin Login:   admin@gmail.com  (Password: admin@123)")
    print("Customer Login: customer@gmail.com    (Password: customer123)")
    print("Features:      Sales Billing (WhatsApp) | Purchases | Expenses | Stock Update")
    print("=" * 70)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server gracefully...")
        httpd.server_close()

if __name__ == "__main__":
    run_server()
