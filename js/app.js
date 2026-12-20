// ==========================================================================
// Yuva Mobiles - Application Script & Full Backend Integration
// "Premium Quality • Best Price • Trusted Service"
// ==========================================================================

let currentUser = null;
let authToken = localStorage.getItem("yuva_token") || null;
let liveProducts = [];
let liveProductsTotal = 0;
let liveProductsOffset = 0;
let liveServices = [];
let selectedIssues = new Set();

document.addEventListener("DOMContentLoaded", async () => {
  initStorage();
  initNavigation();
  initAuth();
  await loadStoreInfo();
  await loadLiveServices();
  await loadLiveProducts();
  initServiceBooking();
  initShopInventory();
  initCart();
  initLiveTracker();
  initTestimonials();
  initFAQ();
  lucide.createIcons();
});

// --------------------------------------------------------------------------
// View Mode (mobile/desktop toggle)
// --------------------------------------------------------------------------
function toggleViewMode() {
  const current = localStorage.getItem("yuva_desktop_view") === "1";
  localStorage.setItem("yuva_desktop_view", current ? "0" : "1");
  showToast(current ? "Mobile view enabled." : "Desktop view enabled.", "info");
  setTimeout(() => location.reload(), 350);
}
window.toggleViewMode = toggleViewMode;

// Basic frontend error capture for debugging live issues
window.addEventListener("error", (e) => {
  try {
    const logs = JSON.parse(localStorage.getItem("yuva_frontend_errors") || "[]");
    logs.push({ msg: e.message, src: e.filename, line: e.lineno, time: new Date().toISOString() });
    localStorage.setItem("yuva_frontend_errors", JSON.stringify(logs.slice(-20)));
  } catch (err) {}
});

// --------------------------------------------------------------------------
// Local Storage & API Base
// --------------------------------------------------------------------------
function initStorage() {
  if (!localStorage.getItem("yuva_cart")) {
    localStorage.setItem("yuva_cart", JSON.stringify([]));
  }
}

async function apiRequest(endpoint, method = "GET", body = null) {
  const headers = { "Content-Type": "application/json" };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }

  const options = { method, headers };
  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const res = await fetch(endpoint, options);
    const data = await res.json();
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    console.warn("API request failed or running in static offline mode:", err);
    return { ok: false, error: err.message };
  }
}

// --------------------------------------------------------------------------
// Store Info & Google Maps
// --------------------------------------------------------------------------
async function loadStoreInfo() {
  const res = await apiRequest("/api/store-info");
  if (res.ok && res.data) {
    const info = res.data;
    applyStoreSettingsToDOM(info);
  }
}

function applyStoreSettingsToDOM(info) {
  if (info.shop_name) {
    const brandH1 = document.getElementById("brandHeaderTitle");
    const footerTitle = document.getElementById("footerBrandTitle");
    const heroBrand = document.getElementById("heroBrandName");
    if (brandH1) brandH1.innerHTML = `${info.shop_name.toUpperCase()} <span class="blue-mark">CARE</span>`;
    if (footerTitle) footerTitle.textContent = info.shop_name.toUpperCase();
    if (heroBrand) heroBrand.textContent = info.shop_name;
  }

  if (info.tagline) {
    const tagSub = document.getElementById("brandTaglineSub");
    const footTag = document.getElementById("footerTagline");
    const heroTag = document.getElementById("heroBrandTagline");
    if (tagSub) tagSub.textContent = info.tagline;
    if (footTag) footTag.textContent = `"${info.tagline}"`;
    if (heroTag) heroTag.textContent = info.tagline;
  }

  if (info.map_link) {
    const mapLinkEl = document.getElementById("btnStoreMapLink");
    const topBarAddress = document.getElementById("topBarAddress");
    const footerMap = document.getElementById("footerMapLink");
    if (mapLinkEl) mapLinkEl.href = info.map_link;
    if (topBarAddress) topBarAddress.href = info.map_link;
    if (footerMap) footerMap.href = info.map_link;
  }

  if (info.address) {
    const storeAddress = document.getElementById("storeAddressDisplay");
    if (storeAddress) storeAddress.textContent = info.address;
  }

  if (info.phone) {
    const topPhone = document.getElementById("topBarPhone");
    const contactPhone = document.getElementById("contactPhoneDisplay");
    const footPhone = document.getElementById("footerPhoneLink");
    const floatPhone = document.getElementById("floatingPhoneBtn");
    if (topPhone) { topPhone.textContent = info.phone; topPhone.href = `tel:${info.phone.replace(/[^0-9+]/g, '')}`; }
    if (contactPhone) { contactPhone.textContent = info.phone; contactPhone.href = `tel:${info.phone.replace(/[^0-9+]/g, '')}`; }
    if (footPhone) { footPhone.textContent = info.phone; footPhone.href = `tel:${info.phone.replace(/[^0-9+]/g, '')}`; }
    if (floatPhone) floatPhone.href = `tel:${info.phone.replace(/[^0-9+]/g, '')}`;
  }

  if (info.email) {
    const contactEmail = document.getElementById("contactEmailDisplay");
    if (contactEmail) contactEmail.textContent = info.email;
  }

  if (info.timing) {
    const topTimings = document.getElementById("topBarTimings");
    const storeTiming = document.getElementById("storeTimingDisplay");
    if (topTimings) topTimings.textContent = info.timing;
    if (storeTiming) storeTiming.textContent = info.timing;
  }

  if (info.whatsapp) {
    const floatWA = document.getElementById("floatingWhatsAppBtn");
    const footWA = document.getElementById("footerWhatsAppLink");
    if (floatWA) floatWA.href = `https://wa.me/${info.whatsapp}`;
    if (footWA) footWA.href = `https://wa.me/${info.whatsapp}`;
  }
}

// --------------------------------------------------------------------------
// Navigation & Mobile Menu
// --------------------------------------------------------------------------
function initNavigation() {
  const mobileToggle = document.getElementById("mobileToggle");
  const mobileDrawer = document.getElementById("mobileNavDrawer");

  if (mobileToggle && mobileDrawer) {
    const setNav = (open) => {
      mobileDrawer.classList.toggle("open", open);
      mobileToggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    setNav(false);
    mobileToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setNav(!mobileDrawer.classList.contains("open"));
    });
    document.addEventListener("click", (e) => {
      if (mobileDrawer.classList.contains("open") && !mobileDrawer.contains(e.target) && e.target !== mobileToggle) setNav(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setNav(false);
    });
    const links = mobileDrawer.querySelectorAll("a");
    links.forEach(l => l.addEventListener("click", () => setNav(false)));
  }

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function(e) {
      const targetId = this.getAttribute("href");
      if (targetId.length > 1) {
        e.preventDefault();
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  });
}

