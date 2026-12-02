// Yuva Mobiles - Inventory & Service Data Store

const STORE_CONFIG = {
  shopName: "Yuva Mobiles",
  tagline: "Premium Quality • Best Price • Trusted Service",
  phone: "+91 94432 89258",
  whatsapp: "919443289258",
  email: "yuvamobiles02@gmail.com",
  address: "Maccano Estate, Velappanchavadi, Poonamallee High Road, Chennai, Tamil Nadu - 600077",
  timing: "Monday to Sunday: 9:30 AM - 9:30 PM",
  deliveryWindow: "Doorstep delivery in 2 to 4 hours within Chennai & Velappanchavadi",
  doorstepRepairWindow: "Doorstep technician arrives within 90 minutes of booking confirmation"
};

const BRAND_MODELS = {
  "Apple": [
    "iPhone 16 Pro Max", "iPhone 16 Pro", "iPhone 16 Plus", "iPhone 16",
    "iPhone 15 Pro Max", "iPhone 15 Pro", "iPhone 15 Plus", "iPhone 15",
    "iPhone 14 Pro Max", "iPhone 14 Pro", "iPhone 14 Plus", "iPhone 14",
    "iPhone 13 Pro Max", "iPhone 13 Pro", "iPhone 13", "iPhone 13 mini",
    "iPhone 12 Pro Max", "iPhone 12 Pro", "iPhone 12", "iPhone 12 mini",
    "iPhone 11 Pro Max", "iPhone 11 Pro", "iPhone 11",
    "iPhone SE (3rd Gen 2022)", "iPhone SE (2nd Gen 2020)",
    "iPhone XS Max", "iPhone XS", "iPhone XR", "iPhone X",
    "iPhone 8 Plus", "iPhone 8", "iPhone 7 Plus", "iPhone 7", "iPhone 6s / 6s Plus"
  ],
  "Samsung": [
    "Galaxy S24 Ultra", "Galaxy S24+", "Galaxy S24", "Galaxy S24 FE",
    "Galaxy S23 Ultra", "Galaxy S23+", "Galaxy S23", "Galaxy S23 FE",
    "Galaxy S22 Ultra", "Galaxy S22+", "Galaxy S22",
    "Galaxy S21 FE 5G", "Galaxy S21 Ultra", "Galaxy S21+", "Galaxy S21",
    "Galaxy S20 FE 5G", "Galaxy S20 Ultra", "Galaxy Note 20 Ultra", "Galaxy Note 20",
    "Galaxy Z Fold 6", "Galaxy Z Flip 6", "Galaxy Z Fold 5", "Galaxy Z Flip 5", "Galaxy Z Fold 4", "Galaxy Z Flip 4",
    "Galaxy A55 5G", "Galaxy A35 5G", "Galaxy A25 5G", "Galaxy A15 5G", "Galaxy A05s",
    "Galaxy A54 5G", "Galaxy A34 5G", "Galaxy A24 4G", "Galaxy A14 5G",
    "Galaxy A53 5G", "Galaxy A33 5G", "Galaxy A73 5G", "Galaxy A52s 5G", "Galaxy A52",
    "Galaxy M55 5G", "Galaxy M35 5G", "Galaxy M34 5G", "Galaxy M15 5G", "Galaxy M14 5G", "Galaxy M53 5G", "Galaxy M33 5G",
    "Galaxy F55 5G", "Galaxy F54 5G", "Galaxy F15 5G", "Galaxy F14 5G"
  ],
  "Vivo": [
    "Vivo X100 Ultra", "Vivo X100 Pro", "Vivo X100", "Vivo X90 Pro", "Vivo X90", "Vivo X80 Pro", "Vivo X80", "Vivo X70 Pro+",
    "Vivo V40 Pro", "Vivo V40", "Vivo V40e", "Vivo V40 Lite",
    "Vivo V30 Pro", "Vivo V30", "Vivo V30e",
    "Vivo V29 Pro", "Vivo V29", "Vivo V29e",
    "Vivo V27 Pro", "Vivo V27", "Vivo V25 Pro", "Vivo V25", "Vivo V23 Pro", "Vivo V23", "Vivo V20", "Vivo V19", "Vivo V15 Pro",
    "Vivo T3 Pro 5G", "Vivo T3 Ultra", "Vivo T3 5G", "Vivo T3x 5G", "Vivo T3 Lite 5G",
    "Vivo T2 Pro 5G", "Vivo T2 5G", "Vivo T2x 5G", "Vivo T1 5G", "Vivo T1 Pro",
    "Vivo Y200 Pro 5G", "Vivo Y200 5G", "Vivo Y200e 5G", "Vivo Y58 5G", "Vivo Y28 5G", "Vivo Y28s 5G",
    "Vivo Y100 5G", "Vivo Y56 5G", "Vivo Y36 5G", "Vivo Y27", "Vivo Y22", "Vivo Y21", "Vivo Y20", "Vivo Y20G", "Vivo Y20i", "Vivo Y16", "Vivo Y15", "Vivo Y12"
  ],
  "OnePlus": [
    "OnePlus 12", "OnePlus 12R",
    "OnePlus 11 5G", "OnePlus 11R 5G",
    "OnePlus 10 Pro", "OnePlus 10T 5G", "OnePlus 10R 5G",
    "OnePlus 9 Pro", "OnePlus 9 5G", "OnePlus 9RT 5G", "OnePlus 9R 5G",
    "OnePlus 8 Pro", "OnePlus 8T", "OnePlus 8", "OnePlus 7T Pro", "OnePlus 7T", "OnePlus 7 Pro", "OnePlus 7",
    "OnePlus Open (Fold)",
    "OnePlus Nord 4", "OnePlus Nord 3 5G", "OnePlus Nord 2T 5G", "OnePlus Nord 2 5G", "OnePlus Nord (Original)",
    "OnePlus Nord CE 4", "OnePlus Nord CE 4 Lite 5G", "OnePlus Nord CE 3 5G", "OnePlus Nord CE 3 Lite 5G", "OnePlus Nord CE 2 5G", "OnePlus Nord CE 2 Lite 5G"
  ],
  "Oppo": [
    "Oppo Find N3 Flip", "Oppo Find N2 Flip", "Oppo Find X7 Ultra", "Oppo Find X5 Pro",
    "Oppo Reno 12 Pro 5G", "Oppo Reno 12 5G", "Oppo Reno 12F 5G",
    "Oppo Reno 11 Pro 5G", "Oppo Reno 11 5G", "Oppo Reno 11F 5G",
    "Oppo Reno 10 Pro+ 5G", "Oppo Reno 10 Pro 5G", "Oppo Reno 10 5G",
    "Oppo Reno 8 Pro 5G", "Oppo Reno 8 5G", "Oppo Reno 8T 5G", "Oppo Reno 7 Pro 5G", "Oppo Reno 7 5G", "Oppo Reno 6 Pro",
    "Oppo F27 Pro+ 5G", "Oppo F27 5G", "Oppo F25 Pro 5G", "Oppo F23 5G", "Oppo F21s Pro 5G", "Oppo F21 Pro 5G", "Oppo F19 Pro+ 5G", "Oppo F19", "Oppo F17 Pro",
    "Oppo K12x 5G", "Oppo K10 5G", "Oppo K10",
    "Oppo A79 5G", "Oppo A59 5G", "Oppo A78 5G", "Oppo A58 4G", "Oppo A38", "Oppo A18", "Oppo A77s", "Oppo A57", "Oppo A54", "Oppo A53"
  ],
  "Realme": [
    "Realme GT 6", "Realme GT 6T 5G", "Realme GT 5 Pro", "Realme GT 2 Pro", "Realme GT Neo 3", "Realme GT Master Edition",
    "Realme 13 Pro+ 5G", "Realme 13 Pro 5G", "Realme 13+ 5G", "Realme 13 5G",
    "Realme 12 Pro+ 5G", "Realme 12 Pro 5G", "Realme 12+ 5G", "Realme 12 5G", "Realme 12x 5G",
    "Realme 11 Pro+ 5G", "Realme 11 Pro 5G", "Realme 11 5G", "Realme 11x 5G",
    "Realme 10 Pro+ 5G", "Realme 10 Pro 5G", "Realme 10", "Realme 9 Pro+ 5G", "Realme 9 Pro 5G", "Realme 9 5G", "Realme 8 Pro", "Realme 8",
    "Realme Narzo 70 Pro 5G", "Realme Narzo 70 Turbo 5G", "Realme Narzo 70x 5G", "Realme Narzo 60 Pro 5G", "Realme Narzo 60 5G", "Realme Narzo 60x 5G", "Realme Narzo 50 Pro 5G",
    "Realme P1 Pro 5G", "Realme P1 5G", "Realme P2 Pro 5G",
    "Realme C67 5G", "Realme C65 5G", "Realme C63", "Realme C55", "Realme C53", "Realme C51", "Realme C35", "Realme C33"
  ],
  "Xiaomi / Redmi": [
    "Xiaomi 14 Ultra", "Xiaomi 14", "Xiaomi 13 Pro", "Xiaomi 12 Pro", "Xiaomi 11T Pro 5G", "Mi 11X Pro", "Mi 11X", "Mi 10T Pro",
    "Redmi Note 13 Pro+ 5G", "Redmi Note 13 Pro 5G", "Redmi Note 13 5G",
    "Redmi Note 12 Pro+ 5G", "Redmi Note 12 Pro 5G", "Redmi Note 12 5G", "Redmi Note 12 4G",
    "Redmi Note 11 Pro+ 5G", "Redmi Note 11 Pro", "Redmi Note 11S", "Redmi Note 11",
    "Redmi Note 10 Pro Max", "Redmi Note 10 Pro", "Redmi Note 10", "Redmi Note 9 Pro Max", "Redmi Note 9 Pro", "Redmi Note 8 Pro", "Redmi Note 7 Pro",
    "Redmi 13 5G", "Redmi 13C 5G", "Redmi 13C 4G", "Redmi 12 5G", "Redmi 12 4G", "Redmi 11 Prime 5G", "Redmi 10", "Redmi 10 Prime", "Redmi 9", "Redmi 9 Power",
    "Redmi K50i 5G", "Redmi K20 Pro", "Redmi K20",
    "Redmi A3x", "Redmi A3", "Redmi A2+", "Redmi A2"
  ],
  "iQOO": [
    "iQOO 12 5G", "iQOO 11 5G", "iQOO 9 Pro", "iQOO 9T", "iQOO 9 SE", "iQOO 7 Legend", "iQOO 7",
    "iQOO Neo 9 Pro 5G", "iQOO Neo 7 Pro 5G", "iQOO Neo 7 5G", "iQOO Neo 6 5G",
    "iQOO Z9 Turbo", "iQOO Z9s Pro 5G", "iQOO Z9s 5G", "iQOO Z9 5G", "iQOO Z9x 5G", "iQOO Z9 Lite 5G",
    "iQOO Z7 Pro 5G", "iQOO Z7 5G", "iQOO Z7s 5G", "iQOO Z6 Pro 5G", "iQOO Z6 5G", "iQOO Z6 Lite 5G"
  ],
  "Poco": [
    "Poco F6 Pro", "Poco F6 5G", "Poco F5 5G", "Poco F4 5G", "Poco F3 GT", "Poco F1",
    "Poco X6 Pro 5G", "Poco X6 Neo 5G", "Poco X6 5G", "Poco X5 Pro 5G", "Poco X5 5G", "Poco X4 Pro 5G", "Poco X3 Pro", "Poco X3",
    "Poco M6 Pro 5G", "Poco M6 Plus 5G", "Poco M6 5G", "Poco M5", "Poco M4 Pro 5G", "Poco M4 5G", "Poco M3 Pro 5G", "Poco M3",
    "Poco C65", "Poco C61", "Poco C55", "Poco C51", "Poco C50", "Poco C31"
  ],
  "Motorola": [
    "Moto Razr 50 Ultra", "Moto Razr 40 Ultra", "Moto Razr 40",
    "Motorola Edge 50 Ultra", "Motorola Edge 50 Pro 5G", "Motorola Edge 50 Fusion 5G", "Motorola Edge 50 Neo",
    "Motorola Edge 40 Pro", "Motorola Edge 40", "Motorola Edge 40 Neo", "Motorola Edge 30 Ultra", "Motorola Edge 30 Fusion", "Motorola Edge 30 Pro",
    "Moto G85 5G", "Moto G64 5G", "Moto G54 5G", "Moto G34 5G", "Moto G24 Power", "Moto G14", "Moto G04s", "Moto G04",
    "Moto G73 5G", "Moto G62 5G", "Moto G52", "Moto G82 5G", "Moto G60"
  ],
  "Google Pixel": [
    "Pixel 9 Pro XL", "Pixel 9 Pro", "Pixel 9", "Pixel 9 Pro Fold",
    "Pixel 8 Pro", "Pixel 8", "Pixel 8a",
    "Pixel 7 Pro", "Pixel 7", "Pixel 7a",
    "Pixel 6 Pro", "Pixel 6", "Pixel 6a",
    "Pixel 5", "Pixel 4a", "Pixel 3a"
  ],
  "Nothing & CMF": [
    "Nothing Phone (2)", "Nothing Phone (2a) Plus", "Nothing Phone (2a)", "Nothing Phone (1)",
    "CMF Phone 1 by Nothing"
  ],
  "Infinix": [
    "Infinix GT 20 Pro 5G", "Infinix GT 10 Pro 5G",
    "Infinix Zero 30 5G", "Infinix Zero Ultra", "Infinix Zero 5G 2023",
    "Infinix Note 40 Pro+ 5G", "Infinix Note 40 Pro 5G", "Infinix Note 40 5G", "Infinix Note 30 5G", "Infinix Note 12 Pro 5G",
    "Infinix Hot 40i", "Infinix Hot 30 5G", "Infinix Hot 20 5G", "Infinix Hot 12 Pro",
    "Infinix Smart 8 HD", "Infinix Smart 8 Plus", "Infinix Smart 7"
  ],
  "Tecno": [
    "Tecno Phantom V Fold 2", "Tecno Phantom V Flip 2", "Tecno Phantom X2 Pro",
    "Tecno Camon 30 Premier 5G", "Tecno Camon 30 Pro 5G", "Tecno Camon 30 5G", "Tecno Camon 20 Pro 5G", "Tecno Camon 20 Premier",
    "Tecno Pova 6 Pro 5G", "Tecno Pova 5 Pro 5G", "Tecno Pova 4 Pro", "Tecno Pova 3",
    "Tecno Spark 20 Pro+", "Tecno Spark 20 5G", "Tecno Spark 20C", "Tecno Spark 10 Pro"
  ],
  "Lava": [
    "Lava Agni 3 5G", "Lava Agni 2 5G", "Lava Agni 5G",
    "Lava Blaze Curve 5G", "Lava Blaze 2 5G", "Lava Blaze 5G", "Lava Blaze Pro 5G",
    "Lava Yuva 3 Pro", "Lava Yuva 3", "Lava Yuva 2 Pro", "Lava Storm 5G", "Lava O2"
  ],
  "Honor & Huawei": [
    "Honor 200 Pro 5G", "Honor 200 5G", "Honor 200 Lite", "Honor 90 5G", "Honor X9b 5G", "Honor 8X", "Honor 9X"
  ],
  "Other Brand": [
    "Asus ROG Phone Series", "Sony Xperia Series", "Itel Smartphone Series",
    "Tablet / Apple iPad", "Other Android Phone", "Feature / Keypad Phone"
  ]
};