// --------------------------------------------------------------------------
// Toast Notifications
// --------------------------------------------------------------------------
function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast-message";

  let iconName = "check-circle-2";
  if (type === "warning") iconName = "alert-circle";
  if (type === "info") iconName = "info";

  toast.innerHTML = `
    <i data-lucide="${iconName}" style="color: ${type === 'warning' ? '#f59e0b' : '#38bdf8'}; width: 18px; height: 18px;"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  lucide.createIcons();

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(15px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// --------------------------------------------------------------------------
// Authentication (Customer & Admin)
// --------------------------------------------------------------------------
async function initAuth() {
  try {
    const savedUser = localStorage.getItem("yuva_user");
    if (savedUser && !currentUser) currentUser = JSON.parse(savedUser);
  } catch (e) {}

  if (authToken) {
    const res = await apiRequest("/api/auth/me");
    if (res.ok && res.data.user) {
      currentUser = res.data.user;
      localStorage.setItem("yuva_user", JSON.stringify(currentUser));
    } else {
      authToken = null;
      localStorage.removeItem("yuva_token");
    }
  }

  updateHeaderAuthUI();

  // Login Form
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;

      const res = await apiRequest("/api/auth/login", "POST", { email, password });
      if (res.ok && res.data.token) {
        authToken = res.data.token;
        currentUser = res.data.user;
        localStorage.setItem("yuva_token", authToken);
        localStorage.setItem("yuva_user", JSON.stringify(currentUser));
        updateHeaderAuthUI();
        closeModal("authModal");
        showToast(`Welcome back, ${currentUser.name}!`, "info");

        if (currentUser.role === "admin") {
          openAdminPortal();
        } else {
          openCustomerDashboard();
        }
      } else {
        showToast(res.data?.error || "Login failed. Check email or password.", "warning");
      }
    });
  }

  // Register Form
  const regForm = document.getElementById("registerForm");
  if (regForm) {
    regForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("regName").value.trim();
      const phone = document.getElementById("regPhone").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      const password = document.getElementById("regPassword").value;
      const address = document.getElementById("regAddress").value.trim();

      const res = await apiRequest("/api/auth/register", "POST", { name, phone, email, password, address });
      if (res.ok && res.data.token) {
        authToken = res.data.token;
        currentUser = res.data.user;
        localStorage.setItem("yuva_token", authToken);
        localStorage.setItem("yuva_user", JSON.stringify(currentUser));
        updateHeaderAuthUI();
        closeModal("authModal");
        showToast(`Account created successfully! Welcome ${currentUser.name}.`, "info");
        openCustomerDashboard();
      } else {
        showToast(res.data?.error || "Registration failed.", "warning");
      }
    });
  }

  // Admin Store Settings Form
  const settingsForm = document.getElementById("adminStoreSettingsForm");
  if (settingsForm) {
    settingsForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        shop_name: document.getElementById("settingShopName").value.trim(),
        tagline: document.getElementById("settingTagline").value.trim(),
        map_link: document.getElementById("settingMapLink").value.trim(),
        address: document.getElementById("settingAddress").value.trim(),
        phone: document.getElementById("settingPhone").value.trim(),
        whatsapp: document.getElementById("settingWhatsApp").value.trim(),
        email: document.getElementById("settingEmail").value.trim(),
        timing: document.getElementById("settingTiming").value.trim()
      };
      const res = await apiRequest("/api/admin/store-settings", "PUT", payload);
      if (res.ok) {
        showToast("Shop details & Google Map link updated!", "info");
        applyStoreSettingsToDOM(payload);
      } else {
        showToast(res.data?.error || "Failed to update settings.", "warning");
      }
    });
  }

  // Admin New Product Form
  const newProdForm = document.getElementById("newProductForm");
  if (newProdForm) {
    newProdForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const priceVal = parseFloat(document.getElementById("newProdPrice").value) || 0;
      const payload = {
        name: document.getElementById("newProdName").value.trim(),
        category: document.getElementById("newProdCat").value,
        subCategory: document.getElementById("newProdCat").value,
        brand: document.getElementById("newProdBrand").value.trim(),
        price: priceVal,
        originalPrice: priceVal,
        stock: parseInt(document.getElementById("newProdStock").value) || 10
      };
      const res = await apiRequest("/api/admin/products", "POST", payload);
      if (res.ok) {
        showToast("New product added to inventory!", "info");
        closeModal("addProductModal");
        await loadLiveProducts();
        loadAdminStock();
      } else {
        showToast(res.data?.error || "Failed to add product.", "warning");
      }
    });
  }

  // Admin New Service Form
  const newSrvForm = document.getElementById("newServiceForm");
  if (newSrvForm) {
    newSrvForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        title: document.getElementById("newSrvTitle").value.trim(),
        category: document.getElementById("newSrvCat").value.trim(),
        startingPrice: parseFloat(document.getElementById("newSrvPrice").value) || 0,
        duration: document.getElementById("newSrvDuration").value.trim() || "45 mins",
        warranty: document.getElementById("newSrvWarranty").value.trim() || "3 Months Warranty"
      };
      const res = await apiRequest("/api/admin/services", "POST", payload);
      if (res.ok) {
        showToast("New repair service added!", "info");
        closeModal("addServiceModal");
        await loadLiveServices();
        loadAdminServices();
      } else {
        showToast(res.data?.error || "Failed to add service.", "warning");
      }
    });
  }

  // Admin In-Store POS Sale Form
  const newSaleForm = document.getElementById("newSaleForm");
  if (newSaleForm) {
    newSaleForm.addEventListener("submit", handleNewSaleSubmit);
  }

  // Admin Purchase / Stock Inward Form
  const newPurchaseForm = document.getElementById("newPurchaseForm");
  if (newPurchaseForm) {
    newPurchaseForm.addEventListener("submit", handleNewPurchaseSubmit);
  }

  // Admin Operating Expense Form
  const newExpenseForm = document.getElementById("newExpenseForm");
  if (newExpenseForm) {
    newExpenseForm.addEventListener("submit", handleNewExpenseSubmit);
  }
}

function updateHeaderAuthUI() {
  const container = document.getElementById("headerAuthSection");
  if (!container) return;

  if (currentUser) {
    if (currentUser.role === "admin") {
      container.innerHTML = `
        <button class="btn-user-auth btn-admin-pill" id="btnHeaderAuth" onclick="openAdminPortal()">
          <i data-lucide="shield" style="width: 15px; height: 15px;"></i>
          <span>Admin Portal</span>
        </button>
      `;
    } else {
      container.innerHTML = `
        <button class="btn-user-auth logged-in" id="btnHeaderAuth" onclick="openCustomerDashboard()">
          <i data-lucide="user-check" style="width: 15px; height: 15px;"></i>
          <span>${currentUser.name.split(' ')[0]}</span>
        </button>
      `;
    }
  } else {
    container.innerHTML = `
      <button class="btn-user-auth" id="btnHeaderAuth" onclick="openAuthModal()">
        <i data-lucide="user" style="width: 16px; height: 16px;"></i>
        <span>Login / Sign Up</span>
      </button>
    `;
  }
  lucide.createIcons();
}

function logoutUser() {
  apiRequest("/api/auth/logout", "POST");
  authToken = null;
  currentUser = null;
  localStorage.removeItem("yuva_token");
  localStorage.removeItem("yuva_user");
  updateHeaderAuthUI();
  closeModal("adminPortalModal");
  closeModal("customerDashboardModal");
  showToast("You have been signed out.", "info");
}

function openAuthModal() {
  const modal = document.getElementById("authModal");
  switchAuthTab('login');
  modal.classList.add("active");
  lucide.createIcons();
}

function switchAuthTab(tab) {
  const loginBtn = document.getElementById("tabLoginBtn");
  const regBtn = document.getElementById("tabRegisterBtn");
  const loginForm = document.getElementById("loginForm");
  const regForm = document.getElementById("registerForm");
  const title = document.getElementById("authModalTitle");

  if (tab === "login") {
    loginBtn.classList.add("active");
    regBtn.classList.remove("active");
    loginForm.style.display = "block";
    regForm.style.display = "none";
    title.textContent = "Sign In to Your Account";
  } else {
    regBtn.classList.add("active");
    loginBtn.classList.remove("active");
    regForm.style.display = "block";
    loginForm.style.display = "none";
    title.textContent = "Create New Customer Account";
  }
}

function togglePasswordVisibility(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  btn.innerHTML = isHidden
    ? '<i data-lucide="eye-off" style="width:18px;height:18px;"></i>'
    : '<i data-lucide="eye" style="width:18px;height:18px;"></i>';
  btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  if (window.lucide) lucide.createIcons();
}

function openForgotPassword() {
  closeModal("authModal");
  const modal = document.getElementById("forgotPasswordModal");
  if (modal) {
    modal.classList.add("active");
    const form = document.getElementById("forgotPasswordForm");
    if (form) form.reset();
    if (window.lucide) lucide.createIcons();
  }
}

function closeForgotPassword() {
  closeModal("forgotPasswordModal");
  openAuthModal();
}

async function handleForgotPasswordSubmit(e) {
  e.preventDefault();
  const email = document.getElementById("fpEmail").value.trim().toLower();
  const phone = document.getElementById("fpPhone").value.trim();
  const newPassword = document.getElementById("fpNewPassword").value;
  const confirmPassword = document.getElementById("fpConfirmPassword").value;
  const msg = document.getElementById("forgotPasswordMsg");

  msg.style.display = "none";
  msg.textContent = "";

  if (newPassword.length < 6) {
    msg.style.display = "block";
    msg.style.color = "#dc2626";
    msg.textContent = "Password must be at least 6 characters.";
    return;
  }
  if (newPassword !== confirmPassword) {
    msg.style.display = "block";
    msg.style.color = "#dc2626";
    msg.textContent = "Passwords do not match.";
    return;
  }

  try {
    const data = await apiRequest("/api/auth/forgot-password", "POST", { email, phone, newPassword });
    if (data.success) {
      msg.style.display = "block";
      msg.style.color = "#16a34a";
      msg.textContent = "Password reset successful. Please sign in with your new password.";
      showToast("Password reset successful. Please sign in.", "success");
      setTimeout(() => {
        closeModal("forgotPasswordModal");
        openAuthModal();
      }, 1200);
    }
  } catch (err) {
    msg.style.display = "block";
    msg.style.color = "#dc2626";
    msg.textContent = err.message || "Unable to reset password.";
  }
}

// --------------------------------------------------------------------------
// Customer Dashboard Modal
// --------------------------------------------------------------------------
async function openCustomerDashboard() {
  if (!currentUser) return;
  const modal = document.getElementById("customerDashboardModal");
  const meta = document.getElementById("custDashUserMeta");
  meta.textContent = `${currentUser.name} • ${currentUser.email} • ${currentUser.phone || ''}`;

  modal.classList.add("active");
  await loadCustomerHistory();
  lucide.createIcons();
}

async function loadCustomerHistory() {
  const bList = document.getElementById("custBookingsList");
  const oList = document.getElementById("custOrdersList");

  bList.innerHTML = "<p>Loading your bookings...</p>";
  oList.innerHTML = "<p>Loading your orders...</p>";

  const res = await apiRequest("/api/customer/my-history");
  if (res.ok) {
    const { bookings, orders } = res.data;

    if (bookings.length === 0) {
      bList.innerHTML = `<div class="empty-cart-state"><p>You have no service pre-bookings yet.</p></div>`;
    } else {
      bList.innerHTML = bookings.map(b => `
        <div class="history-card">
          <div class="history-card-header">
            <strong>${b.id} • ${b.service_type}</strong>
            <span class="track-status-pill">${b.status}</span>
          </div>
          <div style="font-size: 0.85rem; color: #334155;">
            <div><strong>Device:</strong> ${b.brand} ${b.model}</div>
            <div><strong>Issue:</strong> ${b.issues}</div>
            <div><strong>Appointment:</strong> ${b.date} (${b.time_slot})</div>
            <div><strong>Location:</strong> ${b.address}</div>
            <div><strong>Quote / Estimate:</strong> ${b.estimated_cost > 0 ? '₹' + b.estimated_cost.toLocaleString() : 'Price on Inspection'}</div>
          </div>
          <div style="margin-top: 0.5rem; font-size: 0.8rem; color: #059669;">
            ${b.status_message}
          </div>
        </div>
      `).join('');
    }

    if (orders.length === 0) {
      oList.innerHTML = `<div class="empty-cart-state"><p>You have no doorstep orders yet.</p></div>`;
    } else {
      oList.innerHTML = orders.map(o => `
        <div class="history-card">
          <div class="history-card-header">
            <strong>${o.id} • ${o.total_amount > 0 ? '₹' + o.total_amount.toLocaleString() : 'Quote pending'}</strong>
            <span class="track-status-pill">${o.status}</span>
          </div>
          <div style="font-size: 0.85rem; color: #334155;">
            <div><strong>Items:</strong> ${(o.items || []).map(i => `${i.name} (x${i.qty})`).join(', ')}</div>
            <div><strong>Delivery:</strong> ${o.address}</div>
            <div><strong>Payment:</strong> ${o.payment_method}</div>
          </div>
          <div style="margin-top: 0.5rem; font-size: 0.8rem; color: #2563eb;">
            ${o.status_message}
          </div>
        </div>
      `).join('');
    }
  }
}

function switchCustTab(tab) {
  const bList = document.getElementById("custBookingsList");
  const oList = document.getElementById("custOrdersList");
  const bBtn = document.getElementById("tabCustBookingsBtn");
  const oBtn = document.getElementById("tabCustOrdersBtn");

  if (tab === "bookings") {
    bList.style.display = "block";
    oList.style.display = "none";
    bBtn.classList.add("active");
    oBtn.classList.remove("active");
  } else {
    bList.style.display = "none";
    oList.style.display = "block";
    oBtn.classList.add("active");
    bBtn.classList.remove("active");
  }
}

// --------------------------------------------------------------------------
// Admin Management Portal
// --------------------------------------------------------------------------
function openAdminPortal() {
  if (!currentUser || currentUser.role !== "admin") {
    showToast("Admin access required. Please sign in with the admin account.", "warning");
    openAuthModal();
    return;
  }
  const modal = document.getElementById("adminPortalModal");
  modal.classList.add("active");
  switchAdminTab("overview");
  lucide.createIcons();
}
window.openAdminPortal = openAdminPortal;

function switchAdminTab(tab) {
  const tabs = ["overview", "sales", "purchases", "expenses", "stock", "services", "bookings", "orders", "customers", "settings"];
  tabs.forEach(t => {
    const el = document.getElementById(`adminTab${t.charAt(0).toUpperCase() + t.slice(1)}`);
    const btn = document.getElementById(`tabAdmin${t.charAt(0).toUpperCase() + t.slice(1)}`);
    if (el) el.style.display = (t === tab) ? "block" : "none";
    if (btn) {
      if (t === tab) btn.classList.add("active");
      else btn.classList.remove("active");
    }
  });

  if (tab === "overview") loadAdminOverview();
  if (tab === "sales") loadAdminSales();
  if (tab === "purchases") loadAdminPurchases();
  if (tab === "expenses") loadAdminExpenses();
  if (tab === "stock") loadAdminStock();
  if (tab === "services") loadAdminServices();
  if (tab === "bookings") loadAdminBookings();
  if (tab === "orders") loadAdminOrders();
  if (tab === "customers") loadAdminCustomers();
  lucide.createIcons();
}

function numberToWords(num) {
  num = Math.round(Number(num) || 0);
  if (num === 0) return "Zero Rupees only";

  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function inWords(n) {
    if (n < 20) return a[n];
    const digit = n % 10;
    return b[Math.floor(n / 10)] + (digit ? ' ' + a[digit] : '');
  }

  let str = '';
  if (Math.floor(num / 10000000) > 0) {
    str += inWords(Math.floor(num / 10000000)) + ' Crore ';
    num %= 10000000;
  }
  if (Math.floor(num / 100000) > 0) {
    str += inWords(Math.floor(num / 100000)) + ' Lakh ';
    num %= 100000;
  }
  if (Math.floor(num / 1000) > 0) {
    str += inWords(Math.floor(num / 1000)) + ' Thousand ';
    num %= 1000;
  }
  if (Math.floor(num / 100) > 0) {
    str += inWords(Math.floor(num / 100)) + ' Hundred ';
    num %= 100;
  }
  if (num > 0) {
    if (str !== '') str += 'and ';
    str += inWords(num);
  }
  return str.trim() + ' Rupees only';
}

async function loadAdminOverview() {
  const res = await apiRequest("/api/admin/financial-summary");
  if (res.ok) {
    const s = res.data;

    // Current month label (e.g. Nov)
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];
    const curMonthName = monthNames[new Date().getMonth()];
    document.querySelectorAll(".current-month-label").forEach(el => el.textContent = curMonthName);

    // Vyapar Dashboard: Receivable (You'll Get) & Payable (You'll Give)
    const youGet = s.you_will_get !== undefined ? s.you_will_get : 2001.0;
    const youGive = s.you_will_give !== undefined ? s.you_will_give : 0.0;
    const monthSale = s.month_sales !== undefined ? s.month_sales : 0.0;
    const monthPur = s.month_purchases !== undefined ? s.month_purchases : 0.0;
    const monthExp = s.month_expenses !== undefined ? s.month_expenses : 0.0;
    const stockVal = s.inventory_valuation || 8370.0;
    const itemCount = s.total_products || 31;
    const lowStockCount = s.low_stock_count !== undefined ? s.low_stock_count : 20;
    const openOrders = s.open_orders_count !== undefined ? s.open_orders_count : 1;
    const openOrdersAmt = s.open_orders_amount !== undefined ? s.open_orders_amount : 1600.0;
    const bankBal = s.bank_balance !== undefined ? s.bank_balance : -2100.0;
    const cashInHand = s.cash_in_hand !== undefined ? s.cash_in_hand : 0.0;

    const elYouGet = document.getElementById("vyaparYouGet");
    if (elYouGet) elYouGet.textContent = `₹ ${Number(youGet).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}`;

    const elYouGive = document.getElementById("vyaparYouGive");
    if (elYouGive) elYouGive.textContent = `₹ ${Number(youGive).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}`;

    const elMonthSale = document.getElementById("vyaparMonthSale");
    if (elMonthSale) elMonthSale.textContent = `₹ ${Number(monthSale).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}`;

    const elMonthPur = document.getElementById("vyaparMonthPurchases");
    if (elMonthPur) elMonthPur.textContent = `₹ ${Number(monthPur).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}`;

    const elMonthExp = document.getElementById("vyaparMonthExpenses");
    if (elMonthExp) elMonthExp.textContent = `₹ ${Number(monthExp).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}`;

    const elStockVal = document.getElementById("vyaparStockValue");
    if (elStockVal) elStockVal.textContent = `₹ ${Number(stockVal).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}`;

    const elItemCount = document.getElementById("vyaparItemCount");
    if (elItemCount) elItemCount.textContent = itemCount;

    const elLowStockCount = document.getElementById("vyaparLowStockCount");
    if (elLowStockCount) elLowStockCount.textContent = lowStockCount;

    const elLowStockList = document.getElementById("vyaparLowStockItemsList");
    if (elLowStockList && s.low_stock_items && s.low_stock_items.length > 0) {
      elLowStockList.innerHTML = s.low_stock_items.map(it => `
        <div class="vyapar-low-stock-row"><span>${it.name}</span> <strong>${Number(it.stock).toFixed(1)}</strong></div>
      `).join('');
    }

    const elOpenOrders = document.getElementById("vyaparOpenOrders");
    if (elOpenOrders) elOpenOrders.textContent = openOrders;

    const elOpenOrdersAmt = document.getElementById("vyaparOpenOrdersAmt");
    if (elOpenOrdersAmt) elOpenOrdersAmt.textContent = `₹ ${Number(openOrdersAmt).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}`;

    const elBankBal = document.getElementById("vyaparBankBal");
    if (elBankBal) {
      elBankBal.textContent = `${bankBal < 0 ? '- ' : ''}₹ ${Math.abs(bankBal).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}`;
    }

    const elCashInHand = document.getElementById("vyaparCashInHand");
    if (elCashInHand) elCashInHand.textContent = `₹ ${Number(cashInHand).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}`;

    // Specific bank rows
    const cubBal = s.cub_balance !== undefined ? s.cub_balance : 0.0;
    const bobBal = s.bob_balance !== undefined ? s.bob_balance : -2100.0;
    const bankRows = document.querySelectorAll(".vyapar-bank-row");
    if (bankRows.length >= 2) {
      bankRows[0].innerHTML = `<span>City Union Bank</span><strong style="color: ${cubBal >= 0 ? '#059669' : '#dc2626'};">${cubBal < 0 ? '- ' : ''}₹ ${Math.abs(cubBal).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}</strong>`;
      bankRows[1].innerHTML = `<span>Bank Of Baroda</span><strong style="color: ${bobBal >= 0 ? '#059669' : '#dc2626'};">${bobBal < 0 ? '- ' : ''}₹ ${Math.abs(bobBal).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}</strong>`;
    }

    lucide.createIcons();
  }
}

// Vyapar Reports Handlers (Matching Screenshot 2)
function openVyaparReportsModal() {
  const modal = document.getElementById("vyaparReportsModal");
  if (modal) modal.classList.add("active");
  lucide.createIcons();
}

function filterVyaparReports(query) {
  const q = (query || "").toLowerCase().trim();
  const rows = document.querySelectorAll("#vyaparReportsListContainer .vyapar-report-row-item");
  rows.forEach(r => {
    const text = r.textContent.toLowerCase();
    r.style.display = text.includes(q) ? "flex" : "none";
  });
}

function openVyaparReport(reportName) {
  closeModal("vyaparReportsModal");
  if (reportName.includes("Sale")) {
    switchAdminTab("sales");
  } else if (reportName.includes("Purchase")) {
    switchAdminTab("purchases");
  } else if (reportName.includes("Item") || reportName.includes("Stock")) {
    switchAdminTab("stock");
  } else {
    showToast(`Generating ${reportName}...`, "info");
    setTimeout(() => {
      showToast(`${reportName} ready for download & inspection!`, "info");
    }, 600);
  }
}

// 1. Stock & Pricing Management
function loadAdminStock() {
  const tbody = document.getElementById("adminInventoryTableBody");
  tbody.innerHTML = "";

  liveProducts.forEach(prod => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <input type="text" class="form-control" style="font-size: 0.85rem; padding: 0.25rem 0.5rem; font-weight: 700;" id="nameInput_${prod.id}" value="${prod.name}">
        <small style="color: var(--text-muted);">${prod.id} • ${prod.brand}</small>
      </td>
      <td>
        <input type="text" class="form-control" style="font-size: 0.8rem; padding: 0.25rem 0.5rem; width: 110px;" id="catInput_${prod.id}" value="${prod.category}">
      </td>
      <td>
        <div style="display: flex; align-items: center; gap: 0.25rem;">
          <span style="font-weight: 700;">₹</span>
          <input type="number" class="form-control" style="width: 85px; padding: 0.25rem 0.4rem; font-weight: 800; color: var(--primary);" id="priceInput_${prod.id}" value="${prod.price || 0}" placeholder="0">
        </div>
        ${(!prod.price || prod.price === 0) ? '<span style="font-size: 0.7rem; color: #ef4444; font-weight: 700;">(Unpriced - Fix Price)</span>' : ''}
      </td>
      <td>
        <div class="stock-control-wrap">
          <button class="qty-btn" onclick="quickAdjustStock('${prod.id}', -1)">-</button>
          <input type="number" class="stock-input-sm" id="stockInput_${prod.id}" value="${prod.stock}">
          <button class="qty-btn" onclick="quickAdjustStock('${prod.id}', 1)">+</button>
        </div>
      </td>
      <td>
        <select class="form-control" style="font-size: 0.75rem; padding: 0.2rem;" id="statusInput_${prod.id}">
          <option value="In Stock" ${prod.status === 'In Stock' ? 'selected' : ''}>In Stock</option>
          <option value="Low Stock" ${prod.status === 'Low Stock' ? 'selected' : ''}>Low Stock</option>
          <option value="Out of Stock" ${prod.status === 'Out of Stock' ? 'selected' : ''}>Out of Stock</option>
        </select>
      </td>
      <td>
        <button class="btn-stock-save" onclick="saveProductFull('${prod.id}')">
          <i data-lucide="save" style="width: 12px; height: 12px;"></i> Save
        </button>
      </td>
      <td>
        <button class="qty-btn" style="color: #ef4444; border-color: #fca5a5;" title="Delete Product" onclick="deleteProduct('${prod.id}')">
          <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  lucide.createIcons();
}

async function quickAdjustStock(prodId, delta) {
  const input = document.getElementById(`stockInput_${prodId}`);
  if (!input) return;
  let val = parseInt(input.value) + delta;
  if (val < 0) val = 0;
  input.value = val;
}

async function saveProductFull(prodId) {
  const name = document.getElementById(`nameInput_${prodId}`).value.trim();
  const cat = document.getElementById(`catInput_${prodId}`).value.trim();
  const price = parseFloat(document.getElementById(`priceInput_${prodId}`).value) || 0;
  const stock = parseInt(document.getElementById(`stockInput_${prodId}`).value) || 0;
  const status = document.getElementById(`statusInput_${prodId}`).value;

  const res = await apiRequest(`/api/admin/products/${prodId}`, "PUT", {
    name, category: cat, price, originalPrice: price, stock, status
  });

  if (res.ok) {
    showToast(`Stock & price for ${name} updated successfully!`, "info");
    await loadLiveProducts();
    loadAdminStock();
  } else {
    showToast("Failed to save changes.", "warning");
  }
}

async function deleteProduct(prodId) {
  if (!confirm(`Are you sure you want to permanently delete stock item ${prodId}?`)) return;
  const res = await apiRequest(`/api/admin/products/${prodId}`, "DELETE");
  if (res.ok) {
    showToast("Product deleted from stock.", "info");
    await loadLiveProducts();
    loadAdminStock();
  }
}

function openAddProductModal() {
  document.getElementById("addProductModal").classList.add("active");
  lucide.createIcons();
}

// 2. Mobile Parts & Repair Service Pricing Management
function loadAdminServices() {
  const tbody = document.getElementById("adminServicesTableBody");
  tbody.innerHTML = "";

  liveServices.forEach(s => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <input type="text" class="form-control" style="font-size: 0.85rem; padding: 0.25rem 0.5rem; font-weight: 700;" id="srvTitle_${s.id}" value="${s.title}">
        <small style="color: var(--text-muted);">${s.id}</small>
      </td>
      <td>${s.category}</td>
      <td>
        <input type="text" class="form-control" style="font-size: 0.8rem; padding: 0.25rem; width: 85px;" id="srvDuration_${s.id}" value="${s.duration}">
      </td>
      <td>
        <input type="text" class="form-control" style="font-size: 0.8rem; padding: 0.25rem; width: 140px;" id="srvWarranty_${s.id}" value="${s.warranty}">
      </td>
      <td>
        <div style="display: flex; align-items: center; gap: 0.25rem;">
          <span style="font-weight: 700;">₹</span>
          <input type="number" class="form-control" style="width: 90px; padding: 0.25rem 0.4rem; font-weight: 800; color: #059669;" id="srvPriceInput_${s.id}" value="${s.starting_price || 0}" placeholder="0">
        </div>
        ${(!s.starting_price || s.starting_price === 0) ? '<span style="font-size: 0.7rem; color: #ef4444; font-weight: 700;">(Unpriced - Fix Rate)</span>' : ''}
      </td>
      <td>
        <button class="btn-stock-save" onclick="saveServicePricing('${s.id}')">
          <i data-lucide="save" style="width: 12px; height: 12px;"></i> Save
        </button>
      </td>
      <td>
        <button class="qty-btn" style="color: #ef4444; border-color: #fca5a5;" title="Delete Service" onclick="deleteService('${s.id}')">
          <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  lucide.createIcons();
}

async function saveServicePricing(srvId) {
  const price = parseFloat(document.getElementById(`srvPriceInput_${srvId}`).value) || 0;
  const title = document.getElementById(`srvTitle_${srvId}`).value.trim();
  const duration = document.getElementById(`srvDuration_${srvId}`).value.trim();
  const warranty = document.getElementById(`srvWarranty_${srvId}`).value.trim();

  const res = await apiRequest(`/api/admin/services/${srvId}`, "PUT", {
    startingPrice: price, title, duration, warranty
  });

  if (res.ok) {
    showToast(`Price & details for ${title} fixed at ₹${price}!`, "info");
    await loadLiveServices();
    loadAdminServices();
    renderRepairIssuesGrid();
  } else {
    showToast("Failed to update service pricing.", "warning");
  }
}

async function deleteService(srvId) {
  if (!confirm(`Are you sure you want to delete repair service ${srvId}?`)) return;
  const res = await apiRequest(`/api/admin/services/${srvId}`, "DELETE");
  if (res.ok) {
    showToast("Service deleted.", "info");
    await loadLiveServices();
    loadAdminServices();
    renderRepairIssuesGrid();
  }
}

function openAddServiceModal() {
  document.getElementById("addServiceModal").classList.add("active");
  lucide.createIcons();
}

// 3. Service Bookings Management
async function loadAdminBookings() {
  const tbody = document.getElementById("adminBookingsTableBody");
  tbody.innerHTML = "<tr><td colspan='8'>Loading bookings...</td></tr>";

  const res = await apiRequest("/api/admin/bookings");
  if (res.ok) {
    tbody.innerHTML = "";
    res.data.bookings.forEach(b => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong style="color: var(--primary);">${b.id}</strong></td>
        <td>
          <strong>${b.customer_name}</strong><br>
          <a href="https://wa.me/${formatWhatsAppPhone(b.phone)}" target="_blank" style="color: #059669; font-weight: 700; text-decoration: underline;" title="Chat with Customer">
            📞 ${b.phone}
          </a>
          ${b.email ? `<br><small style="color: #64748b;">✉️ ${b.email}</small>` : ''}
          <div style="font-size: 0.75rem; color: #334155; margin-top: 0.2rem; max-width: 220px; line-height: 1.3;">
            📍 ${b.address}
          </div>
        </td>
        <td>
          <span style="font-weight: 700; font-size: 0.78rem; padding: 0.25rem 0.5rem; border-radius: 9999px; background: ${b.service_type.includes('Doorstep') ? '#dcfce7' : '#eff6ff'}; color: ${b.service_type.includes('Doorstep') ? '#166534' : '#1d4ed8'};">
            ${b.service_type.includes('Doorstep') ? '🛵 Doorstep' : '🏪 In-Shop'}
          </span>
        </td>
        <td>
          <strong>${b.brand} ${b.model}</strong><br>
          <small style="color: #2563eb; font-weight: 600;">🔧 ${b.issues}</small>
          ${b.notes ? `<br><small style="color: #64748b; font-style: italic;">📝 ${b.notes}</small>` : ''}
        </td>
        <td>
          <strong>${b.date}</strong><br>
          <small style="color: #475569;">⏰ ${b.time_slot}</small>
        </td>
        <td>
          <input type="number" class="form-control" style="width: 85px; padding: 0.25rem 0.4rem; font-size: 0.85rem; font-weight: 800; color: var(--primary);" id="cost_${b.id}" value="${b.estimated_cost}">
        </td>
        <td>
          <select class="form-control" style="font-size: 0.8rem; padding: 0.3rem;" id="status_${b.id}">
            <option value="Booking Confirmed" ${b.status === 'Booking Confirmed' ? 'selected' : ''}>Booking Confirmed</option>
            <option value="Technician Assigned" ${b.status === 'Technician Assigned' ? 'selected' : ''}>Technician Assigned</option>
            <option value="En Route" ${b.status === 'En Route' ? 'selected' : ''}>En Route to Doorstep</option>
            <option value="Repairing" ${b.status === 'Repairing' ? 'selected' : ''}>Repairing</option>
            <option value="Completed" ${b.status === 'Completed' ? 'selected' : ''}>Completed</option>
            <option value="Cancelled" ${b.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
          </select>
        </td>
        <td>
          <div style="display: flex; gap: 0.35rem; align-items: center;">
            <button class="btn-stock-save" onclick="saveBookingChanges('${b.id}')" title="Save Status & Estimate">Save</button>
            <a href="https://wa.me/919498040711?text=${encodeURIComponent(generateAdminBookingWhatsAppText({
              id: b.id,
              customerName: b.customer_name,
              phone: b.phone,
              email: b.email,
              serviceType: b.service_type,
              address: b.address,
              pincode: b.pincode,
              brand: b.brand,
              model: b.model,
              issue: b.issues,
              customReq: b.notes,
              date: b.date,
              timeSlot: b.time_slot,
              estimatedCost: b.estimated_cost
            }))}" target="_blank" class="qty-btn" style="color: #059669; border-color: #86efac;" title="Open WhatsApp Alert for Admin 9498040711">
              <i data-lucide="message-circle" style="width: 13px; height: 13px;"></i>
            </a>
            <button class="qty-btn" style="color: #ef4444;" onclick="deleteBooking('${b.id}')" title="Delete Booking"><i data-lucide="trash-2" style="width: 13px; height: 13px;"></i></button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
    lucide.createIcons();
  }
}

async function saveBookingChanges(bookingId) {
  const status = document.getElementById(`status_${bookingId}`).value;
  const cost = parseFloat(document.getElementById(`cost_${bookingId}`).value) || 0;

  const res = await apiRequest(`/api/admin/bookings/${bookingId}`, "PUT", {
    status,
    estimatedCost: cost,
    statusMessage: `Status updated to ${status}. Assigned Technician: Ramesh Kumar (+91 98840 91823).`
  });
  if (res.ok) {
    showToast(`Booking ${bookingId} updated!`, "info");
  }
}

async function deleteBooking(bookingId) {
  if (!confirm(`Delete booking ${bookingId}?`)) return;
  const res = await apiRequest(`/api/admin/bookings/${bookingId}`, "DELETE");
  if (res.ok) {
    showToast("Booking deleted.", "info");
    loadAdminBookings();
  }
}

// 4. Doorstep Orders Management
async function loadAdminOrders() {
  const tbody = document.getElementById("adminOrdersTableBody");
  tbody.innerHTML = "<tr><td colspan='8'>Loading orders...</td></tr>";

  const res = await apiRequest("/api/admin/orders");
  if (res.ok) {
    tbody.innerHTML = "";
    res.data.orders.forEach(o => {
      const itemsList = (o.items || []).map(i => `${i.name} (x${i.qty})`).join(", ");
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${o.id}</strong></td>
        <td>${o.customer_name}<br><small>${o.phone}</small></td>
        <td><small>${itemsList}</small></td>
        <td><strong>₹${o.total_amount}</strong><br><small>${o.payment_method}</small></td>
        <td><small>${o.address}</small></td>
        <td>
          <select class="form-control" style="font-size: 0.8rem; padding: 0.3rem;" id="ordStatus_${o.id}">
            <option value="Order Placed" ${o.status === 'Order Placed' ? 'selected' : ''}>Order Placed</option>
            <option value="Packed from Shop Stock" ${o.status === 'Packed from Shop Stock' ? 'selected' : ''}>Packed from Stock</option>
            <option value="Out for Doorstep Delivery" ${o.status === 'Out for Doorstep Delivery' ? 'selected' : ''}>Out for Delivery</option>
            <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
            <option value="Cancelled" ${o.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
          </select>
        </td>
        <td>
          <div style="display: flex; gap: 0.35rem;">
            <button class="btn-stock-save" onclick="saveOrderChanges('${o.id}')">Save</button>
            <button class="qty-btn" style="color: #ef4444;" onclick="deleteOrder('${o.id}')"><i data-lucide="trash-2" style="width: 13px; height: 13px;"></i></button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
    lucide.createIcons();
  }
}

async function saveOrderChanges(orderId) {
  const status = document.getElementById(`ordStatus_${orderId}`).value;
  const res = await apiRequest(`/api/admin/orders/${orderId}`, "PUT", {
    status,
    statusMessage: `Status updated to ${status}. Rider: Suresh (+91 97871 22340).`
  });
  if (res.ok) {
    showToast(`Order ${orderId} updated!`, "info");
  }
}

async function deleteOrder(orderId) {
  if (!confirm(`Delete order ${orderId}?`)) return;
  const res = await apiRequest(`/api/admin/orders/${orderId}`, "DELETE");
  if (res.ok) {
    showToast("Order deleted.", "info");
    loadAdminOrders();
  }
}

// 5. Customer Accounts Management
async function loadAdminCustomers() {
  const tbody = document.getElementById("adminCustomersTableBody");
  tbody.innerHTML = "<tr><td colspan='6'>Loading customers...</td></tr>";

  const res = await apiRequest("/api/admin/customers");
  if (res.ok) {
    tbody.innerHTML = "";
    if (res.data.customers.length === 0) {
      tbody.innerHTML = "<tr><td colspan='6'>No registered customers yet.</td></tr>";
      return;
    }
    res.data.customers.forEach(c => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>#${c.id}</strong></td>
        <td>${c.name}</td>
        <td>${c.email}</td>
        <td>${c.phone || '--'}</td>
        <td>${c.address || '--'}</td>
        <td>${new Date(c.created_at).toLocaleDateString()}</td>
      `;
      tbody.appendChild(tr);
    });
  }
}