const DEVICE_ACCESSORIES = {
  temperedGlass: [
    { id: "none", name: "No Tempered Glass", price: 0, desc: "Continue without glass protector" },
    { id: "11d-gorilla", name: "11D Full Curved Edge Gorilla Glass", price: 199, desc: "9H hardness edge-to-edge shatterproof protection with Oleophobic coating" },
    { id: "matte-privacy", name: "Matte Anti-Glare Privacy Glass", price: 299, desc: "Anti-spy 28° privacy filter with smooth gaming matte finish & smudge resistance" },
    { id: "uv-curved", name: "UV Liquid Full Curved Glass", price: 399, desc: "Special optical UV curing adhesive specifically for curved edge flagships" }
  ],
  backCases: [
    { id: "none", name: "No Back Case", price: 0, desc: "Continue without case" },
    { id: "airbag-clear", name: "Transparent Airbag Drop-Guard Case", price: 199, desc: "Crystal clear anti-yellow TPU with 4-corner drop-protection air cushions" },
    { id: "matte-silicone", name: "Premium Matte Liquid Silicone Soft Case", price: 299, desc: "Silky soft-touch texture with microfiber inner lining (Black/Navy/Green)" },
    { id: "rugged-armor", name: "Military Heavy Duty Armor Kickstand Case", price: 349, desc: "Dual layer rugged PC+TPU with integrated 360° ring kickstand & car mount magnet" },
    { id: "leather-luxury", name: "Luxury Leather Texture Slim Case", price: 399, desc: "Elegant stitched vegan leather back finish with ultra-slim shock absorption" }
  ],
  cameraProtectors: [
    { id: "none", name: "No Lens Guard", price: 0, desc: "Skip lens protector" },
    { id: "sapphire-ring", name: "Sapphire Metal Ring Lens Glass", price: 149, desc: "Individual aircraft aluminum alloy rings with 9H sapphire glass" }
  ]
};

const REPAIR_SERVICES = [
  {
    id: "screen-replacement",
    title: "Screen / Display Replacement",
    icon: "smartphone",
    shortDesc: "Cracked glass, touch not working, vertical lines or black spots.",
    duration: "45 mins",
    startingPrice: 1499,
    warranty: "6 Months Warranty",
    badge: "Most Common",
    doorstepEligible: true
  },
  {
    id: "battery-replacement",
    title: "Battery Health Replacement",
    icon: "battery-charging",
    shortDesc: "Fast battery drain, random shutdowns, swelling or sluggish speed.",
    duration: "30 mins",
    startingPrice: 899,
    warranty: "6 Months Replacement Warranty",
    badge: "Doorstep Ready",
    doorstepEligible: true
  },
  {
    id: "charging-audio",
    title: "Charging Port & Audio Fix",
    icon: "zap",
    shortDesc: "Slow charging, loose port, distorted speaker, or no mic sound.",
    duration: "35 mins",
    startingPrice: 499,
    warranty: "3 Months Warranty",
    badge: "Quick Fix",
    doorstepEligible: true
  },
  {
    id: "camera-repair",
    title: "Camera Glass & Sensor Fix",
    icon: "camera",
    shortDesc: "Cracked lens glass, blurry focus, shaking camera or black screen.",
    duration: "40 mins",
    startingPrice: 699,
    warranty: "3 Months Warranty",
    badge: "Original Quality",
    doorstepEligible: true
  },
  {
    id: "water-damage",
    title: "Water Damage Ultrasonic Care",
    icon: "droplet",
    shortDesc: "Dropped in liquid, moisture detected, no display or dead handset.",
    duration: "3 - 5 Hours",
    startingPrice: 799,
    warranty: "30 Days Service Warranty",
    badge: "Specialized Lab",
    doorstepEligible: false // Requires lab ultrasonic equipment & chemical bath
  },
  {
    id: "motherboard-repair",
    title: "Motherboard Chip-Level Repair",
    icon: "cpu",
    shortDesc: "Dead phone, CPU reballing, network IC failure, short circuit fix.",
    duration: "24 Hours",
    startingPrice: 1299,
    warranty: "90 Days Warranty",
    badge: "Advanced Tech",
    doorstepEligible: false // Requires micro-soldering station
  },
  {
    id: "back-glass",
    title: "Back Glass & Frame Housing",
    icon: "layers",
    shortDesc: "Cracked rear glass, bent outer frame, loose buttons, scuffed body.",
    duration: "60 mins",
    startingPrice: 999,
    warranty: "Original Finish",
    badge: "Laser Technology",
    doorstepEligible: true
  },
  {
    id: "software-os",
    title: "Software Flashing & OS Recovery",
    icon: "refresh-cw",
    shortDesc: "Stuck on boot loop logo, forgotten passcode, FRP, system update error.",
    duration: "45 mins", startingPrice: 399, warranty: "Complete Data Safety", badge: "Instant Service", doorstepEligible: true },
  {
    id: "speaker-mic",
    title: "Loudspeaker, Earpiece & Mic Fix",
    icon: "volume-2",
    shortDesc: "Low call volume, buzzing loudspeaker, muffled microphone or no ring.",
    duration: "30 mins",
    startingPrice: 349,
    warranty: "3 Months Warranty",
    badge: "Audio Care",
    doorstepEligible: true
  },
  {
    id: "network-wifi",
    title: "Network, SIM & Wi-Fi IC Fix",
    icon: "wifi",
    shortDesc: "No service / searching network, SIM card not detected, weak Wi-Fi signal.",
    duration: "45 mins",
    startingPrice: 599,
    warranty: "90 Days Warranty",
    badge: "Signal Specialist",
    doorstepEligible: true
  },
  {
    id: "buttons-flex",
    title: "Power & Volume Flex Key Fix",
    icon: "toggle-left",
    shortDesc: "Power button jammed, volume keys stuck, fingerprint scanner flex repair.",
    duration: "30 mins",
    startingPrice: 399,
    warranty: "3 Months Warranty",
    badge: "Quick Fix",
    doorstepEligible: true
  },
  {
    id: "biometric-sensor",
    title: "In-Display Fingerprint & Face ID Repair",
    icon: "fingerprint",
    shortDesc: "Biometric sensor error, face unlock failed, optical fingerprint replacement.",
    duration: "60 mins",
    startingPrice: 799,
    warranty: "90 Days Warranty",
    badge: "Precision Tech",
    doorstepEligible: true
  },
  {
    id: "deep-clean",
    title: "Complete Anti-Dust & Sonic Cleansing",
    icon: "sparkles",
    shortDesc: "Acoustic chamber sonic dust extraction, charging port debris cleanup, UV sanitization.",
    duration: "20 mins",
    startingPrice: 199,
    warranty: "Instant Refresh",
    badge: "Express Add-on",
    doorstepEligible: true
  }
];