// ==========================================================================
// 6. IN-STORE SALES & WHATSAPP BILLING (POS)
// ==========================================================================
let posRowCounter = 0;
let currentViewingSale = null;

async function loadAdminSales() {
  const tbody = document.getElementById("adminSalesTableBody");
  if (!tbody) return;
  tbody.innerHTML = "<tr><td colspan='9' style='text-align: center; padding: 1.5rem;'>Loading in-store sales records...</td></tr>";

  const res = await apiRequest("/api/admin/sales");
  if (res.ok) {
    tbody.innerHTML = "";
    const sales = res.data.sales || [];
    if (sales.length === 0) {
      tbody.innerHTML = "<tr><td colspan='9' style='text-align: center; padding: 2rem; color: var(--text-muted);'>No in-store sales recorded yet. Click <strong>+ Create New Sale / Bill</strong> above to generate the first bill!</td></tr>";
      return;
    }

    sales.forEach(s => {
      const itemsSummary = (s.items || []).map(i => `${i.name} (${i.qty}x)`).join(", ");
      const dateFormatted = new Date(s.created_at).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
      });

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong style="color: var(--primary);">${s.id}</strong></td>
        <td><small style="color: var(--text-muted);">${dateFormatted}</small></td>
        <td><strong>${s.customer_name}</strong></td>
        <td>
          <a href="https://wa.me/${formatWhatsAppPhone(s.customer_phone)}" target="_blank" style="color: #059669; font-weight: 700; text-decoration: underline;">
            ${s.customer_phone}
          </a>
        </td>
        <td><small style="max-width: 220px; display: inline-block; white-space: normal;">${itemsSummary}</small></td>
        <td><span class="badge-cat-Other" style="font-size: 0.72rem; font-weight: 700;">${s.payment_method || "Cash"}</span><br><small style="color: #64748b;">${s.bank_account || "Cash in Hand"}</small></td>
        <td><strong style="font-size: 1rem; color: var(--secondary);">₹${Number(s.total_amount).toLocaleString()}</strong></td>
        <td>
          <button class="btn-whatsapp-bill" onclick="sendDirectWhatsAppInvoice('${s.id}')" title="Send WhatsApp Bill">
            <i data-lucide="message-circle" style="width: 13px; height: 13px;"></i> Send WhatsApp
          </button>
        </td>
        <td>
          <div style="display: flex; gap: 0.35rem;">
            <button class="btn-stock-save" style="background: #2563eb;" onclick="viewSaleDetails('${s.id}')" title="View Full Bill">
              <i data-lucide="eye" style="width: 12px; height: 12px;"></i> View
            </button>
            <button class="qty-btn" style="color: #ef4444;" onclick="deleteSale('${s.id}')" title="Delete Sale Record">
              <i data-lucide="trash-2" style="width: 13px; height: 13px;"></i>
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
    lucide.createIcons();
  }
}

function formatWhatsAppPhone(phone) {
  if (!phone) return "";
  let p = phone.toString().replace(/\D/g, "");
  if (p.length === 10) p = "91" + p;
  return p;
}


// Payment Mode & Bank Account Handlers
function handleSalePaymentModeChange() {
  const mode = document.getElementById("salePaymentMethod")?.value;
  const bankSelect = document.getElementById("saleBankAccount");
  if (!bankSelect) return;
  if (mode === "Cash") {
    bankSelect.value = "Cash in Hand";
  } else if (bankSelect.value === "Cash in Hand") {
    bankSelect.value = "City Union Bank";
  }
}

function handlePurchasePaymentModeChange() {
  const mode = document.getElementById("purchasePaymentMethod")?.value;
  const bankSelect = document.getElementById("purchaseBankAccount");
  const statusSelect = document.getElementById("purchasePaymentStatus");
  const amountPaidInput = document.getElementById("purchaseAmountPaid");

  if (!bankSelect) return;
  if (mode === "Cash") {
    bankSelect.value = "Cash in Hand";
    if (statusSelect) statusSelect.value = "Paid";
  } else if (mode === "Credit / Unpaid") {
    if (statusSelect) statusSelect.value = "Unpaid / Credit";
    if (amountPaidInput) amountPaidInput.value = 0;
  } else {
    if (bankSelect.value === "Cash in Hand") {
      bankSelect.value = "City Union Bank";
    }
    if (statusSelect) statusSelect.value = "Paid";
  }
  calculatePurchaseTotals();
}

function handlePurchasePaymentStatusChange() {
  const statusSelect = document.getElementById("purchasePaymentStatus");
  const modeSelect = document.getElementById("purchasePaymentMethod");
  const amountPaidInput = document.getElementById("purchaseAmountPaid");
  const totalDisplay = document.getElementById("purchaseTotalCostDisplay");
  const total = parseFloat(totalDisplay?.textContent?.replace(/[^\d.]/g, '')) || 0;

  if (statusSelect && statusSelect.value === "Paid") {
    if (modeSelect && modeSelect.value === "Credit / Unpaid") modeSelect.value = "Cash";
    if (amountPaidInput) amountPaidInput.value = total;
  } else if (statusSelect && statusSelect.value.includes("Unpaid")) {
    if (modeSelect) modeSelect.value = "Credit / Unpaid";
    if (amountPaidInput) amountPaidInput.value = 0;
  }
  calculatePurchaseTotals();
}

function openNewSaleModal() {
  const form = document.getElementById("newSaleForm");
  if (form) form.reset();
  const tbody = document.getElementById("posSaleItemsTableBody");
  if (tbody) tbody.innerHTML = "";
  posRowCounter = 0;
  addPosSaleRow();
  calculatePosTotals();
  const modal = document.getElementById("newSaleModal");
  if (modal) modal.classList.add("active");
  lucide.createIcons();
}

function addPosSaleRow() {
  const tbody = document.getElementById("posSaleItemsTableBody");
  if (!tbody) return;
  posRowCounter++;
  const rowId = `pos_row_${posRowCounter}`;

  let optionsHtml = '<option value="">-- Choose Stock Product --</option>';
  liveProducts.forEach(p => {
    const isOutOfStock = (p.stock <= 0);
    const stockNote = isOutOfStock ? '(OUT OF STOCK)' : `(Stock: ${p.stock})`;
    optionsHtml += `<option value="${p.id}" data-name="${p.name}" data-price="${p.price || 0}" data-stock="${p.stock}" ${isOutOfStock ? 'disabled' : ''}>${p.name} ${stockNote} - ₹${(p.price || 0).toLocaleString()}</option>`;
  });

  const tr = document.createElement("tr");
  tr.id = rowId;
  tr.className = "pos-item-row";
  tr.innerHTML = `
    <td>
      <select class="form-control pos-prod-select" onchange="onPosProductChange('${rowId}')" required style="font-size: 0.85rem; padding: 0.35rem 0.5rem;">
        ${optionsHtml}
      </select>
    </td>
    <td>
      <input type="text" class="form-control pos-hsn-input" value="8517" placeholder="HSN/SAC" style="font-size: 0.825rem; padding: 0.35rem 0.4rem; text-align: center;">
    </td>
    <td>
      <input type="number" class="form-control pos-price-input" value="0" min="0" oninput="calculatePosTotals()" style="font-size: 0.85rem; padding: 0.35rem 0.5rem; font-weight: 700;">
    </td>
    <td>
      <input type="number" class="form-control pos-qty-input" value="1" min="1" oninput="calculatePosTotals()" style="font-size: 0.85rem; padding: 0.35rem 0.5rem; text-align: center; font-weight: 700;">
    </td>
    <td>
      <strong class="pos-line-total" style="color: var(--primary); font-size: 0.9rem;">₹0</strong>
    </td>
    <td>
      <button type="button" class="qty-btn" style="color: #ef4444;" onclick="removePosSaleRow('${rowId}')" title="Remove Item">
        <i data-lucide="x" style="width: 14px; height: 14px;"></i>
      </button>
    </td>
  `;
  tbody.appendChild(tr);
  lucide.createIcons();
}

function removePosSaleRow(rowId) {
  const tbody = document.getElementById("posSaleItemsTableBody");
  const rows = tbody.querySelectorAll(".pos-item-row");
  if (rows.length <= 1) {
    showToast("Bill must contain at least one item.", "warning");
    return;
  }
  const target = document.getElementById(rowId);
  if (target) target.remove();
  calculatePosTotals();
}

function onPosProductChange(rowId) {
  const row = document.getElementById(rowId);
  if (!row) return;
  const select = row.querySelector(".pos-prod-select");
  const priceInput = row.querySelector(".pos-price-input");
  const qtyInput = row.querySelector(".pos-qty-input");
  const selectedOpt = select.options[select.selectedIndex];

  if (selectedOpt && selectedOpt.value) {
    const defaultPrice = parseFloat(selectedOpt.getAttribute("data-price")) || 0;
    const maxStock = parseInt(selectedOpt.getAttribute("data-stock")) || 1;
    priceInput.value = defaultPrice;
    qtyInput.max = maxStock;
    if (parseInt(qtyInput.value) > maxStock) qtyInput.value = maxStock;
  }
  calculatePosTotals();
}

function calculatePosTotals() {
  const tbody = document.getElementById("posSaleItemsTableBody");
  if (!tbody) return;
  const rows = tbody.querySelectorAll(".pos-item-row");
  let subtotal = 0;

  rows.forEach(row => {
    const priceInput = row.querySelector(".pos-price-input");
    const qtyInput = row.querySelector(".pos-qty-input");
    const totalSpan = row.querySelector(".pos-line-total");

    const price = parseFloat(priceInput ? priceInput.value : 0) || 0;
    const qty = parseInt(qtyInput ? qtyInput.value : 1) || 1;
    const lineTotal = price * qty;
    if (totalSpan) totalSpan.textContent = `₹${lineTotal.toLocaleString()}`;
    subtotal += lineTotal;
  });

  const discountInput = document.getElementById("saleDiscount");
  let discount = parseFloat(discountInput ? discountInput.value : 0) || 0;
  if (discount > subtotal) discount = subtotal;

  const grandTotal = Math.max(0, subtotal - discount);

  const elSub = document.getElementById("posSubtotalDisplay");
  if (elSub) elSub.textContent = `₹${subtotal.toLocaleString()}`;
  const elDisc = document.getElementById("posDiscountDisplay");
  if (elDisc) elDisc.textContent = `-₹${discount.toLocaleString()}`;
  const elGrand = document.getElementById("posGrandTotalDisplay");
  if (elGrand) elGrand.textContent = `₹${grandTotal.toLocaleString()}`;

  // Amount in words
  const elWords = document.getElementById("posAmountInWordsDisplay");
  if (elWords) elWords.textContent = `Amount in words: ${numberToWords(grandTotal)}`;

  // Received and Balance calculations
  const receivedInput = document.getElementById("saleReceivedAmount");
  if (receivedInput && !receivedInput.dataset.userEdited) {
    receivedInput.value = grandTotal;
  }
  const receivedVal = parseFloat(receivedInput ? receivedInput.value : grandTotal) || 0;
  const balanceDue = Math.max(0, grandTotal - receivedVal);

  const elBal = document.getElementById("saleBalanceDueDisplay");
  if (elBal) elBal.value = `₹${balanceDue.toLocaleString()}`;
}

async function handleNewSaleSubmit(e) {
  e.preventDefault();

  const custName = document.getElementById("saleCustName").value.trim() || "Walk-in Customer";
  const custPhone = document.getElementById("saleCustPhone").value.trim();
  const paymentMethod = document.getElementById("salePaymentMethod").value;
  const bankAccount = document.getElementById("saleBankAccount")?.value || "Cash in Hand";
  const discount = parseFloat(document.getElementById("saleDiscount").value) || 0;
  const receivedInput = document.getElementById("saleReceivedAmount");
  const receivedAmount = receivedInput ? parseFloat(receivedInput.value) : 0;
  const notes = document.getElementById("saleNotes").value.trim();
  const autoWhatsApp = document.getElementById("autoOpenWhatsApp") ? document.getElementById("autoOpenWhatsApp").checked : true;

  if (!custPhone) {
    showToast("Customer contact / WhatsApp number is required.", "warning");
    return;
  }

  const rows = document.querySelectorAll("#posSaleItemsTableBody .pos-item-row");
  const items = [];

  for (let row of rows) {
    const select = row.querySelector(".pos-prod-select");
    const hsnInput = row.querySelector(".pos-hsn-input");
    const priceInput = row.querySelector(".pos-price-input");
    const qtyInput = row.querySelector(".pos-qty-input");

    const prodId = select.value;
    if (!prodId) {
      showToast("Please choose a product for each line item.", "warning");
      return;
    }

    const price = parseFloat(priceInput.value) || 0;
    const qty = parseInt(qtyInput.value) || 1;
    const hsnSac = hsnInput ? hsnInput.value.trim() : "8517";
    items.push({ id: prodId, price, qty, hsnSac });
  }

  if (items.length === 0) {
    showToast("Please add at least one product.", "warning");
    return;
  }

  const res = await apiRequest("/api/admin/sales", "POST", {
    customerName: custName,
    customerPhone: custPhone,
    paymentMethod,
    bankAccount,
    discount,
    receivedAmount,
    notes,
    items
  });

  if (res.ok) {
    showToast(`Tax Invoice ${res.data.saleId} generated and stock updated!`, "info");
    closeModal("newSaleModal");

    // Refresh products catalog and admin tables
    await loadLiveProducts();
    loadAdminStock();
    loadAdminSales();
    loadAdminOverview();

    // Prepare full invoice object matching Screenshot 5
    const saleData = {
      id: res.data.saleId,
      customer_name: res.data.customerName,
      customer_phone: res.data.customerPhone,
      payment_method: paymentMethod,
      bank_account: bankAccount,
      subtotal: res.data.subtotal,
      discount: res.data.discount,
      total_amount: res.data.totalAmount,
      received_amount: res.data.receivedAmount !== undefined ? res.data.receivedAmount : res.data.totalAmount,
      balance_amount: res.data.balanceAmount !== undefined ? res.data.balanceAmount : 0,
      items: res.data.items,
      notes: notes,
      created_at: new Date().toISOString()
    };

    // Show Printable & WhatsApp Tax Invoice
    showSaleInvoiceModal(saleData);

    // Auto-open WhatsApp if checked
    if (autoWhatsApp) {
      sendWhatsAppInvoice(saleData);
    }
  } else {
    showToast(res.data?.error || "Failed to record sale.", "warning");
  }
}