const INVENTORY_PRODUCTS = [
  // SMARTPHONES
  {
    id: "prod-101",
    name: "Apple iPhone 15 (128GB, Black)",
    category: "Smartphones",
    subCategory: "Brand New",
    brand: "Apple",
    price: 66999,
    originalPrice: 79900,
    stock: 5,
    status: "In Stock",
    badge: "Bestseller",
    rating: 4.9,
    reviews: 128,
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80",
    specs: ["Dynamic Island", "48MP Main Camera", "A16 Bionic Chip", "USB-C Connector", "1 Year Apple Warranty"],
    description: "Official sealed Indian unit with full manufacturer warranty. Get express doorstep delivery within 2 hours."
  },
  {
    id: "prod-102",
    name: "Samsung Galaxy S24 Ultra (256GB, Titanium Gray)",
    category: "Smartphones",
    subCategory: "Brand New",
    brand: "Samsung",
    price: 119999,
    originalPrice: 129999,
    stock: 3,
    status: "In Stock",
    badge: "Flagship",
    rating: 4.9,
    reviews: 94,
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80",
    specs: ["Galaxy AI Enabled", "200MP Quad Camera", "Snapdragon 8 Gen 3", "Built-in S-Pen", "Titanium Frame"],
    description: "The ultimate AI smartphone with flat display and unmatched zoom capabilities. In-shop stock ready for instant doorstep delivery."
  },
  {
    id: "prod-103",
    name: "OnePlus 12R (256GB / 16GB RAM, Cool Blue)",
    category: "Smartphones",
    subCategory: "Brand New",
    brand: "OnePlus",
    price: 41999,
    originalPrice: 45999,
    stock: 7,
    status: "In Stock",
    badge: "Top Value",
    rating: 4.8,
    reviews: 83,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&auto=format&fit=crop&q=80",
    specs: ["Snapdragon 8 Gen 2", "5500 mAh Battery", "100W SUPERVOOC Charging", "120Hz ProXDR Display"],
    description: "High performance gaming & battery monster. Genuine Indian retail pack with fast doorstep dispatch."
  },
  {
    id: "prod-104",
    name: "Nothing Phone (2a) (128GB, White)",
    category: "Smartphones",
    subCategory: "Brand New",
    brand: "Nothing",
    price: 23999,
    originalPrice: 25999,
    stock: 6,
    status: "In Stock",
    badge: "Trending",
    rating: 4.7,
    reviews: 57,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80",
    specs: ["Iconic Glyph Interface", "Custom Dimensity 7200 Pro", "50MP Dual Rear Camera", "Flexible AMOLED Display"],
    description: "Distinctive transparent design with smooth Nothing OS 2.5. Ready for same-day delivery."
  },
  {
    id: "prod-105",
    name: "Apple iPhone 13 (128GB, Midnight) - Certified Refurbished",
    category: "Smartphones",
    subCategory: "Pre-Owned / Refurbished",
    brand: "Apple",
    price: 38999,
    originalPrice: 52999,
    stock: 4,
    status: "In Stock",
    badge: "Certified Yuva Refurbished",
    rating: 4.8,
    reviews: 42,
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&auto=format&fit=crop&q=80",
    specs: ["100% Genuine Parts", "Battery Health 90%+", "32-Point Quality Inspected", "6 Months Yuva Warranty + Bill"],
    description: "Flawless condition with zero scratches. Thoroughly tested by Yuva certified technicians. Includes original cable and invoice."
  },
  {
    id: "prod-106",
    name: "Redmi Note 13 Pro+ 5G (256GB, Fusion Purple)",
    category: "Smartphones",
    subCategory: "Brand New",
    brand: "Xiaomi / Redmi",
    price: 29999,
    originalPrice: 33999,
    stock: 5,
    status: "In Stock",
    badge: "Popular",
    rating: 4.7,
    reviews: 69,
    image: "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=600&auto=format&fit=crop&q=80",
    specs: ["200MP OIS Camera", "120W HyperCharge (19 min full)", "IP68 Dust & Water Proof", "3D Curved AMOLED"],
    description: "Flagship luxury finish with curved screen and superfast charger in the box."
  },

  // ACCESSORIES
  {
    id: "prod-201",
    name: "Yuva Ultra 65W GaN Fast Charger (Type-C + USB-A)",
    category: "Accessories",
    subCategory: "Chargers & Adapters",
    brand: "Yuva Mobiles",
    price: 1499,
    originalPrice: 2499,
    stock: 18,
    status: "In Stock",
    badge: "Must Have",
    rating: 4.9,
    reviews: 210,
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=80",
    specs: ["GaN III Fast Technology", "Supports iPhone 15/14, Mac, Samsung PPS", "Dual Port Simultaneous Fast Charge", "Surge & Overheat Protection"],
    description: "Pocket-sized ultra fast charger that powers up your smartphone from 0 to 65% in just 25 minutes. 1 Year replacement warranty."
  },
  {
    id: "prod-202",
    name: "Apple 20W USB-C Original Power Adapter",
    category: "Accessories",
    subCategory: "Chargers & Adapters",
    brand: "Apple",
    price: 1699,
    originalPrice: 1900,
    stock: 12,
    status: "In Stock",
    badge: "Original Apple",
    rating: 4.9,
    reviews: 144,
    image: "https://images.unsplash.com/photo-1622445262464-84b1456045b6?w=600&auto=format&fit=crop&q=80",
    specs: ["100% Genuine Apple Sealed", "Compatible with iPhone 8 to 15 series", "Optimal Fast Charging", "Official Apple Serial Number Validated"],
    description: "Original Apple charging adapter with barcode verification. Delivered in sealed pack to your doorstep."
  },
  {
    id: "prod-203",
    name: "MagSafe Magnetic Wireless Powerbank (10,000mAh)",
    category: "Accessories",
    subCategory: "Power Banks",
    brand: "Yuva Mobiles",
    price: 2199,
    originalPrice: 3499,
    stock: 14,
    status: "In Stock",
    badge: "Bestseller",
    rating: 4.8,
    reviews: 112,
    image: "https://images.unsplash.com/photo-1609592426815-38ceb3c375e2?w=600&auto=format&fit=crop&q=80",
    specs: ["15W Magnetic Snap-On Wireless", "22.5W Fast Wired PD Output", "LED Digital Battery Indicator", "Slim Metallic Aluminum Finish"],
    description: "Snaps firmly to iPhone 12/13/14/15 or any phone with magnetic case. Compact, travel-friendly, and safe for air travel."
  },
  {
    id: "prod-204",
    name: "Yuva Pro Sound Active Noise Cancelling TWS Earbuds",
    category: "Accessories",
    subCategory: "Audio",
    brand: "Yuva Mobiles",
    price: 2499,
    originalPrice: 4999,
    stock: 9,
    status: "In Stock",
    badge: "Premium Audio",
    rating: 4.9,
    reviews: 86,
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80",
    specs: ["35dB Hybrid Active Noise Cancellation", "40-Hour Total Playtime", "Quad Mic ENC for Clear Calls", "IPX5 Sweat & Water Resistant"],
    description: "Studio grade clarity and punchy deep bass. Fast Bluetooth 5.3 pairing with low latency gaming mode."
  },
  {
    id: "prod-205",
    name: "9D Full Glue Curved Tempered Glass (Pack of 2)",
    category: "Accessories",
    subCategory: "Protection",
    brand: "Yuva Mobiles",
    price: 399,
    originalPrice: 799,
    stock: 45,
    status: "In Stock",
    badge: "Protection",
    rating: 4.8,
    reviews: 310,
    image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=600&auto=format&fit=crop&q=80",
    specs: ["9H Hardness Shatterproof Glass", "Anti-Fingerprint Oleophobic Coating", "Edge-to-Edge Full Curved Coverage", "High Definition 99.9% Clarity"],
    description: "Available for all smartphone models. Free doorstep application service if requested during checkout!"
  },
  {
    id: "prod-206",
    name: "Heavy Duty Military-Grade Armor Stand Case",
    category: "Accessories",
    subCategory: "Cases & Covers",
    brand: "Yuva Mobiles",
    price: 599,
    originalPrice: 999,
    stock: 30,
    status: "In Stock",
    badge: "Shockproof",
    rating: 4.7,
    reviews: 175,
    image: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=600&auto=format&fit=crop&q=80",
    specs: ["Raised Bezels for Camera & Screen", "Built-in Foldable Ring Kickstand", "Dual Layer Shock Absorbing TPU", "Car Magnetic Mount Compatible"],
    description: "Protects against drops from up to 10 feet. Tactile button cutouts and non-slip textured grip."
  },
  {
    id: "prod-207",
    name: "Tough Braided 100W Type-C to Type-C Cable (2 Meters)",
    category: "Accessories",
    subCategory: "Cables",
    brand: "Yuva Mobiles",
    price: 349,
    originalPrice: 699,
    stock: 25,
    status: "In Stock",
    badge: "Unbreakable",
    rating: 4.8,
    reviews: 89,
    image: "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?w=600&auto=format&fit=crop&q=80",
    specs: ["100W PD Ultra Fast Charge", "Nylon Armor Double Braided", "Tested for 30,000+ Bends", "480 Mbps High Speed Data Sync"],
    description: "Extra long 2-meter cable for heavy everyday use. Guaranteed zero tear and tangle-free."
  },
  {
    id: "prod-208",
    name: "Yuva Smartwatch Ultra - 2.02\" AMOLED Display",
    category: "Accessories",
    subCategory: "Smart Wearables",
    brand: "Yuva Mobiles",
    price: 2999,
    originalPrice: 5999,
    stock: 8,
    status: "In Stock",
    badge: "Hot Deal",
    rating: 4.8,
    reviews: 64,
    image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&auto=format&fit=crop&q=80",
    specs: ["HD Bluetooth Calling & Mic", "Heart Rate, SpO2 & Sleep Monitor", "Zinc Alloy Rugged Casing", "7 Days Battery Life"],
    description: "Striking bright AMOLED screen with multiple watch faces and sports tracking modes. In stock for immediate delivery."
  }
];