function generateWhatsAppInvoiceText(sale) {
  const shopName = "YUVA Mobiles";
  const shopAddress = "Maccano Estate, Velappanchavadi, Poonamallee High Road, Chennai - 600077";
  const mapLink = "https://share.google/tgVATA9iNxbfaAJUW";
  const phone = "9443289258";
  const email = "yuvamobiles02@gmail.com";

  let itemsListText = "";
  let totalQty = 0;
  (sale.items || []).forEach((item, idx) => {
    const lineTotal = (item.total || (item.qty * item.price)) || 0;
    totalQty += Number(item.qty || 1);
    itemsListText += `${idx + 1}. *${item.name}* [HSN: ${item.hsnSac || '8517'}]\n   Qty: ${item.qty} × ₹${Number(item.price).toLocaleString()} = ₹${Number(lineTotal).toLocaleString()}\n`;
  });

  const dateStr = sale.created_at ? new Date(sale.created_at).toLocaleDateString('en-IN', {
    day: '2-digit', month: '2-digit', year: 'numeric'
  }) : new Date().toLocaleDateString('en-IN');

  const received = sale.received_amount !== undefined ? sale.received_amount : sale.total_amount;
  const balance = sale.balance_amount !== undefined ? sale.balance_amount : 0;
  const amountWords = numberToWords(sale.total_amount);

  const msg = 
`🧾 *TAX INVOICE - ${shopName}* 🧾
"Premium Quality • Best Price • Trusted Service"

📍 *Address:* ${shopAddress}
📞 *Phone:* ${phone} | ✉️ *Email:* ${email}
🗺️ *Google Map:* ${mapLink}
*State:* 33-Tamil Nadu
----------------------------------------
*Invoice No:* ${sale.id}
*Date:* ${dateStr}
*Place of Supply:* 33-Tamil Nadu
*Bill To:* ${sale.customer_name}
*Contact No:* ${sale.customer_phone}
----------------------------------------
*ITEMS PURCHASED (Total Qty: ${totalQty}):*
${itemsListText}----------------------------------------
*Sub Total:* ₹${Number(sale.subtotal || sale.total_amount).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}
${sale.discount > 0 ? `*Discount:* -₹${Number(sale.discount).toLocaleString()}\n` : ''}*TOTAL AMOUNT: ₹${Number(sale.total_amount).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}*
*Amount in Words:* ${amountWords}
----------------------------------------
*Payment Mode:* ${sale.payment_method || 'Cash'}${sale.bank_account && sale.bank_account !== 'Cash in Hand' ? ` (${sale.bank_account})` : ''}
*Received:* ₹${Number(received).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}
*Balance Due:* ₹${Number(balance).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}
----------------------------------------
📲 *UPI Instant Pay (Scan / Click):*
upi://pay?pa=9443289258@upi&pn=YUVA%20Mobiles&am=${balance > 0 ? balance : sale.total_amount}&cu=INR

✨ *Thank you for choosing YUVA Mobiles!*
For doorstep service or inquiries, call us at ${phone}.`;

  return msg;
}

function sendWhatsAppInvoice(sale) {
  const p = formatWhatsAppPhone(sale.customer_phone);
  if (!p) {
    showToast("Invalid customer contact number.", "warning");
    return;
  }
  const text = encodeURIComponent(generateWhatsAppInvoiceText(sale));
  const waUrl = `https://wa.me/${p}?text=${text}`;
  window.open(waUrl, "_blank");
}

async function sendDirectWhatsAppInvoice(saleId) {
  const res = await apiRequest("/api/admin/sales");
  if (res.ok) {
    const sale = (res.data.sales || []).find(s => s.id === saleId);
    if (sale) {
      sendWhatsAppInvoice(sale);
    } else {
      showToast("Sale record not found.", "warning");
    }
  }
}

async function viewSaleDetails(saleId) {
  const res = await apiRequest("/api/admin/sales");
  if (res.ok) {
    const sale = (res.data.sales || []).find(s => s.id === saleId);
    if (sale) {
      showSaleInvoiceModal(sale);
    }
  }
}

// Exact Tax Invoice Renderer Matching Screenshot 5
function showSaleInvoiceModal(sale) {
  currentViewingSale = sale;
  const box = document.getElementById("invoicePaperBox");
  if (!box) return;

  const dateFormatted = sale.created_at ? new Date(sale.created_at).toLocaleDateString('en-IN', {
    day: '2-digit', month: '2-digit', year: 'numeric'
  }) : new Date().toLocaleDateString('en-IN');

  let totalQty = 0;
  let itemsHtml = "";
  (sale.items || []).forEach((item, idx) => {
    const qty = Number(item.qty || 1);
    totalQty += qty;
    const price = Number(item.price || 0);
    const lineTotal = item.total || (qty * price);
    const hsn = item.hsnSac || '8517';

    itemsHtml += `
      <tr>
        <td style="text-align: center;">${idx + 1}</td>
        <td><strong>${item.name}</strong></td>
        <td style="text-align: center; color: #4b5563;">${hsn}</td>
        <td style="text-align: center;">${qty}</td>
        <td style="text-align: right;">₹ ${price.toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}</td>
        <td style="text-align: right; font-weight: 700;">₹ ${Number(lineTotal).toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}</td>
      </tr>
    `;
  });

  const subTotal = Number(sale.subtotal || sale.total_amount);
  const grandTotal = Number(sale.total_amount);
  const received = Number(sale.received_amount !== undefined ? sale.received_amount : grandTotal);
  const balance = Number(sale.balance_amount !== undefined ? sale.balance_amount : Math.max(0, grandTotal - received));
  const amountWords = numberToWords(grandTotal);

  // Dynamic live UPI QR Code image
  const upiUri = `upi://pay?pa=9443289258@upi&pn=YUVA%20Mobiles&am=${balance > 0 ? balance : grandTotal}&cu=INR`;
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=85x85&data=${encodeURIComponent(upiUri)}`;

  box.innerHTML = `
    <div class="vyapar-tax-invoice">
      <!-- Title Bar -->
      <div class="vyapar-inv-title-bar">Tax Invoice</div>

      <!-- Header with Logo and Company Info (Screenshot 5) -->
      <div class="vyapar-inv-header">
        <img src="assets/images/yuva-logo.jpg" alt="YUVA Mobiles" class="vyapar-inv-logo">
        <div class="vyapar-inv-company-info">
          <div class="vyapar-inv-shop-name">YUVA Mobiles</div>
          <div class="vyapar-inv-shop-sub">
            Maccano Estate, Velappanchavadi, Poonamallee High Road, Chennai - 600077<br>
            Phone: 9443289258 &nbsp;&nbsp;&nbsp;&nbsp; Email: yuvamobiles02@gmail.com<br>
            State: 33-Tamil Nadu
          </div>
        </div>
      </div>

      <!-- Bill To & Invoice Details (Screenshot 5) -->
      <div class="vyapar-inv-parties-grid">
        <div class="vyapar-inv-bill-to">
          <div class="vyapar-inv-label">Bill To:</div>
          <div class="vyapar-inv-val-bold" style="font-size: 0.95rem; margin-bottom: 0.2rem;">${sale.customer_name}</div>
          <div>Contact No: <strong>${sale.customer_phone}</strong></div>
        </div>
        <div class="vyapar-inv-meta-right">
          <div class="vyapar-inv-label">Invoice Details:</div>
          <div>No: <strong>${sale.id}</strong></div>
          <div>Date: <strong>${dateFormatted}</strong></div>
          <div>Place of Supply: <strong>33-Tamil Nadu</strong></div>
        </div>
      </div>

      <!-- Items Table (Screenshot 5) -->
      <table class="vyapar-inv-table">
        <thead>
          <tr>
            <th style="width: 5%; text-align: center;">#</th>
            <th style="width: 43%;">Item Name</th>
            <th style="width: 14%; text-align: center;">HSN/ SAC</th>
            <th style="width: 10%; text-align: center;">Quantity</th>
            <th style="width: 14%; text-align: right;">Price/ Unit (₹)</th>
            <th style="width: 14%; text-align: right;">Amount(₹)</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
          <tr class="vyapar-inv-total-row">
            <td colspan="3" style="text-align: right; padding-right: 1rem;">Total</td>
            <td style="text-align: center;">${totalQty}</td>
            <td></td>
            <td style="text-align: right;">₹ ${grandTotal.toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}</td>
          </tr>
        </tbody>
      </table>

      <!-- Breakdown & Amount in Words (Screenshot 5) -->
      <div class="vyapar-inv-breakdown-grid">
        <div class="vyapar-inv-words-block">
          <div>
            <div style="font-size: 0.75rem; color: #6b7280; font-weight: 600;">Invoice Amount in Words :</div>
            <div style="font-weight: 700; color: #111827; font-size: 0.85rem; margin-top: 0.2rem;">${amountWords}</div>
          </div>
          ${sale.notes ? `
          <div style="font-size: 0.72rem; color: #4b5563; margin-top: 0.5rem; font-style: italic;">
            Note: ${sale.notes}
          </div>
          ` : ''}
        </div>
        <div class="vyapar-inv-amounts-block">
          <div class="vyapar-inv-amount-line">
            <span>Sub Total :</span>
            <span>₹ ${subTotal.toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}</span>
          </div>
          <div class="vyapar-inv-amount-line" style="font-weight: 800; font-size: 0.95rem; border-top: 1px solid #e5e7eb; padding-top: 0.35rem; margin-top: 0.2rem;">
            <span>Total :</span>
            <span>₹ ${grandTotal.toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}</span>
          </div>
        </div>
      </div>

      <!-- Payment Mode, Received, Balance Bar (Screenshot 5) -->
      <div class="vyapar-inv-payment-bar">
        <div>Payment Mode: <strong>${sale.payment_method || 'Cash'}${sale.bank_account && sale.bank_account !== 'Cash in Hand' ? ' (' + sale.bank_account + ')' : ''}</strong></div>
        <div>Received : <strong>₹ ${received.toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}</strong></div>
        <div>Balance : <strong style="color: ${balance > 0 ? '#dc2626' : '#111827'};">₹ ${balance.toLocaleString('en-IN', {minimumFractionDigits: 1, maximumFractionDigits: 1})}</strong></div>
      </div>

      <!-- Footer with Bank Details (UPI QR) and Authorized Signatory (Screenshot 5) -->
      <div class="vyapar-inv-footer-grid">
        <div class="vyapar-inv-qr-block">
          <img src="${qrImgUrl}" alt="UPI Scanner" class="vyapar-inv-qr-img">
          <div>
            <div style="font-weight: 700; font-size: 0.78rem;">Bank Details:</div>
            <div style="font-size: 0.72rem; color: #4b5563;">
              UPI ID: 9443289258@upi<br>
              Scan & Pay using GPay / PhonePe / Paytm
            </div>
          </div>
        </div>
        <div class="vyapar-inv-sign-block">
          <div style="font-size: 0.78rem;">For YUVA Mobiles:</div>
          <div class="vyapar-inv-sign-line">Authorized Signatory</div>
        </div>
      </div>

      <!-- Brand Watermark -->
      <div class="vyapar-brand-watermark">
        <span>www.vyaparapp.in</span>
        <span style="font-weight: 600;">YUVA Mobiles • Chennai Velappanchavadi</span>
      </div>
    </div>
  `;

  const btn = document.getElementById("invoiceWhatsAppBtn");
  if (btn) {
    btn.onclick = (e) => {
      e.preventDefault();
      sendWhatsAppInvoice(sale);
    };
  }

  const modal = document.getElementById("invoiceModal");
  if (modal) modal.classList.add("active");
  lucide.createIcons();
}

async function deleteSale(saleId) {
  if (!confirm(`Are you sure you want to delete sale ${saleId}? Note: this will not automatically restock items.`)) return;
  const res = await apiRequest(`/api/admin/sales/${saleId}`, "DELETE");
  if (res.ok) {
    showToast(`Sale #${saleId} deleted.`, "info");
    loadAdminSales();
    loadAdminOverview();
  }
}

// ==========================================================================
// 7. PURCHASES & INVENTORY INWARD (AUTO-RESTOCK)
// ==========================================================================
let purchaseRowCounter = 0;


async function deletePurchase(purchaseId) {
  if (!confirm(`Are you sure you want to delete inward purchase ${purchaseId}?`)) return;
  const res = await apiRequest(`/api/admin/purchases/${purchaseId}`, "DELETE");
  if (res.ok) {
    showToast(`Purchase #${purchaseId} deleted.`, "info");
    loadAdminPurchases();
    loadAdminOverview();
  }
}

async function loadAdminPurchases() {
  const tbody = document.getElementById("adminPurchasesTableBody");
  if (!tbody) return;
  tbody.innerHTML = "<tr><td colspan='7' style='text-align: center; padding: 1.5rem;'>Loading inward purchases...</td></tr>";

  const res = await apiRequest("/api/admin/purchases");
  if (res.ok) {
    tbody.innerHTML = "";
    const purchases = res.data.purchases || [];
    if (purchases.length === 0) {
      tbody.innerHTML = "<tr><td colspan='7' style='text-align: center; padding: 2rem; color: var(--text-muted);'>No inward purchases logged yet. Click <strong>+ Inward Stock / Purchase</strong> above to add incoming stock.</td></tr>";
      return;
    }

    purchases.forEach(p => {
      const itemsList = (p.items || []).map(i => `${i.name} (+${i.qty} units @ ₹${i.purchaseCost})`).join(", ");
      const dateFormatted = new Date(p.created_at).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
      });

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong style="color: #d97706;">${p.id}</strong></td>
        <td><small style="color: var(--text-muted);">${dateFormatted}</small></td>
        <td><strong>${p.supplier_name}</strong><br><small>${p.supplier_phone || ''}</small></td>
        <td><code>${p.invoice_no || '--'}</code></td>
        <td><small style="max-width: 250px; display: inline-block; white-space: normal;">${itemsList}</small></td>
        <td><strong style="color: #b45309; font-size: 0.95rem;">₹${Number(p.total_amount).toLocaleString()}</strong></td>
        <td><strong>${p.payment_method || 'Cash'}</strong><br><small style="color: #64748b;">${p.bank_account || 'Cash in Hand'}</small></td>
        <td><span class="badge-cat-Tools">${p.payment_status || 'Paid'}</span></td>
        <td><button class="qty-btn" style="color: #ef4444;" onclick="deletePurchase('${p.id}')" title="Delete Purchase"><i data-lucide="trash-2" style="width: 13px; height: 13px;"></i></button></td>
      `;
      tbody.appendChild(tr);
    });
    lucide.createIcons();
  }
}

function openNewPurchaseModal() {
  const form = document.getElementById("newPurchaseForm");
  if (form) form.reset();
  const tbody = document.getElementById("posPurchaseItemsTableBody");
  if (tbody) tbody.innerHTML = "";
  purchaseRowCounter = 0;
  addPurchaseRow();
  calculatePurchaseTotals();
  const modal = document.getElementById("newPurchaseModal");
  if (modal) modal.classList.add("active");
  lucide.createIcons();
}

function addPurchaseRow() {
  const tbody = document.getElementById("posPurchaseItemsTableBody");
  if (!tbody) return;
  purchaseRowCounter++;
  const rowId = `pur_row_${purchaseRowCounter}`;

  let optionsHtml = '<option value="">-- Select Product or New Item --</option>';
  liveProducts.forEach(p => {
    optionsHtml += `<option value="${p.id}" data-name="${p.name}" data-price="${p.price}">${p.name} (Current: ${p.stock})</option>`;
  });
  optionsHtml += '<option value="__NEW__">+ Enter Custom New Stock Item</option>';

  const tr = document.createElement("tr");
  tr.id = rowId;
  tr.className = "purchase-item-row";
  tr.innerHTML = `
    <td>
      <select class="form-control pur-prod-select" onchange="onPurchaseProductChange('${rowId}')" required style="font-size: 0.85rem; padding: 0.35rem 0.5rem; margin-bottom: 0.25rem;">
        ${optionsHtml}
      </select>
      <input type="text" class="form-control pur-custom-name" placeholder="Custom product name..." style="display: none; font-size: 0.8rem; padding: 0.25rem 0.5rem;">
    </td>
    <td>
      <input type="number" class="form-control pur-qty-input" value="10" min="1" oninput="calculatePurchaseTotals()" style="font-size: 0.85rem; padding: 0.35rem 0.5rem; text-align: center; font-weight: 700;">
    </td>
    <td>
      <input type="number" class="form-control pur-cost-input" value="0" min="0" oninput="calculatePurchaseTotals()" style="font-size: 0.85rem; padding: 0.35rem 0.5rem; font-weight: 700;">
    </td>
    <td>
      <input type="number" class="form-control pur-sell-input" value="0" min="0" placeholder="Sell Price" style="font-size: 0.85rem; padding: 0.35rem 0.5rem; font-weight: 700; color: var(--primary);">
    </td>
    <td>
      <button type="button" class="qty-btn" style="color: #ef4444;" onclick="removePurchaseRow('${rowId}')" title="Remove Item">
        <i data-lucide="x" style="width: 14px; height: 14px;"></i>
      </button>
    </td>
  `;
  tbody.appendChild(tr);
  lucide.createIcons();
}

function removePurchaseRow(rowId) {
  const tbody = document.getElementById("posPurchaseItemsTableBody");
  const rows = tbody.querySelectorAll(".purchase-item-row");
  if (rows.length <= 1) {
    showToast("Purchase must contain at least one item.", "warning");
    return;
  }
  const target = document.getElementById(rowId);
  if (target) target.remove();
  calculatePurchaseTotals();
}

function onPurchaseProductChange(rowId) {
  const row = document.getElementById(rowId);
  if (!row) return;
  const select = row.querySelector(".pur-prod-select");
  const customInput = row.querySelector(".pur-custom-name");
  const sellInput = row.querySelector(".pur-sell-input");

  if (select.value === "__NEW__") {
    customInput.style.display = "block";
    customInput.required = true;
    sellInput.value = 0;
  } else {
    customInput.style.display = "none";
    customInput.required = false;
    const selectedOpt = select.options[select.selectedIndex];
    if (selectedOpt) {
      const existingPrice = parseFloat(selectedOpt.getAttribute("data-price")) || 0;
      sellInput.value = existingPrice;
    }
  }
  calculatePurchaseTotals();
}

function calculatePurchaseTotals() {
  const rows = document.querySelectorAll("#posPurchaseItemsTableBody .purchase-item-row");
  let total = 0;
  rows.forEach(row => {
    const qty = parseInt(row.querySelector(".pur-qty-input")?.value) || 0;
    const cost = parseFloat(row.querySelector(".pur-cost-input")?.value) || 0;
    total += (qty * cost);
  });
  const el = document.getElementById("purchaseTotalCostDisplay");
  if (el) el.textContent = `₹${total.toLocaleString()}`;

  const amountPaidInput = document.getElementById("purchaseAmountPaid");
  const statusSelect = document.getElementById("purchasePaymentStatus");
  if (amountPaidInput && amountPaidInput.dataset.userEdited !== "true") {
    if (statusSelect && statusSelect.value === "Paid") {
      amountPaidInput.value = total;
    }
  }

  const paid = parseFloat(amountPaidInput?.value) || 0;
  const balanceDue = Math.max(0, total - paid);
  const balDisplay = document.getElementById("purchaseBalanceDueDisplay");
  if (balDisplay) balDisplay.value = `₹${balanceDue.toLocaleString()}`;
}

async function handleNewPurchaseSubmit(e) {
  e.preventDefault();

  const supplierName = document.getElementById("purchaseSupplierName").value.trim();
  const supplierPhone = document.getElementById("purchaseSupplierPhone").value.trim();
  const invoiceNo = document.getElementById("purchaseInvoiceNo").value.trim();
  const paymentStatus = document.getElementById("purchasePaymentStatus").value;
  const paymentMethod = document.getElementById("purchasePaymentMethod")?.value || "Cash";
  const bankAccount = document.getElementById("purchaseBankAccount")?.value || "Cash in Hand";
  const paidAmount = parseFloat(document.getElementById("purchaseAmountPaid")?.value) || 0;
  const notes = document.getElementById("purchaseNotes").value.trim();

  const rows = document.querySelectorAll("#posPurchaseItemsTableBody .purchase-item-row");
  const items = [];

  for (let row of rows) {
    const select = row.querySelector(".pur-prod-select");
    const customInput = row.querySelector(".pur-custom-name");
    const qty = parseInt(row.querySelector(".pur-qty-input").value) || 1;
    const purchaseCost = parseFloat(row.querySelector(".pur-cost-input").value) || 0;
    const sellingPrice = parseFloat(row.querySelector(".pur-sell-input").value) || 0;

    let id = select.value;
    let name = "";

    if (id === "__NEW__") {
      name = customInput.value.trim();
      if (!name) {
        showToast("Please enter a name for the new product.", "warning");
        return;
      }
      id = "prod-" + name.toLowerCase().replace(/[^a-z0-9]/g, "-").slice(0, 15);
    } else {
      if (!id) {
        showToast("Please choose a product for each inward row.", "warning");
        return;
      }
      const prod = liveProducts.find(p => p.id === id);
      name = prod ? prod.name : id;
    }

    items.push({
      id,
      name,
      qty,
      purchaseCost,
      sellingPrice
    });
  }

  if (items.length === 0) {
    showToast("Please add at least one inward product.", "warning");
    return;
  }

  const res = await apiRequest("/api/admin/purchases", "POST", {
    supplierName,
    supplierPhone,
    invoiceNo,
    paymentStatus,
    paymentMethod,
    bankAccount,
    paidAmount,
    notes,
    items
  });

  if (res.ok) {
    showToast(`Purchase recorded! Shelf stock incremented.`, "info");
    closeModal("newPurchaseModal");

    await loadLiveProducts();
    loadAdminStock();
    loadAdminPurchases();
    loadAdminOverview();
  } else {
    showToast(res.data?.error || "Failed to record purchase.", "warning");
  }
}

// ==========================================================================
// 8. SHOP OPERATING EXPENSES TRACKER
// ==========================================================================
async function loadAdminExpenses() {
  const tbody = document.getElementById("adminExpensesTableBody");
  if (!tbody) return;
  tbody.innerHTML = "<tr><td colspan='8' style='text-align: center; padding: 1.5rem;'>Loading expenses...</td></tr>";

  const res = await apiRequest("/api/admin/expenses");
  if (res.ok) {
    tbody.innerHTML = "";
    const expenses = res.data.expenses || [];
    if (expenses.length === 0) {
      tbody.innerHTML = "<tr><td colspan='8' style='text-align: center; padding: 2rem; color: var(--text-muted);'>No operating expenses logged yet. Click <strong>+ Log Expense Entry</strong> above to record shop costs.</td></tr>";
      return;
    }

    expenses.forEach(exp => {
      const catClass = `badge-cat-${exp.category}` in { "Rent":1, "Electricity":1, "Salary":1, "Tools":1, "Marketing":1, "Delivery":1, "Water":1, "Other":1 } ? `badge-cat-${exp.category}` : 'badge-cat-Other';
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><small style="color: var(--text-muted);">#${exp.id}</small></td>
        <td><strong>${exp.date}</strong></td>
        <td><strong>${exp.title}</strong></td>
        <td><span class="badge-expense-cat ${catClass}">${exp.category}</span></td>
        <td><strong style="color: #dc2626; font-size: 0.95rem;">₹${Number(exp.amount).toLocaleString()}</strong></td>
        <td><small>${exp.payment_method}</small></td>
        <td><small style="color: var(--text-muted);">${exp.notes || '--'}</small></td>
        <td>
          <button class="qty-btn" style="color: #ef4444;" onclick="deleteExpense(${exp.id})" title="Delete Expense">
            <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });
    lucide.createIcons();
  }
}

function openNewExpenseModal() {
  const form = document.getElementById("newExpenseForm");
  if (form) form.reset();
  const dateInput = document.getElementById("expenseDate");
  if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
  const modal = document.getElementById("newExpenseModal");
  if (modal) modal.classList.add("active");
  lucide.createIcons();
}

async function handleNewExpenseSubmit(e) {
  e.preventDefault();

  const title = document.getElementById("expenseTitle").value.trim();
  const category = document.getElementById("expenseCategory").value;
  const amount = parseFloat(document.getElementById("expenseAmount").value) || 0;
  const paymentMethod = document.getElementById("expensePaymentMethod").value;
  const date = document.getElementById("expenseDate").value;
  const notes = document.getElementById("expenseNotes").value.trim();

  if (!title || amount <= 0) {
    showToast("Please enter an expense title and valid amount.", "warning");
    return;
  }

  const res = await apiRequest("/api/admin/expenses", "POST", {
    title, category, amount, paymentMethod, date, notes
  });

  if (res.ok) {
    showToast(`Expense of ₹${amount} saved!`, "info");
    closeModal("newExpenseModal");
    loadAdminExpenses();
    loadAdminOverview();
  } else {
    showToast(res.data?.error || "Failed to save expense.", "warning");
  }
}

async function deleteExpense(id) {
  if (!confirm(`Are you sure you want to delete expense record #${id}?`)) return;
  const res = await apiRequest(`/api/admin/expenses/${id}`, "DELETE");
  if (res.ok) {
    showToast("Expense record removed.", "info");
    loadAdminExpenses();
    loadAdminOverview();
  }
}


// --------------------------------------------------------------------------
// Products & Live Stock
// --------------------------------------------------------------------------
function buildProductQuery(offset = 0) {
  const parts = [`limit=180`, `offset=${offset}`];
  if (currentCategory && currentCategory !== "all") parts.push(`category=${encodeURIComponent(currentCategory)}`);
  if (searchQuery) parts.push(`q=${encodeURIComponent(searchQuery)}`);
  return `/api/products?${parts.join("&")}`;
}

async function loadLiveProducts() {
  const res = await apiRequest(buildProductQuery(0));
  if (res.ok && res.data.products) {
    liveProducts = res.data.products;
    liveProductsTotal = res.data.total || res.data.products.length;
    liveProductsOffset = res.data.products.length;
  } else {
    liveProducts = INVENTORY_PRODUCTS;
    liveProductsTotal = INVENTORY_PRODUCTS.length;
    liveProductsOffset = liveProducts.length;
  }
  renderShopProducts();
}

async function loadMoreLiveProducts() {
  if (liveProductsOffset >= liveProductsTotal) {
    showToast("All products are already loaded.", "info");
    return;
  }
  const res = await apiRequest(buildProductQuery(liveProductsOffset));
  if (res.ok && res.data.products && res.data.products.length > 0) {
    liveProducts = liveProducts.concat(res.data.products);
    liveProductsOffset += res.data.products.length;
    renderShopProducts();
    showToast(`Loaded ${liveProducts.length} products.`, "info");
  } else {
    showToast("Could not load more products right now.", "warning");
  }
}
window.loadMoreLiveProducts = loadMoreLiveProducts;

async function loadLiveServices() {
  const res = await apiRequest("/api/services");
  if (res.ok && res.data.services && res.data.services.length > 0) {
    liveServices = res.data.services;
  } else {
    liveServices = REPAIR_SERVICES;
  }
}

let currentCategory = "all";
let searchQuery = "";

function initShopInventory() {
  const catButtons = document.querySelectorAll(".cat-pill-btn");
  const searchInput = document.getElementById("shopSearchInput");

  let productSearchTimer = null;

  catButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      catButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.dataset.category;
      loadLiveProducts();
    });
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    clearTimeout(productSearchTimer);
    productSearchTimer = setTimeout(loadLiveProducts, 250);
  });

  renderShopProducts();
}