const INITIAL_BOOKINGS = [
  {
    id: "YM-SRV-9041",
    customerName: "Karthik Raja",
    phone: "+91 94421 11223",
    email: "karthik.r@gmail.com",
    serviceType: "Doorstep Service",
    address: "Flat 402, Green Meadows Apartment, Near Poonamallee High Road, Velappanchavadi, Chennai",
    pincode: "600077",
    brand: "Apple",
    model: "iPhone 13",
    issue: "Screen / Display Replacement",
    notes: "Dropped on concrete floor, hairline cracks, touch flickering.",
    date: "2026-10-31",
    timeSlot: "11:00 AM - 01:00 PM",
    estimatedCost: 3200,
    status: "Technician Assigned",
    statusMessage: "Yuva Certified Technician (Ramesh Kumar - +91 94432 89258) will arrive at your address with genuine replacement display.",
    timeline: [
      { step: "Booking Confirmed", time: "Oct 30, 04:30 PM", done: true },
      { step: "Technician Assigned", time: "Oct 30, 05:15 PM", done: true },
      { step: "En Route to Doorstep", time: "Pending Oct 31, 10:30 AM", done: false },
      { step: "Repair & Live Testing", time: "Pending", done: false },
      { step: "Completed & Warranty Handover", time: "Pending", done: false }
    ]
  },
  {
    id: "YM-SRV-9042",
    customerName: "Priya Senthil",
    phone: "+91 97890 55412",
    email: "priya.s@yahoo.com",
    serviceType: "In-Shop Visit",
    address: "In-Store Workbench (Yuva Mobiles, Velappanchavadi, Chennai)",
    pincode: "600077",
    brand: "Samsung",
    model: "Galaxy S23 FE",
    issue: "Battery Health Replacement",
    notes: "Battery drains to 10% in 4 hours. Overheating while charging.",
    date: "2026-10-31",
    timeSlot: "02:30 PM - 03:30 PM",
    estimatedCost: 1450,
    status: "Ready for Pickup / Visit",
    statusMessage: "Your appointment is confirmed. Please visit Yuva Mobiles Counter #2 at scheduled time. Spare battery kept ready.",
    timeline: [
      { step: "Booking Confirmed", time: "Oct 30, 02:10 PM", done: true },
      { step: "Spare Parts Allocated", time: "Oct 30, 03:00 PM", done: true },
      { step: "In-Shop Repair", time: "Pending Oct 31, 02:30 PM", done: false },
      { step: "Quality Benchmark Passed", time: "Pending", done: false }
    ]
  }
];