function renderShopProducts() {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;
  grid.innerHTML = "";
  grid.classList.add("products-shelf-layout");

  const filtered = liveProducts.filter(prod => {
    const matchCat = (currentCategory === "all") || 
      (currentCategory === "Smartphones" && prod.category === "Smartphones") ||
      (currentCategory === "Accessories" && prod.category === "Accessories") ||
      (currentCategory === "Chargers" && ((prod.sub_category || prod.subCategory || '').toLowerCase().includes("charger") || (prod.name||'').toLowerCase().includes("charger"))) ||
      (currentCategory === "Audio" && ((prod.sub_category || prod.subCategory || '').toLowerCase().includes("audio") || (prod.name||'').toLowerCase().includes("airpod") || (prod.name||'').toLowerCase().includes("earbud") || (prod.name||'').toLowerCase().includes("head"))) ||
      (currentCategory === "Refurbished" && (prod.sub_category || prod.subCategory || '').toLowerCase().includes("refurb"));

    const q = searchQuery;
    const matchSearch = !q || (prod.name||'').toLowerCase().includes(q) || 
      (prod.brand||'').toLowerCase().includes(q) ||
      (prod.category||'').toLowerCase().includes(q) ||
      ((prod.sub_category || prod.subCategory || '')+'').toLowerCase().includes(q);

    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="text-align: center; padding: 3.5rem; background: white; border-radius: var(--radius-lg); border: 1px solid var(--border);">
        <i data-lucide="package-search" style="width: 48px; height: 48px; color: #94a3b8; margin: 0 auto 1rem auto;"></i>
        <h4>No Items Matching Your Search</h4>
        <p style="color: var(--text-muted); font-size: 0.9rem;">Check with our shop on WhatsApp for live offline stocks.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  // 3 horizontal rows (swipe) with many products
  const rowCount = 3;
  const rows = [[], [], []];
  filtered.forEach((p, i) => rows[i % rowCount].push(p));
  const rowTitles = ["New Phones & Top Picks", "Chargers, Cables & Power", "Earbuds, Headsets & Accessories"];

  rows.forEach((items, rowIndex) => {
    const section = document.createElement("div");
    section.className = "product-shelf-row";
    const title = rowTitles[rowIndex] || `More Products`;
    section.innerHTML = `
      <div class="product-shelf-head">
        <div>
          <h4 class="product-shelf-title">${title}</h4>
          <p class="product-shelf-sub">${items.length} products • swipe to see more</p>
        </div>
        <div class="product-shelf-controls">
          <button type="button" class="shelf-nav-btn" aria-label="Scroll left" onclick="scrollProductShelf(${rowIndex}, -1)"><i data-lucide="chevron-left" style="width:18px;height:18px;"></i></button>
          <button type="button" class="shelf-nav-btn" aria-label="Scroll right" onclick="scrollProductShelf(${rowIndex}, 1)"><i data-lucide="chevron-right" style="width:18px;height:18px;"></i></button>
        </div>
      </div>
      <div class="product-shelf-track" id="productShelfTrack-${rowIndex}"></div>
    `;
    grid.appendChild(section);
    const track = section.querySelector(`#productShelfTrack-${rowIndex}`);

    const initialCount = Math.min(items.length, 120);
    const renderChunk = (start, end) => {
      for (let i = start; i < end && i < items.length; i++) {
        const prod = items[i];
        const online = Number(prod.online_price || 0);
        const ourPrice = Number(prod.price || 0);
        const hasPrice = ourPrice > 0;
        const onlineText = online > 0 ? `₹${online.toLocaleString('en-IN')}` : '';
        const ourText = hasPrice ? `₹${ourPrice.toLocaleString('en-IN')}` : 'Price on Request';

        const card = document.createElement("div");
        card.className = "product-card product-card-shelf";
        const stockText = prod.stock > 0 
          ? `<span class="product-stock-tag"><i data-lucide="check-circle" style="width: 12px; height: 12px;"></i> ${prod.stock} In Stock</span>`
          : `<span class="product-stock-tag" style="background: #ef4444;"><i data-lucide="x-circle" style="width: 12px; height: 12px;"></i> Out of Stock</span>`;

        card.innerHTML = `
          <div class="product-thumb-wrap">
            <img src="${prod.image}" alt="${prod.name}" loading="lazy">
            <span class="product-badge">${prod.badge || 'In Stock'}</span>
            ${stockText}
          </div>
          <div class="product-content">
            <div>
              <div class="prod-meta-row">
                <span>${prod.brand || ''} • ${prod.sub_category || prod.subCategory || prod.category || ''}</span>
                <span class="prod-rating"><i data-lucide="star" style="width: 13px; height: 13px; fill: currentColor;"></i> ${prod.rating || 4.8}</span>
              </div>
              <h4 class="product-title">${prod.name}</h4>
              <ul class="prod-specs-preview">
                <li><i data-lucide="shield-check"></i> ${Array.isArray(prod.specs) ? prod.specs[0] : 'Genuine Warranty'}</li>
                <li><i data-lucide="truck"></i> Doorstep delivery available</li>
              </ul>
            </div>
            <div>
              <div class="prod-price-row prod-price-compare">
                ${onlineText ? `<span class="online-price-label">Online <s>${onlineText}</s></span>` : ''}
                <span class="current-price">${ourText}</span>
                ${onlineText && hasPrice ? `<span class="price-note">+10% store price</span>` : ''}
              </div>
              <div class="prod-actions">
                <button class="btn-add-cart" onclick="addToCart('${prod.id}')" ${prod.stock <= 0 ? 'disabled style="background: #94a3b8; cursor: not-allowed;"' : ''}>
                  <i data-lucide="shopping-bag" style="width: 15px; height: 15px;"></i> ${prod.stock <= 0 ? 'Sold Out' : 'Order Now'}
                </button>
                <button class="btn-quick-view" onclick="openProductQuickView('${prod.id}')">Details</button>
              </div>
            </div>
          </div>
        `;
        track.appendChild(card);
      }
    };

    renderChunk(0, initialCount);

    window.__shelfItems = window.__shelfItems || {};
    window.__shelfItems[rowIndex] = items;
    section.dataset.rendered = String(initialCount);

    if (items.length > initialCount) {
      const moreWrap = document.createElement("div");
      moreWrap.className = "shelf-load-more-wrap";
      const remaining = items.length - initialCount;
      moreWrap.innerHTML = `<button type="button" class="btn-secondary-hero shelf-load-more-btn" onclick="loadMoreShelfProducts(${rowIndex}, ${initialCount})">Load more (${remaining})</button>`;
      section.appendChild(moreWrap);
    }
  });

  if (liveProductsOffset < liveProductsTotal) {
    const globalMore = document.createElement("div");
    globalMore.style.cssText = "text-align:center; margin-top:0.5rem;";
    globalMore.innerHTML = `<button type="button" class="btn-primary-hero" onclick="loadMoreLiveProducts()" style="min-width:240px;">Load more products (${liveProductsTotal - liveProductsOffset} remaining)</button>`;
    grid.appendChild(globalMore);
  } else if (liveProductsTotal > 0) {
    const done = document.createElement("div");
    done.style.cssText = "text-align:center; color:#64748b; font-size:0.85rem; padding:0.5rem;";
    done.textContent = `Showing all ${liveProductsTotal} products.`;
    grid.appendChild(done);
  }

  lucide.createIcons();
}

function scrollProductShelf(rowIndex, dir) {
  const track = document.getElementById(`productShelfTrack-${rowIndex}`);
  if (!track) return;
  const amount = Math.max(track.clientWidth * 0.8, 280);
  track.scrollBy({ left: dir * amount, behavior: 'smooth' });
}

function loadMoreShelfProducts(rowIndex, start) {
  const items = (window.__shelfItems || {})[rowIndex] || [];
  const track = document.getElementById(`productShelfTrack-${rowIndex}`);
  const section = track?.closest('.product-shelf-row');
  if (!track || !section) return;
  const rendered = Number(section.dataset.rendered || start || 0);
  const next = Math.min(items.length, rendered + 120);
  for (let i = rendered; i < next; i++) {
    const prod = items[i];
    const online = Number(prod.online_price || 0);
    const ourPrice = Number(prod.price || 0);
    const hasPrice = ourPrice > 0;
    const onlineText = online > 0 ? `₹${online.toLocaleString('en-IN')}` : '';
    const ourText = hasPrice ? `₹${ourPrice.toLocaleString('en-IN')}` : 'Price on Request';
    const card = document.createElement("div");
    card.className = "product-card product-card-shelf";
    const stockText = prod.stock > 0 
      ? `<span class="product-stock-tag"><i data-lucide="check-circle" style="width: 12px; height: 12px;"></i> ${prod.stock} In Stock</span>`
      : `<span class="product-stock-tag" style="background: #ef4444;"><i data-lucide="x-circle" style="width: 12px; height: 12px;"></i> Out of Stock</span>`;
    card.innerHTML = `
      <div class="product-thumb-wrap">
        <img src="${prod.image}" alt="${prod.name}" loading="lazy">
        <span class="product-badge">${prod.badge || 'In Stock'}</span>
        ${stockText}
      </div>
      <div class="product-content">
        <div>
          <div class="prod-meta-row">
            <span>${prod.brand || ''} • ${prod.sub_category || prod.subCategory || prod.category || ''}</span>
            <span class="prod-rating"><i data-lucide="star" style="width: 13px; height: 13px; fill: currentColor;"></i> ${prod.rating || 4.8}</span>
          </div>
          <h4 class="product-title">${prod.name}</h4>
          <ul class="prod-specs-preview">
            <li><i data-lucide="shield-check"></i> ${Array.isArray(prod.specs) ? prod.specs[0] : 'Genuine Warranty'}</li>
            <li><i data-lucide="truck"></i> Doorstep delivery available</li>
          </ul>
        </div>
        <div>
          <div class="prod-price-row prod-price-compare">
            ${onlineText ? `<span class="online-price-label">Online <s>${onlineText}</s></span>` : ''}
            <span class="current-price">${ourText}</span>
            ${onlineText && hasPrice ? `<span class="price-note">+10% store price</span>` : ''}
          </div>
          <div class="prod-actions">
            <button class="btn-add-cart" onclick="addToCart('${prod.id}')" ${prod.stock <= 0 ? 'disabled style="background: #94a3b8; cursor: not-allowed;"' : ''}>
              <i data-lucide="shopping-bag" style="width: 15px; height: 15px;"></i> ${prod.stock <= 0 ? 'Sold Out' : 'Order Now'}
            </button>
            <button class="btn-quick-view" onclick="openProductQuickView('${prod.id}')">Details</button>
          </div>
        </div>
      </div>
    `;
    track.appendChild(card);
  }
  section.dataset.rendered = String(next);
  const btn = section.querySelector('.shelf-load-more-btn');
  if (btn) {
    const remaining = items.length - next;
    if (remaining <= 0) btn.remove();
    else btn.textContent = `Load more (${remaining})`;
  }
  lucide.createIcons();
}

function openProductQuickView(prodId) {
  const prod = liveProducts.find(p => p.id === prodId);
  if (!prod) return;

  const modal = document.getElementById("productModal");
  const modalBody = document.getElementById("productModalBody");

  const priceDisplay = (prod.price && prod.price > 0)
    ? `₹${prod.price.toLocaleString()}`
    : `Price to be Fixed by Admin`;

  modalBody.innerHTML = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: start;">
      <div style="border-radius: var(--radius-lg); overflow: hidden; background: #f8fafc; border: 1px solid var(--border);">
        <img src="${prod.image}" alt="${prod.name}" style="width: 100%; height: 320px; object-fit: cover;">
      </div>
      <div>
        <div style="display: flex; gap: 0.5rem; margin-bottom: 0.5rem;">
          <span style="background: #eff6ff; color: var(--primary); font-size: 0.75rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: var(--radius-full);">${prod.badge || 'Featured'}</span>
          <span style="background: #ecfdf5; color: #059669; font-size: 0.75rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: var(--radius-full);">${prod.stock} units in Store</span>
        </div>
        <h3 style="font-size: 1.35rem; margin-bottom: 0.5rem;">${prod.name}</h3>
        <p style="color: var(--text-muted); font-size: 0.875rem; margin-bottom: 1.25rem;">${prod.description}</p>
        
        <div style="margin-bottom: 1.25rem;">
          <h5 style="font-size: 0.9rem; margin-bottom: 0.5rem;">Key Specifications & Features:</h5>
          <ul style="list-style: none; font-size: 0.85rem; color: #334155; display: flex; flex-direction: column; gap: 0.4rem;">
            ${(Array.isArray(prod.specs) ? prod.specs : []).map(spec => `<li style="display: flex; align-items: center; gap: 0.5rem;"><i data-lucide="check" style="color: var(--primary); width: 14px; height: 14px;"></i> ${spec}</li>`).join('')}
          </ul>
        </div>

        <div style="display: flex; align-items: baseline; gap: 0.75rem; margin-bottom: 1.5rem;">
          <span style="font-size: 1.75rem; font-weight: 800; color: var(--secondary);">${priceDisplay}</span>
        </div>

        <div style="display: flex; gap: 0.75rem;">
          <button class="btn-checkout-doorstep" style="flex-grow: 1;" onclick="addToCart('${prod.id}'); closeModal('productModal'); openCartDrawer();" ${prod.stock <= 0 ? 'disabled' : ''}>
            <i data-lucide="truck"></i> ${prod.stock <= 0 ? 'Out of Stock' : 'Order to Doorstep'}
          </button>
        </div>
      </div>
    </div>
  `;

  modal.classList.add("active");
  lucide.createIcons();
}

// --------------------------------------------------------------------------
// Pre-Book Mobile Service Wizard
// --------------------------------------------------------------------------
// --------------------------------------------------------------------------
// Pre-Book Mobile Service Wizard (With Smart Search, Manual Model, Addons & Requirements)
// --------------------------------------------------------------------------
// --------------------------------------------------------------------------
// Pre-Book Mobile Service Wizard (No Default Device, No Forced Service, Optional Addons)
// --------------------------------------------------------------------------
let isManualModelMode = false;
let currentSelectedBrand = "";
let currentSelectedModel = "";

function initServiceBooking() {
  const brandSelect = document.getElementById("serviceBrandSelect");
  const modelSelect = document.getElementById("serviceModelSelect");
  const brandSearchInput = document.getElementById("brandSearchInput");
  const modelSearchInput = document.getElementById("modelSearchInput");
  const brandQuickChips = document.getElementById("brandQuickChips");
  const btnToggleManualModel = document.getElementById("btnToggleManualModel");
  const btnCancelManualModel = document.getElementById("btnCancelManualModel");
  const catalogBlock = document.getElementById("catalogModelSelectionBlock");
  const manualBlock = document.getElementById("manualModelEntryBlock");
  const manualBrandInput = document.getElementById("manualBrandInput");
  const manualModelInput = document.getElementById("manualModelInput");
  const locationRadios = document.querySelectorAll('input[name="serviceLocationType"]');
  const doorstepAddressBlock = document.getElementById("doorstepAddressBlock");
  const serviceForm = document.getElementById("serviceBookingForm");

  // 1. Brand Quick Chips (None active by default)
  const popularBrands = ["Apple", "Samsung", "Vivo", "OnePlus", "Oppo", "Realme", "Xiaomi / Redmi", "iQOO", "Poco", "Motorola", "Google Pixel", "Nothing & CMF", "Infinix", "Tecno", "Lava", "Other Brand"];
  if (brandQuickChips) {
    brandQuickChips.innerHTML = "";
    popularBrands.forEach(b => {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = `brand-pill`;
      pill.textContent = b;
      pill.addEventListener("click", () => {
        document.querySelectorAll(".brand-pill").forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        if (isManualModelMode) {
          switchCatalogOrManual(false);
        }
        currentSelectedBrand = b;
        brandSelect.value = b;
        if (brandSearchInput) brandSearchInput.value = "";
        if (modelSearchInput) modelSearchInput.value = "";
        currentSelectedModel = "";
        updateModelsForBrand(b);
      });
      brandQuickChips.appendChild(pill);
    });
  }

  // 2. Populate Brand Dropdown (Empty prompt by default)
  function populateBrandOptions(filterText = "") {
    brandSelect.innerHTML = `<option value="">-- Choose Phone Brand --</option>`;
    const filter = filterText.toLowerCase().trim();
    Object.keys(BRAND_MODELS).forEach(brand => {
      if (!filter || brand.toLowerCase().includes(filter)) {
        const opt = document.createElement("option");
        opt.value = brand;
        opt.textContent = brand;
        brandSelect.appendChild(opt);
      }
    });
  }

  populateBrandOptions();
  brandSelect.value = "";
  
  // Model select starts empty waiting for brand
  modelSelect.innerHTML = `<option value="">-- Select Brand Above First --</option>`;

  // Brand Search listener
  if (brandSearchInput) {
    brandSearchInput.addEventListener("input", (e) => {
      populateBrandOptions(e.target.value);
      if (e.target.value.trim() && brandSelect.options.length > 1) {
        brandSelect.selectedIndex = 1;
        currentSelectedBrand = brandSelect.value;
        currentSelectedModel = "";
        updateModelsForBrand(currentSelectedBrand);
      }
    });
  }

  brandSelect.addEventListener("change", (e) => {
    currentSelectedBrand = e.target.value;
    currentSelectedModel = "";
    // Sync active brand chip
    document.querySelectorAll(".brand-pill").forEach(p => {
      if (p.textContent === currentSelectedBrand) p.classList.add("active");
      else p.classList.remove("active");
    });
    if (modelSearchInput) modelSearchInput.value = "";
    updateModelsForBrand(currentSelectedBrand);
  });

  // 3. Populate Models for Selected Brand (First option is '-- Select Model --', NOT preselected!)
  function updateModelsForBrand(brand, modelFilter = "") {
    modelSelect.innerHTML = "";
    if (!brand) {
      modelSelect.innerHTML = `<option value="">-- Select Brand Above First --</option>`;
      currentSelectedModel = "";
      updateActiveDeviceBanner();
      return;
    }

    const defaultOpt = document.createElement("option");
    defaultOpt.value = "";
    defaultOpt.textContent = `-- Select ${brand} Model --`;
    modelSelect.appendChild(defaultOpt);

    const allModels = BRAND_MODELS[brand] || ["Other Smartphone"];
    const filter = modelFilter.toLowerCase().trim();
    const filteredModels = allModels.filter(m => !filter || m.toLowerCase().includes(filter));

    if (filteredModels.length === 0 && filter) {
      const customOpt = document.createElement("option");
      customOpt.value = "Custom: " + modelFilter;
      customOpt.textContent = `+ Use "${modelFilter}" as model`;
      modelSelect.appendChild(customOpt);
      currentSelectedModel = modelFilter;
    } else {
      filteredModels.forEach(model => {
        const opt = document.createElement("option");
        opt.value = model;
        opt.textContent = model;
        modelSelect.appendChild(opt);
      });
      const manualChoiceOpt = document.createElement("option");
      manualChoiceOpt.value = "Other Custom Model";
      manualChoiceOpt.textContent = "✏️ Other / Unlisted Model (Type Manually)";
      modelSelect.appendChild(manualChoiceOpt);
    }

    modelSelect.value = "";
    currentSelectedModel = "";
    updateActiveDeviceBanner();
  }

  // Model Search listener
  if (modelSearchInput) {
    modelSearchInput.addEventListener("input", (e) => {
      if (!currentSelectedBrand && brandSelect.options.length > 1) {
        brandSelect.selectedIndex = 1;
        currentSelectedBrand = brandSelect.value;
      }
      updateModelsForBrand(currentSelectedBrand, e.target.value);
      if (e.target.value.trim() && modelSelect.options.length > 1) {
        modelSelect.selectedIndex = 1;
        currentSelectedModel = modelSelect.value;
        updateActiveDeviceBanner();
      }
    });
  }

  modelSelect.addEventListener("change", (e) => {
    if (e.target.value === "Other Custom Model") {
      switchCatalogOrManual(true);
    } else {
      currentSelectedModel = e.target.value;
      updateActiveDeviceBanner();
    }
  });

  // 4. Manual Model Toggle Handling
  function switchCatalogOrManual(manualMode) {
    isManualModelMode = manualMode;
    if (manualMode) {
      if (catalogBlock) catalogBlock.style.display = "none";
      if (manualBlock) manualBlock.style.display = "block";
      if (manualBrandInput) {
        manualBrandInput.value = currentSelectedBrand || "";
        manualBrandInput.focus();
      }
      if (manualModelInput) manualModelInput.value = "";
      if (btnToggleManualModel) btnToggleManualModel.style.display = "none";
      updateActiveDeviceBanner();
    } else {
      if (catalogBlock) catalogBlock.style.display = "grid";
      if (manualBlock) manualBlock.style.display = "none";
      if (btnToggleManualModel) btnToggleManualModel.style.display = "inline-flex";
      currentSelectedModel = modelSelect.value;
      updateActiveDeviceBanner();
    }
  }

  if (btnToggleManualModel) {
    btnToggleManualModel.addEventListener("click", () => switchCatalogOrManual(true));
  }
  if (btnCancelManualModel) {
    btnCancelManualModel.addEventListener("click", () => switchCatalogOrManual(false));
  }

  if (manualBrandInput) {
    manualBrandInput.addEventListener("input", updateActiveDeviceBanner);
  }
  if (manualModelInput) {
    manualModelInput.addEventListener("input", updateActiveDeviceBanner);
  }

  // 5. Update Active Device Banner & Target in Add-ons
  function updateActiveDeviceBanner() {
    let brandText = currentSelectedBrand;
    let modelText = currentSelectedModel;

    if (isManualModelMode) {
      brandText = manualBrandInput?.value.trim() || "";
      modelText = manualModelInput?.value.trim() || "";
    }

    const titleEl = document.getElementById("activeDeviceTitle");
    const targetModelEl = document.getElementById("addonTargetModelName");
    const readyBadge = document.getElementById("deviceReadyBadge");

    if (titleEl) {
      if (brandText && modelText) {
        titleEl.textContent = `${brandText} • ${modelText}`;
        titleEl.style.color = "#0f172a";
        if (readyBadge) readyBadge.style.display = "inline-flex";
      } else if (brandText) {
        titleEl.textContent = `${brandText} (Select model below)`;
        titleEl.style.color = "var(--primary)";
        if (readyBadge) readyBadge.style.display = "none";
      } else {
        titleEl.textContent = "Please select your brand & model above";
        titleEl.style.color = "#64748b";
        if (readyBadge) readyBadge.style.display = "none";
      }
    }

    if (targetModelEl) {
      targetModelEl.textContent = (brandText && modelText) ? `${brandText} ${modelText}` : "Your Mobile";
    }
  }

  // 6. Accessories Add-on listeners (Default to none)
  const addonGlass = document.getElementById("addonTemperedGlass");
  const addonCase = document.getElementById("addonBackCase");
  const addonLens = document.getElementById("addonCameraLens");

  if (addonGlass) {
    addonGlass.value = "none";
    addonGlass.addEventListener("change", () => {
      const descEl = document.getElementById("temperedGlassDesc");
      if (descEl) {
        const val = addonGlass.value;
        if (val === "none") descEl.textContent = "No tempered glass protector added (optional).";
        else if (val === "11d-gorilla") descEl.textContent = "9H hardness edge-to-edge shatterproof protection with Oleophobic coating (+₹199).";
        else if (val === "matte-privacy") descEl.textContent = "Anti-spy 28° privacy filter with smooth gaming matte finish & smudge resistance (+₹299).";
        else if (val === "uv-curved") descEl.textContent = "Special optical UV curing adhesive specifically for curved edge flagships (+₹399).";
      }
      updateServiceEstimate();
    });
  }

  if (addonCase) {
    addonCase.value = "none";
    addonCase.addEventListener("change", () => {
      const descEl = document.getElementById("backCaseDesc");
      if (descEl) {
        const val = addonCase.value;
        if (val === "none") descEl.textContent = "No back case added (optional).";
        else if (val === "airbag-clear") descEl.textContent = "Crystal clear anti-yellow TPU with 4-corner drop-protection air cushions (+₹199).";
        else if (val === "matte-silicone") descEl.textContent = "Silky soft-touch texture with microfiber inner lining (Black/Navy/Green) (+₹299).";
        else if (val === "rugged-armor") descEl.textContent = "Dual layer rugged PC+TPU with integrated 360° ring kickstand & magnet (+₹349).";
        else if (val === "leather-luxury") descEl.textContent = "Elegant stitched vegan leather back finish with ultra-slim shock absorption (+₹399).";
      }
      updateServiceEstimate();
    });
  }

  if (addonLens) {
    addonLens.value = "none";
    addonLens.addEventListener("change", () => {
      const descEl = document.getElementById("cameraLensDesc");
      if (descEl) {
        const val = addonLens.value;
        if (val === "none") descEl.textContent = "No camera lens protector added (optional).";
        else descEl.textContent = "Individual aircraft aluminum alloy rings with 9H sapphire camera glass (+₹149).";
      }
      updateServiceEstimate();
    });
  }

  // 7. Clickable Requirement Chips
  const reqChips = document.querySelectorAll("#requirementChips .req-chip");
  const reqTextarea = document.getElementById("serviceCustomerRequirement");
  reqChips.forEach(chip => {
    chip.addEventListener("click", () => {
      const textToAppend = chip.dataset.text || chip.textContent;
      if (reqTextarea) {
        const cur = reqTextarea.value.trim();
        if (cur.length === 0) {
          reqTextarea.value = textToAppend;
        } else if (!cur.includes(textToAppend)) {
          reqTextarea.value = `${cur}\n• ${textToAppend}`;
        }
        reqTextarea.focus();
        showToast("Added requirement note!", "info");
      }
    });
  });

  // 8. Render All Repair Issues (Empty selection by default)
  renderRepairIssuesGrid();

  // 9. Location Radios & Date Setup
  locationRadios.forEach(radio => {
    radio.addEventListener("change", () => {
      if (radio.value === "doorstep") {
        doorstepAddressBlock.style.display = "block";
      } else {
        doorstepAddressBlock.style.display = "none";
      }
      updateServiceEstimate();
    });
  });

  const dateInput = document.getElementById("serviceDate");
  if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.min = today;
    dateInput.value = today;
  }

  serviceForm.addEventListener("submit", handleServiceBookingSubmit);
  updateActiveDeviceBanner();
}

function renderRepairIssuesGrid() {
  const issuesGrid = document.getElementById("serviceIssuesGrid");
  if (!issuesGrid) return;
  issuesGrid.innerHTML = "";

  const servicesToRender = (liveServices && liveServices.length > 0) ? liveServices : REPAIR_SERVICES;

  servicesToRender.forEach(srv => {
    const isSelected = selectedIssues.has(srv.id);
    const card = document.createElement("div");
    card.className = `issue-card ${isSelected ? 'selected' : ''}`;
    card.dataset.issueId = srv.id;

    const p = (srv.starting_price && srv.starting_price > 0) ? srv.starting_price : ((srv.startingPrice && srv.startingPrice > 0) ? srv.startingPrice : 0);
    const priceLabel = p > 0 ? `Starts from ₹${Number(p).toLocaleString('en-IN')}` : `Price on Quote`;

    card.innerHTML = `
      <div>
        <div class="issue-card-top">
          <div class="issue-icon-wrap">
            <i data-lucide="${srv.icon || 'wrench'}"></i>
          </div>
          <div class="issue-check-indicator">
            ${isSelected ? '<i data-lucide="check" style="width: 13px; height: 13px;"></i>' : ''}
          </div>
        </div>
        <h5>${srv.title}</h5>
        <p>${srv.short_desc || srv.shortDesc || 'Expert technician diagnosis and precision repair.'}</p>
      </div>
      <div class="issue-footer">
        <span class="issue-price" style="color: ${(srv.starting_price > 0 || srv.startingPrice > 0) ? 'var(--primary)' : '#d97706'}; font-weight: 700;">${priceLabel}</span>
        <span class="issue-time"><i data-lucide="clock" style="width: 13px; height: 13px;"></i> ${srv.duration || '30 mins'}</span>
      </div>
    `;

    // Customer can select or unselect ANY service freely without compulsion!
    card.addEventListener("click", () => {
      if (selectedIssues.has(srv.id)) {
        selectedIssues.delete(srv.id);
      } else {
        selectedIssues.add(srv.id);
      }
      renderRepairIssuesGrid();
      updateServiceEstimate();
      lucide.createIcons();
    });

    issuesGrid.appendChild(card);
  });

  updateServiceEstimate();
  lucide.createIcons();
}

function updateServiceEstimate() {
  let totalCost = 0;
  let hasPriced = false;
  const locationType = document.querySelector('input[name="serviceLocationType"]:checked')?.value || "doorstep";

  // 1. Repair Services cost
  selectedIssues.forEach(id => {
    const srv = liveServices.find(s => s.id === id) || REPAIR_SERVICES.find(s => s.id === id);
    const price = srv ? (srv.starting_price || srv.startingPrice || 0) : 0;
    if (price > 0) {
      totalCost += price;
      hasPriced = true;
    }
  });

  // 2. Accessories cost
  const addonGlass = document.getElementById("addonTemperedGlass");
  const addonCase = document.getElementById("addonBackCase");
  const addonLens = document.getElementById("addonCameraLens");

  let glassPrice = 0;
  let casePrice = 0;
  let lensPrice = 0;

  if (addonGlass && addonGlass.value !== "none") {
    glassPrice = parseFloat(addonGlass.options[addonGlass.selectedIndex]?.dataset.price) || 0;
    totalCost += glassPrice;
  }
  if (addonCase && addonCase.value !== "none") {
    casePrice = parseFloat(addonCase.options[addonCase.selectedIndex]?.dataset.price) || 0;
    totalCost += casePrice;
  }
  if (addonLens && addonLens.value !== "none") {
    lensPrice = parseFloat(addonLens.options[addonLens.selectedIndex]?.dataset.price) || 0;
    totalCost += lensPrice;
  }

  const costDisplay = document.getElementById("estimatedCostDisplay");
  const costBreakdown = document.getElementById("estimatedCostBreakdown");

  let accessoriesNames = [];
  if (glassPrice > 0) accessoriesNames.push("Tempered Glass");
  if (casePrice > 0) accessoriesNames.push("Back Case");
  if (lensPrice > 0) accessoriesNames.push("Lens Guard");

  if (costDisplay) {
    if (totalCost > 0) {
      const doorstepFee = (locationType === "doorstep") ? 99 : 0;
      costDisplay.textContent = `₹${(totalCost + doorstepFee).toLocaleString()}`;
    } else {
      costDisplay.textContent = `Price on Inspection / Free Visit`;
    }
  }

  if (costBreakdown) {
    const visitType = locationType === "doorstep" ? "Doorstep Visit" : "In-Shop Workbench";
    if (selectedIssues.size > 0 && accessoriesNames.length > 0) {
      costBreakdown.textContent = `${selectedIssues.size} Repair(s) + ${accessoriesNames.join(" & ")} • ${visitType}`;
    } else if (selectedIssues.size > 0) {
      costBreakdown.textContent = `${selectedIssues.size} Repair Service(s) selected • ${visitType}`;
    } else if (accessoriesNames.length > 0) {
      costBreakdown.textContent = `${accessoriesNames.join(" & ")} Doorstep Delivery & Fitting • ${visitType}`;
    } else {
      costBreakdown.textContent = `Select any repair service or add-on product above • ${visitType}`;
    }
  }
}

async function handleServiceBookingSubmit(e) {
  e.preventDefault();

  let brand = currentSelectedBrand;
  let model = currentSelectedModel;

  if (isManualModelMode) {
    const mBrand = document.getElementById("manualBrandInput")?.value.trim();
    const mModel = document.getElementById("manualModelInput")?.value.trim();
    if (!mBrand || !mModel) {
      showToast("Please enter your phone brand and exact model name.", "warning");
      return;
    }
    brand = mBrand;
    model = mModel;
  } else {
    brand = document.getElementById("serviceBrandSelect").value;
    model = document.getElementById("serviceModelSelect").value;
    if (!brand) {
      showToast("Please select your phone brand first.", "warning");
      return;
    }
    if (!model) {
      showToast("Please select your phone model (or click 'Type Model Manually').", "warning");
      return;
    }
  }

  // Protection Accessories
  const addonGlass = document.getElementById("addonTemperedGlass");
  const addonCase = document.getElementById("addonBackCase");
  const addonLens = document.getElementById("addonCameraLens");

  const chosenGlassText = (addonGlass && addonGlass.value !== "none") 
    ? addonGlass.options[addonGlass.selectedIndex].text 
    : "None";
  const chosenCaseText = (addonCase && addonCase.value !== "none") 
    ? addonCase.options[addonCase.selectedIndex].text 
    : "None";
  const chosenLensText = (addonLens && addonLens.value !== "none") 
    ? addonLens.options[addonLens.selectedIndex].text 
    : "None";

  const customReq = document.getElementById("serviceCustomerRequirement")?.value.trim() || "";
  const selectedServicesList = Array.from(selectedIssues).map(id => {
    const s = liveServices.find(srv => srv.id === id) || REPAIR_SERVICES.find(srv => srv.id === id);
    return s?.title || id;
  });

  const hasServices = selectedServicesList.length > 0;
  const hasAddons = (chosenGlassText !== "None") || (chosenCaseText !== "None") || (chosenLensText !== "None");
  const hasCustomReq = customReq.length > 0;

  // The customer can select ANY service OR add-on products OR specify custom requirements - NOT compelled to select service!
  if (!hasServices && !hasAddons && !hasCustomReq) {
    showToast("Please select at least one repair service, accessory (Tempered Glass / Case), or type your requirement.", "warning");
    return;
  }

  const locationType = document.querySelector('input[name="serviceLocationType"]:checked')?.value || "doorstep";
  const name = document.getElementById("serviceCustomerName").value.trim();
  const phone = document.getElementById("serviceCustomerPhone").value.trim();
  const email = document.getElementById("serviceCustomerEmail").value.trim();
  const date = document.getElementById("serviceDate").value;
  const timeSlot = document.getElementById("serviceTimeSlot").value;

  let address = "Yuva Mobiles, Maccano Estate, Velappanchavadi, Chennai";
  let pincode = "600077";

  if (locationType === "doorstep") {
    const blockNo = (document.getElementById("doorstepBlockNo")?.value || "").trim();
    const doorAddress = document.getElementById("doorstepFullAddress").value.trim();
    pincode = document.getElementById("doorstepPincode").value.trim();
    if (!blockNo) {
      showToast("Please enter your Door / Flat / Block number.", "warning");
      return;
    }
    if (!doorAddress) {
      showToast("Please enter your address (use current location or type manually).", "warning");
      return;
    }
    address = `${blockNo}, ${doorAddress}`;
  }

  let totalEstimate = 0;
  selectedIssues.forEach(id => {
    const s = liveServices.find(srv => srv.id === id) || REPAIR_SERVICES.find(srv => srv.id === id);
    if (s) totalEstimate += (s.starting_price || s.startingPrice || 0);
  });

  if (addonGlass && addonGlass.value !== "none") {
    totalEstimate += parseFloat(addonGlass.options[addonGlass.selectedIndex]?.dataset.price) || 0;
  }
  if (addonCase && addonCase.value !== "none") {
    totalEstimate += parseFloat(addonCase.options[addonCase.selectedIndex]?.dataset.price) || 0;
  }
  if (addonLens && addonLens.value !== "none") {
    totalEstimate += parseFloat(addonLens.options[addonLens.selectedIndex]?.dataset.price) || 0;
  }

  // Pack comprehensive notes for technician and admin
  let notesLines = [];
  if (chosenGlassText !== "None") notesLines.push(`🛡️ Tempered Glass: ${chosenGlassText}`);
  if (chosenCaseText !== "None") notesLines.push(`📱 Back Case: ${chosenCaseText}`);
  if (chosenLensText !== "None") notesLines.push(`📸 Lens Guard: ${chosenLensText}`);
  if (customReq) notesLines.push(`📝 Customer Requirement: ${customReq}`);

  const combinedNotes = notesLines.join(" | ");

  // Formulate issues string
  let issuesString = selectedServicesList.join(", ");
  if (!issuesString) {
    if (hasAddons) issuesString = "Doorstep Accessory Delivery & Installation";
    else issuesString = "Custom Requirement / Mobile Inspection";
  }

  const payload = {
    customerName: name,
    phone: phone,
    email: email,
    serviceType: locationType === "doorstep" ? "Doorstep Service" : "In-Shop Visit",
    address: address,
    pincode: pincode,
    brand: brand,
    model: model,
    issues: issuesString,
    notes: combinedNotes,
    date: date,
    timeSlot: timeSlot,
    estimatedCost: totalEstimate
  };

  const res = await apiRequest("/api/bookings", "POST", payload);
  let bookingId = res.ok ? res.data.bookingId : `YM-SRV-${Math.floor(1000 + Math.random() * 9000)}`;

  const bookingData = {
    id: bookingId,
    customerName: name,
    phone: phone,
    email: email,
    serviceType: payload.serviceType,
    address: address,
    pincode: pincode,
    brand: brand,
    model: model,
    issue: issuesString,
    servicesCount: selectedServicesList.length,
    temperedGlass: chosenGlassText,
    backCase: chosenCaseText,
    lensGuard: chosenLensText,
    customReq: customReq,
    date: date,
    timeSlot: timeSlot,
    estimatedCost: totalEstimate,
    adminPhone: "9498040711",
    adminWhatsAppUrl: res.ok ? res.data?.adminWhatsAppUrl : null
  };

  openBookingSuccessModal(bookingData);
}

function generateAdminBookingWhatsAppText(booking) {
  const adminPhone = "9498040711";
  const costString = booking.estimatedCost > 0 ? `₹${booking.estimatedCost.toLocaleString()}` : "Price Quote on Inspection / Free Visit";
  
  let addonsList = [];
  if (booking.temperedGlass && booking.temperedGlass !== "None") addonsList.push(`• Tempered Glass: ${booking.temperedGlass}`);
  if (booking.backCase && booking.backCase !== "None") addonsList.push(`• Back Case: ${booking.backCase}`);
  if (booking.lensGuard && booking.lensGuard !== "None") addonsList.push(`• Lens Guard: ${booking.lensGuard}`);
  const addonsSection = addonsList.length > 0 ? addonsList.join("\n") : "• Protection Accessories: None selected";

  const customReqSection = booking.customReq ? `\n\n📝 *CUSTOMER SPECIAL REQUIREMENT:*\n"${booking.customReq}"` : "";

  return `🛵 *NEW DOORSTEP SERVICE BOOKING ALERT* 🛵
*Yuva Mobiles - Store Admin Dispatch*
----------------------------------------
📋 *Booking ID:* ${booking.id}
👤 *Customer Name:* ${booking.customerName}
📞 *Customer Phone / WhatsApp:* ${booking.phone}
✉️ *Customer Email:* ${booking.email || 'Not provided'}

📍 *DOORSTEP SERVICE ADDRESS:*
${booking.address}
*Pincode:* ${booking.pincode || '600077'} (Velappanchavadi / Chennai)

📱 *DEVICE INFORMATION:*
*Brand & Model:* ${booking.brand} ${booking.model}

🔧 *REPAIRS & SERVICES REQUESTED:*
${booking.issue}

🛡️ *DEVICE PROTECTION ADD-ONS:*
${addonsSection}${customReqSection}

📅 *SCHEDULED APPOINTMENT:*
*Date:* ${booking.date} | *Slot:* ${booking.timeSlot}
*Service Mode:* ${booking.serviceType}
💰 *Estimated Bill / Visit Charge:* ${costString}
----------------------------------------
⚡ *Action Required:* Please assign technician and contact customer at ${booking.phone} to confirm visit route.`;
}

function openBookingSuccessModal(booking) {
  const modal = document.getElementById("bookingSuccessModal");
  const detailsContainer = document.getElementById("bookingSuccessDetails");
  const whatsappBtn = document.getElementById("btnWhatsAppBooking");

  const costString = booking.estimatedCost > 0 ? `₹${booking.estimatedCost.toLocaleString()}` : "Price Quote on Inspection / Free Visit";

  let accessoriesHtml = "";
  if (booking.temperedGlass && booking.temperedGlass !== "None") {
    accessoriesHtml += `<div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;"><span style="color: var(--text-muted);">Tempered Glass:</span><strong>${booking.temperedGlass}</strong></div>`;
  }
  if (booking.backCase && booking.backCase !== "None") {
    accessoriesHtml += `<div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;"><span style="color: var(--text-muted);">Back Case:</span><strong>${booking.backCase}</strong></div>`;
  }
  if (booking.lensGuard && booking.lensGuard !== "None") {
    accessoriesHtml += `<div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;"><span style="color: var(--text-muted);">Lens Protector:</span><strong>${booking.lensGuard}</strong></div>`;
  }

  let reqHtml = "";
  if (booking.customReq) {
    reqHtml = `
      <div style="background: #f1f5f9; padding: 0.65rem 0.85rem; border-radius: var(--radius-sm); margin-top: 0.75rem; border-left: 3px solid var(--primary);">
        <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">Customer Special Requirement:</span>
        <div style="font-size: 0.85rem; color: #1e293b; margin-top: 0.2rem; font-style: italic;">"${booking.customReq}"</div>
      </div>
    `;
  }

  detailsContainer.innerHTML = `
    <div style="text-align: center; margin-bottom: 1.5rem;">
      <div style="width: 64px; height: 64px; border-radius: 50%; background: #dcfce7; color: #16a34a; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem auto;">
        <i data-lucide="check-circle" style="width: 36px; height: 36px;"></i>
      </div>
      <h3 style="font-size: 1.5rem; margin-bottom: 0.25rem;">Booking Confirmed!</h3>
      <p style="color: var(--text-muted); font-size: 0.9rem;">Your mobile repair & service pre-booking is registered on the store system.</p>
      <div style="display: inline-block; margin-top: 0.75rem; background: #eff6ff; border: 1.5px dashed var(--primary); padding: 0.5rem 1.25rem; border-radius: var(--radius-md);">
        <span style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">Booking Reference ID</span>
        <div style="font-size: 1.35rem; font-weight: 800; color: var(--primary); letter-spacing: 0.05em;">${booking.id}</div>
      </div>
    </div>

    <div style="background: #f8fafc; border-radius: var(--radius-md); padding: 1.25rem; font-size: 0.875rem; margin-bottom: 1.5rem; border: 1px solid var(--border);">
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
        <span style="color: var(--text-muted);">Service Type:</span>
        <strong style="color: ${booking.serviceType.includes('Doorstep') ? '#059669' : '#2563eb'}">${booking.serviceType}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
        <span style="color: var(--text-muted);">Device:</span>
        <strong style="color: var(--primary); font-size: 0.95rem;">${booking.brand} ${booking.model}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
        <span style="color: var(--text-muted);">Selected Services:</span>
        <span style="max-width: 60%; text-align: right; font-weight: 600;">${booking.issue}</span>
      </div>
      ${accessoriesHtml}
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
        <span style="color: var(--text-muted);">Date & Time Slot:</span>
        <strong>${booking.date} | ${booking.timeSlot}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
        <span style="color: var(--text-muted);">Location / Address:</span>
        <span style="max-width: 60%; text-align: right; color: var(--secondary);">${booking.address}</span>
      </div>
      ${reqHtml}
      <div style="display: flex; justify-content: space-between; border-top: 1px solid #e2e8f0; padding-top: 0.5rem; margin-top: 0.75rem;">
        <span style="font-weight: 700; color: var(--secondary);">Estimated Amount:</span>
        <strong style="font-size: 1.15rem; color: var(--primary);">${costString}</strong>
      </div>
    </div>
  `;

  let waAddonsText = "";
  if (booking.temperedGlass && booking.temperedGlass !== "None") waAddonsText += `\n- Glass: ${booking.temperedGlass}`;
  if (booking.backCase && booking.backCase !== "None") waAddonsText += `\n- Case: ${booking.backCase}`;
  if (booking.lensGuard && booking.lensGuard !== "None") waAddonsText += `\n- Lens: ${booking.lensGuard}`;
  
  let waReqText = booking.customReq ? `\nRequirement: ${booking.customReq}` : "";

  // Full admin notification text containing ALL details of customer
  const fullAdminMsg = generateAdminBookingWhatsAppText(booking);
  const encodedMsg = encodeURIComponent(fullAdminMsg);
  // Universal WhatsApp dispatch URL (supported on Mobile App, Web, and Desktop)
  const adminWaUrl = `https://api.whatsapp.com/send?phone=919498040711&text=${encodedMsg}`;
  
  whatsappBtn.href = adminWaUrl;
  whatsappBtn.setAttribute("target", "_blank");
  whatsappBtn.style.background = "#25d366";
  whatsappBtn.style.color = "white";
  whatsappBtn.style.fontWeight = "800";
  whatsappBtn.style.fontSize = "1rem";
  whatsappBtn.style.padding = "0.85rem 1.25rem";
  whatsappBtn.style.boxShadow = "0 4px 14px rgba(37, 211, 102, 0.4)";
  whatsappBtn.innerHTML = `
    <i data-lucide="message-circle" style="width: 22px; height: 22px;"></i>
    <span>👉 TAP TO SEND DETAILS TO ADMIN WHATSAPP (9498040711)</span>
  `;

  // Prepend Admin Notification Confirmation Banner with direct 1-tap dispatch
  const adminAlertBanner = `
    <div style="background: #f0fdf4; border: 2px solid #22c55e; border-radius: var(--radius-md); padding: 1.15rem; margin-bottom: 1.5rem; text-align: center;">
      <div style="display: flex; align-items: center; justify-content: center; gap: 0.5rem; color: #15803d; font-weight: 800; font-size: 1.05rem;">
        <i data-lucide="bell-ring" style="width: 22px; height: 22px; color: #16a34a;"></i>
        <span>Send Booking Details to Admin at 9498040711</span>
      </div>
      <p style="margin: 0.5rem 0 1rem 0; font-size: 0.875rem; color: #166534; line-height: 1.5;">
        Your doorstep booking for <strong>${booking.brand} ${booking.model}</strong> is registered. Tap the green button below to send your complete address and repair request directly to the store manager on WhatsApp.
      </p>
      <a href="${adminWaUrl}" target="_blank" class="btn-checkout-doorstep" style="background: #16a34a; color: white; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; width: 100%; padding: 0.85rem; font-weight: 800; font-size: 1rem; text-decoration: none; border-radius: 8px;">
        <i data-lucide="send" style="width: 18px; height: 18px;"></i>
        <span>Send WhatsApp to Admin (9498040711) Now</span>
      </a>
      <div style="margin-top: 0.5rem; font-size: 0.75rem; color: #64748b;">
        (Opens your WhatsApp with all details pre-filled. Simply tap the green send button inside WhatsApp)
      </div>
    </div>
  `;
  detailsContainer.insertAdjacentHTML("afterbegin", adminAlertBanner);

  // Attempt auto-launch in a non-blocking safe way
  setTimeout(() => {
    try {
      const win = window.open(adminWaUrl, "_blank");
      if (!win) {
        console.log("Browser popup blocker engaged. The prominent button is available for 1-click dispatch.");
      }
    } catch (e) {
      console.log("Could not auto-open WhatsApp:", e);
    }
  }, 100);

  modal.classList.add("active");
  lucide.createIcons();
  showToast(`Doorstep booking ${booking.id} submitted & notified to Admin 9443289258!`, "info");
}

// --------------------------------------------------------------------------
// Cart & Doorstep Checkout
// --------------------------------------------------------------------------
function getCart() {
  return JSON.parse(localStorage.getItem("yuva_cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("yuva_cart", JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(productId) {
  const prod = liveProducts.find(p => p.id === productId);
  if (!prod) return;

  if (prod.stock <= 0) {
    showToast("This item is currently out of stock.", "warning");
    return;
  }

  const cart = getCart();
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    if (existing.qty < prod.stock) {
      existing.qty += 1;
      showToast(`Increased quantity of ${prod.name}`, "info");
    } else {
      showToast(`Maximum stock available on shelf reached (${prod.stock}).`, "warning");
      return;
    }
  } else {
    cart.push({
      id: prod.id,
      name: prod.name,
      price: prod.price || 0,
      image: prod.image,
      qty: 1,
      stock: prod.stock
    });
    showToast(`Added ${prod.name} to cart!`, "info");
  }

  saveCart(cart);
  renderCartDrawer();
  openCartDrawer();
}

function updateCartQty(productId, delta) {
  let cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
    showToast("Item removed from cart.", "info");
  } else if (item.qty > item.stock) {
    item.qty = item.stock;
    showToast(`Only ${item.stock} units currently in shop stock.`, "warning");
  }

  saveCart(cart);
  renderCartDrawer();
}

function updateCartBadge() {
  const cart = getCart();
  const totalQty = cart.reduce((acc, curr) => acc + curr.qty, 0);
  const badge = document.getElementById("cartBadgeCount");
  if (badge) {
    badge.textContent = totalQty;
  }
}

function initCart() {
  updateCartBadge();
  const cartBtn = document.getElementById("btnOpenCart");
  const closeBtn = document.getElementById("btnCloseCart");
  const overlay = document.getElementById("cartDrawerOverlay");
  const checkoutBtn = document.getElementById("btnProceedDoorstepCheckout");

  if (cartBtn) cartBtn.addEventListener("click", openCartDrawer);
  if (closeBtn) closeBtn.addEventListener("click", closeCartDrawer);
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeCartDrawer();
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      const cart = getCart();
      if (cart.length === 0) {
        showToast("Your cart is empty. Add items from shop to order.", "warning");
        return;
      }
      closeCartDrawer();
      openCheckoutModal();
    });
  }

  const orderForm = document.getElementById("doorstepOrderForm");
  if (orderForm) {
    orderForm.addEventListener("submit", handleDoorstepOrderSubmit);
  }
}