const INITIAL_ORDERS = [
  {
    id: "YM-ORD-8821",
    customerName: "Vignesh Murugan",
    phone: "+91 98421 99881",
    email: "vignesh.m@gmail.com",
    deliveryType: "Express Doorstep Delivery",
    address: "No 18, 2nd Cross, Kattupakkam, Near Velappanchavadi, Chennai",
    pincode: "600077",
    paymentMethod: "Cash on Delivery (COD)",
    totalAmount: 1898,
    items: [
      { name: "Yuva Ultra 65W GaN Fast Charger", qty: 1, price: 1499 },
      { name: "9D Full Glue Curved Tempered Glass", qty: 1, price: 399 }
    ],
    status: "Out for Doorstep Delivery",
    statusMessage: "Yuva delivery agent is out for delivery. Expected arrival within 45 mins.",
    orderDate: "Oct 30, 05:45 PM",
    timeline: [
      { step: "Order Received", time: "Oct 30, 05:45 PM", done: true },
      { step: "Packed from Shop Stock", time: "Oct 30, 06:10 PM", done: true },
      { step: "Out for Doorstep Delivery", time: "Oct 30, 06:40 PM", done: true },
      { step: "Delivered to Doorstep", time: "Pending", done: false }
    ]
  }
];

const TESTIMONIALS = [
  {
    name: "Arun Kumar",
    location: "Velappanchavadi, Chennai",
    service: "Doorstep Screen Replacement (iPhone 14)",
    rating: 5,
    text: "Remarkable service! I booked a doorstep repair in the morning, and the technician arrived at my home in Velappanchavadi with all tools. He fixed my cracked screen right in front of me in 35 minutes. Top-notch quality and warranty bill provided!"
  },
  {
    name: "Divya Bharathi",
    location: "Poonamallee, Chennai",
    service: "Ordered Samsung S24 & Accessories",
    rating: 5,
    text: "I wanted the S24 Ultra immediately. Checked Yuva Mobiles stock online, ordered with doorstep cash on delivery, and had the sealed Indian box at my hands in under 2 hours. Best price in town!"
  },
  {
    name: "Mohammed Farhan",
    location: "Porur, Chennai",
    service: "Battery Replacement (OnePlus 11)",
    rating: 5,
    text: "Saved my phone from dying quickly. The technician came to my office, replaced the original battery, and tested fast charging on the spot. Very courteous and professional team."
  }
];

const FAQS = [
  {
    q: "How does the Doorstep Mobile Service work?",
    a: "You select your mobile brand, model, and the issue on our website, then choose 'Doorstep Service' and pick a convenient date & time. Our certified Yuva technician visits your home or office equipped with genuine spare parts, precision tools, and completes the repair in 30-45 minutes right in front of you."
  },
  {
    q: "How fast is the Doorstep Delivery for shop stocks?",
    a: "All phones and accessories displayed on our website are physically in stock on our store shelves. Once you place an order, our express delivery rider delivers it to your doorstep in Chennai & Velappanchavadi within 2 to 4 hours."
  },
  {
    q: "Do you offer warranty on repairs and spare parts?",
    a: "Yes! All screen and battery replacements come with up to 6 Months official Yuva replacement warranty. Other component fixes carry 3 Months warranty. You will receive a GST invoice and digital warranty card."
  },
  {
    q: "What payment methods are supported for doorstep services and orders?",
    a: "We support Cash on Delivery (COD), UPI (Google Pay, PhonePe, Paytm, BHIM), and Debit/Credit Cards on delivery via mobile POS machine. You only pay after inspecting the service or product!"
  },
  {
    q: "What if an issue cannot be fixed at my doorstep (e.g., deep water damage or motherboard)?",
    a: "Issues requiring heavy ultrasonic machines or high-precision micro-soldering labs will be picked up safely with an official acknowledgement receipt, repaired in our certified laboratory, and delivered back to your home safely."
  }
];