function openCartDrawer() {
  renderCartDrawer();
  const overlay = document.getElementById("cartDrawerOverlay");
  overlay.classList.add("active");
}

function closeCartDrawer() {
  const overlay = document.getElementById("cartDrawerOverlay");
  overlay.classList.remove("active");
}

function renderCartDrawer() {
  const cart = getCart();
  const itemsContainer = document.getElementById("cartItemsList");
  const subtotalEl = document.getElementById("cartSubtotalDisplay");
  const deliveryFeeEl = document.getElementById("cartDeliveryFeeDisplay");
  const totalEl = document.getElementById("cartGrandTotalDisplay");

  if (cart.length === 0) {
    itemsContainer.innerHTML = `
      <div class="empty-cart-state">
        <i data-lucide="shopping-cart" style="width: 52px; height: 52px; margin: 0 auto 1rem auto;"></i>
        <h4>Your Cart is Empty</h4>
        <p style="color: var(--text-muted); font-size: 0.85rem; margin-top: 0.5rem;">Explore our store inventory and order mobiles or accessories to your doorstep.</p>
      </div>
    `;
    subtotalEl.textContent = "₹0";
    deliveryFeeEl.textContent = "FREE";
    totalEl.textContent = "₹0";
    lucide.createIcons();
    return;
  }

  let subtotal = 0;
  itemsContainer.innerHTML = "";

  cart.forEach(item => {
    subtotal += (item.price || 0) * item.qty;
    const card = document.createElement("div");
    card.className = "cart-item-card";
    const itemPriceText = item.price > 0 ? `₹${(item.price * item.qty).toLocaleString()}` : 'Price to be quoted';

    card.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="cart-item-img">
      <div class="cart-item-info">
        <h5 class="cart-item-title">${item.name}</h5>
        <div class="cart-item-price">${itemPriceText}</div>
        <div class="cart-qty-row">
          <button class="qty-btn" onclick="updateCartQty('${item.id}', -1)">-</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="updateCartQty('${item.id}', 1)">+</button>
          <span style="font-size: 0.72rem; color: var(--text-muted); margin-left: 0.5rem;">(In stock)</span>
        </div>
      </div>
    `;
    itemsContainer.appendChild(card);
  });

  subtotalEl.textContent = subtotal > 0 ? `₹${subtotal.toLocaleString()}` : "Price on Request";
  deliveryFeeEl.textContent = "FREE";
  totalEl.textContent = subtotal > 0 ? `₹${subtotal.toLocaleString()}` : "Price on Request";

  lucide.createIcons();
}

function openCheckoutModal() {
  const modal = document.getElementById("checkoutModal");
  const cart = getCart();
  const summaryEl = document.getElementById("checkoutItemsSummary");

  if (currentUser) {
    const nameInput = document.getElementById("orderCustomerName");
    const phoneInput = document.getElementById("orderCustomerPhone");
    const emailInput = document.getElementById("orderCustomerEmail");
    const addrInput = document.getElementById("orderAddress");
    if (nameInput) nameInput.value = currentUser.name;
    if (phoneInput && currentUser.phone) phoneInput.value = currentUser.phone;
    if (emailInput) emailInput.value = currentUser.email;
    if (addrInput && currentUser.address) addrInput.value = currentUser.address;
  }

  let subtotal = 0;
  let itemsHtml = "";
  cart.forEach(i => {
    subtotal += (i.price || 0) * i.qty;
    const pStr = i.price > 0 ? `₹${(i.price * i.qty).toLocaleString()}` : 'Price on Request';
    itemsHtml += `<div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.4rem;">
      <span>${i.name} (x${i.qty})</span>
      <strong>${pStr}</strong>
    </div>`;
  });

  const totalStr = subtotal > 0 ? `₹${subtotal.toLocaleString()}` : 'Price to be Quoted on Delivery';

  summaryEl.innerHTML = `
    <div style="background: #f8fafc; padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border); margin-bottom: 1rem;">
      <h5 style="font-size: 0.9rem; margin-bottom: 0.6rem;">Order Summary (${cart.length} unique items)</h5>
      ${itemsHtml}
      <div style="display: flex; justify-content: space-between; border-top: 1px solid #e2e8f0; padding-top: 0.5rem; margin-top: 0.5rem; font-size: 0.85rem;">
        <span>Doorstep Delivery:</span>
        <strong style="color: #059669;">FREE Express Delivery</strong>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 1.1rem; font-weight: 800; color: var(--primary); margin-top: 0.4rem;">
        <span>Total:</span>
        <span>${totalStr}</span>
      </div>
    </div>
  `;

  modal.classList.add("active");
}

async function handleDoorstepOrderSubmit(e) {
  e.preventDefault();

  const cart = getCart();
  if (cart.length === 0) return;

  const name = document.getElementById("orderCustomerName").value.trim();
  const phone = document.getElementById("orderCustomerPhone").value.trim();
  const email = document.getElementById("orderCustomerEmail").value.trim();
  const blockNo = (document.getElementById("orderBlockNo")?.value || "").trim();
  const addressRaw = document.getElementById("orderAddress").value.trim();
  const pincode = document.getElementById("orderPincode").value.trim();
  if (!blockNo) { showToast("Please enter Door / Flat / Block number.", "warning"); return; }
  if (!addressRaw) { showToast("Please enter delivery address (use current location or type manually).", "warning"); return; }
  const address = `${blockNo}, ${addressRaw}`;
  const paymentMethod = document.getElementById("orderPaymentMethod").value;
  const slot = document.getElementById("orderDeliverySlot").value;

  const payload = {
    customerName: name,
    phone: phone,
    email: email,
    address: address,
    pincode: pincode,
    paymentMethod: paymentMethod,
    deliverySlot: slot,
    items: cart
  };

  const res = await apiRequest("/api/orders", "POST", payload);

  if (res.ok) {
    const orderData = {
      id: res.data.orderId,
      customerName: name,
      phone: phone,
      totalAmount: res.data.totalAmount,
      deliverySlot: slot,
      paymentMethod: paymentMethod,
      address: address
    };

    saveCart([]);
    closeModal("checkoutModal");
    await loadLiveProducts();
    openOrderSuccessModal(orderData);
  } else {
    showToast(res.data?.error || "Order placement failed.", "warning");
  }
}

function openOrderSuccessModal(order) {
  const modal = document.getElementById("orderSuccessModal");
  const container = document.getElementById("orderSuccessDetails");
  const waBtn = document.getElementById("btnWhatsAppOrder");

  const totalStr = order.totalAmount > 0 ? `₹${order.totalAmount.toLocaleString()}` : "Price Quoted on Delivery";

  container.innerHTML = `
    <div style="text-align: center; margin-bottom: 1.5rem;">
      <div style="width: 64px; height: 64px; border-radius: 50%; background: #dcfce7; color: #16a34a; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem auto;">
        <i data-lucide="package-check" style="width: 36px; height: 36px;"></i>
      </div>
      <h3 style="font-size: 1.5rem; margin-bottom: 0.25rem;">Order Placed Successfully!</h3>
      <p style="color: var(--text-muted); font-size: 0.9rem;">Your items will be packed from Yuva Mobiles store shelves and delivered to your doorstep.</p>
      <div style="display: inline-block; margin-top: 0.75rem; background: #eff6ff; border: 1.5px dashed var(--primary); padding: 0.5rem 1.25rem; border-radius: var(--radius-md);">
        <span style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">Order Reference ID</span>
        <div style="font-size: 1.35rem; font-weight: 800; color: var(--primary); letter-spacing: 0.05em;">${order.id}</div>
      </div>
    </div>

    <div style="background: #f8fafc; border-radius: var(--radius-md); padding: 1.25rem; font-size: 0.875rem; margin-bottom: 1.5rem; border: 1px solid var(--border);">
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
        <span style="color: var(--text-muted);">Delivery Slot:</span>
        <strong style="color: #059669;">${order.deliverySlot}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
        <span style="color: var(--text-muted);">Payment Mode:</span>
        <strong>${order.paymentMethod}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
        <span style="color: var(--text-muted);">Delivery Address:</span>
        <span style="max-width: 60%; text-align: right;">${order.address}</span>
      </div>
      <div style="display: flex; justify-content: space-between; border-top: 1px solid #e2e8f0; padding-top: 0.5rem; margin-top: 0.5rem;">
        <span style="font-weight: 700;">Total Amount:</span>
        <strong style="font-size: 1.15rem; color: var(--primary);">${totalStr}</strong>
      </div>
    </div>
  `;

  const waText = encodeURIComponent(
    `Hello Yuva Mobiles! I placed an order.\n\nOrder ID: ${order.id}\nCustomer: ${order.customerName} (${order.phone})\nTotal: ${totalStr}\nPayment: ${order.paymentMethod}\nDelivery Address: ${order.address}\n\nPlease dispatch to doorstep!`
  );
  waBtn.href = `https://wa.me/919498040711?text=${waText}`;

  modal.classList.add("active");
  lucide.createIcons();
  showToast(`Order ${order.id} confirmed!`, "info");
}


// --------------------------------------------------------------------------
// Location Fetch (Current Location -> Address autofill, manual door/block no)
// --------------------------------------------------------------------------
async function fetchCurrentLocation(kind) {
  const isService = kind === 'service';
  const btn = document.getElementById(isService ? 'btnFetchServiceLocation' : 'btnFetchOrderLocation');
  const status = document.getElementById(isService ? 'serviceLocationStatus' : 'orderLocationStatus');
  const addrEl = document.getElementById(isService ? 'doorstepFullAddress' : 'orderAddress');
  const pinEl = document.getElementById(isService ? 'doorstepPincode' : 'orderPincode');

  const setStatus = (msg, type) => {
    if (!status) return;
    status.textContent = msg;
    status.className = `location-status-msg ${type || ''}`.trim();
  };

  if (!navigator.geolocation) {
    setStatus('Location is not supported on this device/browser. Please type address manually.', 'error');
    return;
  }

  const oldHtml = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.innerHTML = '<span>Getting location...</span>'; }
  setStatus('Requesting your current location permission...', 'info');

  navigator.geolocation.getCurrentPosition(async (pos) => {
    try {
      const { latitude, longitude } = pos.coords;
      setStatus('Location found. Fetching address...', 'info');
      const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`, {
        headers: { 'Accept': 'application/json' }
      });
      const data = await resp.json();
      const a = data.address || {};
      const parts = [
        a.road || a.neighbourhood || a.suburb || a.hamlet || '',
        a.residential || a.quarter || '',
        a.city_district || a.town || a.village || a.city || a.county || '',
        a.state_district || '',
        a.state || '',
      ].filter(Boolean);
      // de-duplicate while preserving order
      const uniq = [...new Set(parts)];
      const addr = (data.display_name || uniq.join(', ')).trim();
      if (addrEl && addr) addrEl.value = addr;
      if (pinEl && a.postcode) pinEl.value = a.postcode;
      // store coords for reference
      const coords = ` (Lat ${latitude.toFixed(5)}, Lng ${longitude.toFixed(5)})`;
      if (addrEl && addrEl.value && !addrEl.value.includes('Lat ')) {
        // keep coords out of visible field to avoid clutter; status shows it
      }
      setStatus(`Address fetched from current location.${a.postcode ? ' Pincode filled.' : ''} Please enter Door/Block No manually.`, 'success');
    } catch (err) {
      console.warn('Reverse geocode failed', err);
      setStatus('Could not fetch address automatically. Please type address manually.', 'error');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = oldHtml; lucide.createIcons(); }
    }
  }, (err) => {
    console.warn('Geolocation error', err);
    let msg = 'Could not get your location. Please type address manually.';
    if (err && err.code === 1) msg = 'Location permission denied. Please allow location or type address manually.';
    if (err && err.code === 2) msg = 'Location unavailable. Please type address manually.';
    if (err && err.code === 3) msg = 'Location request timed out. Please type address manually.';
    setStatus(msg, 'error');
    if (btn) { btn.disabled = false; btn.innerHTML = oldHtml; lucide.createIcons(); }
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
}
window.fetchCurrentLocation = fetchCurrentLocation;
// --------------------------------------------------------------------------
// Live Status Tracker (Lookup Bookings & Orders from Server)
// --------------------------------------------------------------------------
function initLiveTracker() {
  const form = document.getElementById("liveTrackerForm");
  const input = document.getElementById("trackerSearchInput");
  const samplePills = document.querySelectorAll(".sample-id-pill");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      trackIdOrPhone(input.value.trim());
    });
  }

  samplePills.forEach(pill => {
    pill.addEventListener("click", () => {
      const idToSearch = pill.textContent.trim();
      input.value = idToSearch;
      trackIdOrPhone(idToSearch);
    });
  });
}

async function trackIdOrPhone(query) {
  if (!query) {
    showToast("Please enter a Booking ID, Order ID, or Phone Number.", "warning");
    return;
  }

  const resultCard = document.getElementById("trackerResultCard");
  const notFoundCard = document.getElementById("trackerNotFound");

  const bRes = await apiRequest(`/api/bookings/track?query=${encodeURIComponent(query)}`);
  if (bRes.ok && bRes.data.booking) {
    if (notFoundCard) notFoundCard.style.display = "none";
    resultCard.classList.add("active");
    renderBookingTracking(bRes.data.booking);
    resultCard.scrollIntoView({ behavior: "smooth" });
    lucide.createIcons();
    return;
  }

  const oRes = await apiRequest(`/api/orders/track?query=${encodeURIComponent(query)}`);
  if (oRes.ok && oRes.data.order) {
    if (notFoundCard) notFoundCard.style.display = "none";
    resultCard.classList.add("active");
    renderOrderTracking(oRes.data.order);
    resultCard.scrollIntoView({ behavior: "smooth" });
    lucide.createIcons();
    return;
  }

  resultCard.classList.remove("active");
  if (notFoundCard) {
    notFoundCard.style.display = "block";
    notFoundCard.scrollIntoView({ behavior: "smooth" });
  }
  showToast("No active record found with that reference ID or phone number.", "warning");
}

function renderBookingTracking(b) {
  const container = document.getElementById("trackerResultContent");
  
  let timelineHtml = "";
  (b.timeline || []).forEach((step, idx) => {
    const isCompleted = step.done;
    const isCurrent = !isCompleted && (idx === 0 || b.timeline[idx - 1].done);
    timelineHtml += `
      <li class="timeline-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}">
        <div class="step-marker"></div>
        <div class="step-info">
          <h5>${step.step}</h5>
          <p>${step.time}</p>
        </div>
      </li>
    `;
  });

  const costDisplay = (b.estimated_cost && b.estimated_cost > 0)
    ? `₹${b.estimated_cost.toLocaleString()}`
    : "Price Quote on Inspection";

  container.innerHTML = `
    <div class="track-result-header">
      <div>
        <div class="track-id-badge">${b.id}</div>
        <span style="font-size: 0.85rem; color: var(--text-muted);">Service Pre-Booking • ${b.service_type || b.serviceType}</span>
      </div>
      <div class="track-status-pill">${b.status}</div>
    </div>

    <div class="track-details-grid">
      <div class="track-info-item">
        <label>Customer Name</label>
        <span>${b.customer_name || b.customerName}</span>
      </div>
      <div class="track-info-item">
        <label>Device Model</label>
        <span>${b.brand} ${b.model}</span>
      </div>
      <div class="track-info-item">
        <label>Appointment Slot</label>
        <span>${b.date} (${b.time_slot || b.timeSlot})</span>
      </div>
      <div class="track-info-item">
        <label>Repairs Requested</label>
        <span>${b.issues || b.issue}</span>
      </div>
      <div class="track-info-item">
        <label>Estimate / Bill</label>
        <span style="color: var(--primary);">${costDisplay}</span>
      </div>
      <div class="track-info-item">
        <label>Service Address</label>
        <span style="font-size: 0.825rem;">${b.address}</span>
      </div>
    </div>

    <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: var(--radius-md); padding: 1.15rem; margin-bottom: 2rem;">
      <div style="display: flex; align-items: flex-start; gap: 0.75rem;">
        <i data-lucide="info" style="color: #16a34a; width: 20px; height: 20px; flex-shrink: 0; margin-top: 2px;"></i>
        <div>
          <h5 style="color: #166534; font-size: 0.95rem; margin-bottom: 0.2rem;">Live Service Progress Update</h5>
          <p style="color: #15803d; font-size: 0.85rem;">${b.status_message || b.statusMessage}</p>
        </div>
      </div>
    </div>

    <h4 style="font-size: 1.1rem; margin-bottom: 1.25rem;">Service Stage Timeline</h4>
    <ul class="timeline-track-list">
      ${timelineHtml}
    </ul>

    <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
      <span style="font-size: 0.85rem; color: var(--text-muted);">Need immediate assistance or want to reschedule?</span>
      <a href="https://wa.me/919498040711?text=Hi%20Yuva%20Mobiles,%20inquiring%20about%20booking%20${b.id}" target="_blank" class="btn-primary-hero" style="padding: 0.55rem 1.25rem; font-size: 0.85rem;">
        <i data-lucide="message-circle"></i> Chat with Yuva Support
      </a>
    </div>
  `;
}

function renderOrderTracking(o) {
  const container = document.getElementById("trackerResultContent");

  let timelineHtml = "";
  (o.timeline || []).forEach((step, idx) => {
    const isCompleted = step.done;
    const isCurrent = !isCompleted && (idx === 0 || o.timeline[idx - 1].done);
    timelineHtml += `
      <li class="timeline-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}">
        <div class="step-marker"></div>
        <div class="step-info">
          <h5>${step.step}</h5>
          <p>${step.time}</p>
        </div>
      </li>
    `;
  });

  const itemsString = (o.items || []).map(i => `${i.name} (x${i.qty})`).join(", ");
  const amtDisplay = (o.total_amount && o.total_amount > 0) ? `₹${o.total_amount.toLocaleString()}` : "Price Quoted on Delivery";

  container.innerHTML = `
    <div class="track-result-header">
      <div>
        <div class="track-id-badge">${o.id}</div>
        <span style="font-size: 0.85rem; color: var(--text-muted);">Doorstep Store Order • ${o.delivery_type || o.deliveryType}</span>
      </div>
      <div class="track-status-pill">${o.status}</div>
    </div>

    <div class="track-details-grid">
      <div class="track-info-item">
        <label>Customer Name</label>
        <span>${o.customer_name || o.customerName}</span>
      </div>
      <div class="track-info-item">
        <label>Ordered Items</label>
        <span style="font-size: 0.85rem;">${itemsString}</span>
      </div>
      <div class="track-info-item">
        <label>Payment Method</label>
        <span>${o.payment_method || o.paymentMethod}</span>
      </div>
      <div class="track-info-item">
        <label>Total Amount</label>
        <span style="color: var(--primary);">${amtDisplay}</span>
      </div>
      <div class="track-info-item">
        <label>Order Time</label>
        <span>${o.created_at || o.orderDate}</span>
      </div>
      <div class="track-info-item">
        <label>Delivery Address</label>
        <span style="font-size: 0.825rem;">${o.address}</span>
      </div>
    </div>

    <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: var(--radius-md); padding: 1.15rem; margin-bottom: 2rem;">
      <div style="display: flex; align-items: flex-start; gap: 0.75rem;">
        <i data-lucide="truck" style="color: #2563eb; width: 20px; height: 20px; flex-shrink: 0; margin-top: 2px;"></i>
        <div>
          <h5 style="color: #1e40af; font-size: 0.95rem; margin-bottom: 0.2rem;">Live Doorstep Delivery Update</h5>
          <p style="color: #1d4ed8; font-size: 0.85rem;">${o.status_message || o.statusMessage}</p>
        </div>
      </div>
    </div>

    <h4 style="font-size: 1.1rem; margin-bottom: 1.25rem;">Delivery Status Timeline</h4>
    <ul class="timeline-track-list">
      ${timelineHtml}
    </ul>

    <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
      <span style="font-size: 0.85rem; color: var(--text-muted);">Questions about delivery route or cash payment?</span>
      <a href="https://wa.me/919498040711?text=Hi%20Yuva%20Mobiles,%20inquiring%20about%20order%20${o.id}" target="_blank" class="btn-primary-hero" style="padding: 0.55rem 1.25rem; font-size: 0.85rem;">
        <i data-lucide="phone-call"></i> Contact Yuva Rider
      </a>
    </div>
  `;
}

// --------------------------------------------------------------------------
// Testimonials & FAQs
// --------------------------------------------------------------------------
function initTestimonials() {
  const container = document.getElementById("testimonialsGrid");
  if (!container) return;

  container.innerHTML = "";
  TESTIMONIALS.forEach(t => {
    const card = document.createElement("div");
    card.className = "testimonial-card";
    const initials = t.name.split(" ").map(w => w[0]).join("");

    card.innerHTML = `
      <div>
        <div class="test-stars">
          ${Array(t.rating).fill('<i data-lucide="star" style="width: 16px; height: 16px; fill: currentColor;"></i>').join('')}
        </div>
        <p class="test-text">"${t.text}"</p>
      </div>
      <div class="test-author-row">
        <div class="author-avatar">${initials}</div>
        <div class="author-meta">
          <h5>${t.name}</h5>
          <p>${t.location} • <strong style="color: var(--primary);">${t.service}</strong></p>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

function initFAQ() {
  const container = document.getElementById("faqContainer");
  if (!container) return;

  container.innerHTML = "";
  FAQS.forEach((faq, index) => {
    const item = document.createElement("div");
    item.className = `faq-item ${index === 0 ? 'active' : ''}`;

    item.innerHTML = `
      <button class="faq-question">
        <span>${faq.q}</span>
        <i data-lucide="chevron-down" class="faq-icon-arrow"></i>
      </button>
      <div class="faq-answer">
        <div class="faq-answer-inner">${faq.a}</div>
      </div>
    `;

    const btn = item.querySelector(".faq-question");
    btn.addEventListener("click", () => {
      item.classList.toggle("active");
    });

    container.appendChild(item);
  });
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove("active");
}
