/* ============================================
   CHRONOS LUXURY WATCHES - APP.JS
   Full App Logic & Interactions
   ============================================ */

'use strict';

// === STATE ===
const state = {
  cart: JSON.parse(localStorage.getItem('chronos_cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('chronos_wishlist') || '[]'),
  user: JSON.parse(localStorage.getItem('chronos_user') || 'null'),
  theme: localStorage.getItem('chronos_theme') || 'dark',
  currentPage: 'home',
  currentFilter: 'all',
  searchQuery: '',
};

// === PRODUCTS DATA ===
const products = [
  { id: 1, name: 'Noir Eclipse', category: 'luxury', price: 4200, oldPrice: 5200, rating: 5, reviews: 128, emoji: '⌚', badge: 'new', desc: 'Swiss automatic movement, sapphire crystal, 72h power reserve' },
  { id: 2, name: 'Aurum Prime', category: 'smart', price: 890, oldPrice: 1100, rating: 4, reviews: 84, emoji: '⌚', badge: 'sale', desc: 'GPS tracking, heart rate monitor, 7-day battery life' },
  { id: 3, name: 'Celestial I', category: 'luxury', price: 8900, oldPrice: null, rating: 5, reviews: 56, emoji: '⌚', badge: null, desc: 'Tourbillon complication, hand-engraved dial, titanium case' },
  { id: 4, name: 'Apex Stealth', category: 'sport', price: 620, oldPrice: null, rating: 4, reviews: 210, emoji: '⌚', badge: 'hot', desc: '100m water resistance, titanium bracelet, chronograph' },
  { id: 5, name: 'Lumière', category: 'luxury', price: 12500, oldPrice: null, rating: 5, reviews: 31, emoji: '⌚', badge: null, desc: 'Ultra-thin movement, 18k gold case, alligator strap' },
  { id: 6, name: 'Vector Pro', category: 'smart', price: 450, oldPrice: 580, rating: 4, reviews: 342, emoji: '⌚', badge: 'sale', desc: 'AMOLED display, ECG monitoring, 14-day battery' },
  { id: 7, name: 'Phantom S1', category: 'luxury', price: 6700, oldPrice: null, rating: 5, reviews: 72, emoji: '⌚', badge: 'new', desc: 'Skeleton dial, flying tourbillon, exhibition caseback' },
  { id: 8, name: 'Terra Sport', category: 'sport', price: 380, oldPrice: null, rating: 4, reviews: 189, emoji: '⌚', badge: null, desc: 'Solar-powered, 200m dive rating, compass & altimeter' },
];

const orders = [
  { id: '#ORD-7823', product: 'Noir Eclipse', emoji: '⌚', price: '$4,200', date: 'May 12, 2026', status: 'delivered' },
  { id: '#ORD-7641', product: 'Apex Stealth', emoji: '⌚', price: '$620', date: 'Apr 28, 2026', status: 'processing' },
  { id: '#ORD-7590', product: 'Aurum Prime', emoji: '⌚', price: '$890', date: 'Mar 15, 2026', status: 'delivered' },
];

// === HELPERS ===
function saveState() {
  localStorage.setItem('chronos_cart', JSON.stringify(state.cart));
  localStorage.setItem('chronos_wishlist', JSON.stringify(state.wishlist));
  if (state.user) localStorage.setItem('chronos_user', JSON.stringify(state.user));
  localStorage.setItem('chronos_theme', state.theme);
}

function formatPrice(n) {
  return '$' + n.toLocaleString();
}

function cartTotal() {
  return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function cartCount() {
  return state.cart.reduce((sum, item) => sum + item.qty, 0);
}

// === TOAST ===
function showToast(msg, type = 'info') {
  const icons = { success: '✓', error: '✕', warning: '⚠', info: '✦' };
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span class="toast-msg">${msg}</span><span class="toast-close">✕</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });
  toast.querySelector('.toast-close').addEventListener('click', () => removeToast(toast));
  setTimeout(() => removeToast(toast), 4000);
}

function removeToast(toast) {
  toast.classList.remove('show');
  setTimeout(() => toast.remove(), 400);
}

// === THEME ===
function applyTheme() {
  document.body.classList.toggle('light-mode', state.theme === 'light');
  document.querySelectorAll('.theme-toggle, .dash-theme-icon').forEach(el => {
    el.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  });
  const knob = document.querySelector('#theme-toggle-switch');
  if (knob) knob.classList.toggle('on', state.theme === 'light');
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  saveState();
}

// === NAVBAR ===
function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    const btt = document.getElementById('back-to-top');
    if (btt) btt.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  // Hamburger
  const burger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('active');
      mobileMenu.classList.toggle('open');
    });
  }

  // Mobile menu links close menu
  document.querySelectorAll('.mobile-menu a').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('active');
      mobileMenu.classList.remove('open');
    });
  });
}

// === CART ===
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  const existing = state.cart.find(i => i.id === productId);
  if (existing) {
    existing.qty++;
  } else {
    state.cart.push({ ...product, qty: 1 });
  }
  saveState();
  updateCartUI();
  showToast(`${product.name} added to cart`, 'success');
}

function removeFromCart(productId) {
  state.cart = state.cart.filter(i => i.id !== productId);
  saveState();
  updateCartUI();
  renderCart();
}

function updateQty(productId, delta) {
  const item = state.cart.find(i => i.id === productId);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveState();
  renderCart();
  updateCartUI();
}

function updateCartUI() {
  const count = cartCount();
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
}

function openCart() {
  document.getElementById('cart-sidebar').classList.add('open');
  document.getElementById('overlay-dim')?.classList.add('active');
  renderCart();
}

function closeCart() {
  document.getElementById('cart-sidebar').classList.remove('open');
  document.getElementById('overlay-dim').classList.remove('active');
}

function renderCart() {
  const container = document.getElementById('cart-items');
  if (!container) return;
  if (state.cart.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">🛒</div><div class="empty-title">Your cart is empty</div><p class="empty-desc">Add some timepieces to get started</p></div>`;
  } else {
    container.innerHTML = state.cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-img">${item.emoji}</div>
        <div style="flex:1">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${formatPrice(item.price)}</div>
          <div class="cart-qty">
            <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
          </div>
        </div>
        <span class="cart-remove" onclick="removeFromCart(${item.id})">✕</span>
      </div>
    `).join('');
  }
  // Update totals
  const subtotal = cartTotal();
  const shipping = subtotal > 0 ? (subtotal > 2000 ? 0 : 25) : 0;
  const tax = Math.round(subtotal * 0.08);
  const total = subtotal + shipping + tax;
  const ids = ['cart-subtotal','cart-shipping','cart-tax','cart-total'];
  const vals = [subtotal, shipping, tax, total];
  ids.forEach((id, i) => {
    const el = document.getElementById(id);
    if (el) el.textContent = i === 1 && vals[i] === 0 ? 'Free' : formatPrice(vals[i]);
  });
}

// === WISHLIST ===
function toggleWishlist(productId) {
  const idx = state.wishlist.indexOf(productId);
  const product = products.find(p => p.id === productId);
  if (idx > -1) {
    state.wishlist.splice(idx, 1);
    showToast(`${product.name} removed from wishlist`, 'info');
  } else {
    state.wishlist.push(productId);
    showToast(`${product.name} added to wishlist ♥`, 'success');
  }
  saveState();
  document.querySelectorAll(`[data-wishlist="${productId}"]`).forEach(btn => {
    btn.classList.toggle('active', state.wishlist.includes(productId));
  });
  // Refresh wishlist if on dashboard
  renderWishlist();
}

function renderWishlist() {
  const container = document.getElementById('wishlist-grid');
  if (!container) return;
  const items = products.filter(p => state.wishlist.includes(p.id));
  if (items.length === 0) {
    container.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">♡</div><div class="empty-title">No saved pieces</div><p class="empty-desc">Heart your favorites to save them here</p></div>`;
  } else {
    container.innerHTML = items.map(p => renderProductCard(p, true)).join('');
  }
}

// === PRODUCTS ===
function renderProductCard(p, compact = false) {
  const stars = '★'.repeat(p.rating) + '☆'.repeat(5 - p.rating);
  const inWishlist = state.wishlist.includes(p.id);
  return `
    <div class="product-card fade-in" data-id="${p.id}">
      <div class="product-img-wrap">
        ${p.badge ? `<span class="product-badge badge-${p.badge}">${p.badge}</span>` : ''}
        <span class="wishlist-btn ${inWishlist ? 'active' : ''}" data-wishlist="${p.id}" onclick="event.stopPropagation();toggleWishlist(${p.id})">♥</span>
        <div class="product-img-emoji">${p.emoji}</div>
        <div class="product-actions-hover">
          <button class="btn btn-sm btn-primary" onclick="event.stopPropagation();addToCart(${p.id})">Add to Cart</button>
          <button class="btn-icon" onclick="event.stopPropagation();openProductModal(${p.id})" title="Quick view">👁</button>
        </div>
      </div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <span class="stars">${stars}</span>
          <span class="rating-count">(${p.reviews})</span>
        </div>
        <div class="product-price-row">
          <div>
            <span class="product-price">${formatPrice(p.price)}</span>
            ${p.oldPrice ? `<span class="product-price-old">${formatPrice(p.oldPrice)}</span>` : ''}
          </div>
          <button class="add-to-cart-btn" onclick="event.stopPropagation();addToCart(${p.id})" title="Add to cart">+</button>
        </div>
      </div>
    </div>
  `;
}

function renderProducts() {
  const container = document.getElementById('products-grid');
  if (!container) return;
  let filtered = products;
  if (state.currentFilter !== 'all') {
    filtered = products.filter(p => p.category === state.currentFilter);
  }
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.category.includes(q));
  }
  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">🔍</div><div class="empty-title">No watches found</div><p class="empty-desc">Try a different filter or search term</p></div>`;
  } else {
    container.innerHTML = filtered.map(p => renderProductCard(p)).join('');
    // Re-observe new elements
    observeFadeIns();
  }
}

function initFilters() {
  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.currentFilter = chip.dataset.filter;
      renderProducts();
    });
  });

  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderProducts();
    });
  }
}

// === PRODUCT MODAL ===
function openProductModal(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  const stars = '★'.repeat(product.rating) + '☆'.repeat(5 - product.rating);
  const modal = document.getElementById('product-modal');
  modal.querySelector('.product-modal-img').textContent = product.emoji;
  modal.querySelector('.product-modal-name').textContent = product.name;
  modal.querySelector('.product-modal-cat').textContent = product.category;
  modal.querySelector('.product-modal-stars').textContent = stars;
  modal.querySelector('.product-modal-reviews').textContent = `(${product.reviews} reviews)`;
  modal.querySelector('.product-modal-price').textContent = formatPrice(product.price);
  modal.querySelector('.product-modal-desc').textContent = product.desc;
  modal.querySelector('.product-modal-cart').onclick = () => { addToCart(productId); closeModal('product-modal-overlay'); };
  document.getElementById('product-modal-overlay').classList.add('active');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}

// === AUTH ===
function initAuth() {
  // Tab switching
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const parent = tab.closest('.auth-tabs');
      parent.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      document.querySelectorAll('.auth-form-panel').forEach(p => {
        p.style.display = p.id === target ? 'block' : 'none';
        if (p.id === target) p.style.animation = 'fade-up 0.3s ease both';
      });
    });
  });

  // Password visibility
  document.querySelectorAll('.toggle-password').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (input && input.type) {
        input.type = input.type === 'password' ? 'text' : 'password';
        btn.textContent = input.type === 'password' ? '👁' : '🙈';
      }
    });
  });

  // Login form
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;
      if (!validateEmail(email)) {
        showFieldError('login-email', 'Please enter a valid email');
        return;
      }
      if (password.length < 6) {
        showFieldError('login-password', 'Password must be at least 6 characters');
        return;
      }
      // Simulate login
      state.user = { name: email.split('@')[0], email, role: 'user' };
      saveState();
      showToast('Welcome back! ✦', 'success');
      setTimeout(() => navigateTo('user-dashboard'), 800);
    });
  }

  // Admin login
  const adminForm = document.getElementById('admin-login-form');
  if (adminForm) {
    adminForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('admin-email').value;
      const password = document.getElementById('admin-password').value;
      if (email === 'admin@chronos.com' && password === 'admin123') {
        state.user = { name: 'Admin', email, role: 'admin' };
        saveState();
        showToast('Admin access granted ✦', 'success');
        setTimeout(() => navigateTo('admin-dashboard'), 800);
      } else {
        showFieldError('admin-password', 'Invalid credentials. Try admin@chronos.com / admin123');
      }
    });
  }

  // Sign up form
  const signupForm = document.getElementById('signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('signup-name').value;
      const email = document.getElementById('signup-email').value;
      const password = document.getElementById('signup-password').value;
      const confirm = document.getElementById('signup-confirm').value;
      let valid = true;
      if (name.length < 2) { showFieldError('signup-name', 'Name is too short'); valid = false; }
      if (!validateEmail(email)) { showFieldError('signup-email', 'Invalid email address'); valid = false; }
      if (password.length < 8) { showFieldError('signup-password', 'Min 8 characters required'); valid = false; }
      if (password !== confirm) { showFieldError('signup-confirm', 'Passwords do not match'); valid = false; }
      if (!valid) return;
      state.user = { name, email, role: 'user' };
      saveState();
      showToast('Account created successfully! ✦', 'success');
      setTimeout(() => navigateTo('user-dashboard'), 800);
    });
  }
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showFieldError(inputId, msg) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.style.borderColor = 'var(--error)';
  const err = input.closest('.form-group')?.querySelector('.form-error');
  if (err) { err.textContent = msg; err.classList.add('show'); }
  input.addEventListener('input', () => {
    input.style.borderColor = '';
    if (err) err.classList.remove('show');
  }, { once: true });
}

// === NAVIGATION ===
function navigateTo(page) {
  state.currentPage = page;

  // Hide everything
  document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));

  // Show target
  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.add('active');

  // Update nav active state
  document.querySelectorAll('.nav-links a, .sidebar-item').forEach(link => {
    link.classList.toggle('active', link.dataset.page === page);
  });

  window.scrollTo(0, 0);
  closeCart();

  // Special rendering
  if (page === 'shop') renderProducts();
  if (page === 'user-dashboard') {
    renderOrders();
    renderWishlist();
    renderDashProfile();
  }
  if (page === 'admin-dashboard') {
    renderAdminProducts();
    renderAdminOrders();
    renderAdminCustomers();
    if (typeof renderCharts === 'function') renderCharts();
  }
}

// === SCROLL ANIMATIONS ===
function observeFadeIns() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.fade-in:not(.visible)').forEach(el => observer.observe(el));
}

// === DASHBOARD ===
function initDashboard() {
  // Sidebar item clicks
  document.querySelectorAll('.sidebar-item[data-panel]').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.sidebar-item[data-panel]').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      const panel = item.dataset.panel;
      document.querySelectorAll('.dash-panel').forEach(p => p.classList.remove('active'));
      const targetPanel = document.getElementById(`panel-${panel}`);
      if (targetPanel) targetPanel.classList.add('active');
      if (panel === 'wishlist') renderWishlist();
      if (panel === 'orders') renderOrders();
      if (panel === 'products') renderAdminProducts();
      if (panel === 'manage-orders') renderAdminOrders();
      if (panel === 'customers') renderAdminCustomers();
      if (panel === 'analytics') renderCharts();
    });
  });
}

// === USER DASHBOARD PANELS ===
function renderDashProfile() {
  const user = state.user || { name: 'Guest', email: 'guest@chronos.com' };
  const nameEls = document.querySelectorAll('.dash-user-name');
  const emailEls = document.querySelectorAll('.dash-user-email');
  const avatarEls = document.querySelectorAll('.dash-avatar-letter');
  nameEls.forEach(el => el.textContent = user.name || 'User');
  emailEls.forEach(el => el.textContent = user.email || '');
  avatarEls.forEach(el => el.textContent = (user.name || 'U')[0].toUpperCase());
}

function renderOrders() {
  const container = document.getElementById('orders-list');
  if (!container) return;
  container.innerHTML = orders.map(o => `
    <div class="order-item fade-in">
      <div class="order-img">${o.emoji}</div>
      <div class="order-info">
        <div class="order-name">${o.product}</div>
        <div class="order-meta">${o.id} · ${o.date}</div>
      </div>
      <span class="status-chip status-${o.status}">${o.status}</span>
      <div class="order-price" style="margin-left:16px;flex-shrink:0">${o.price}</div>
    </div>
  `).join('');
  observeFadeIns();
}

// === ADMIN DASHBOARD ===
const adminProducts = [...products];

function renderAdminProducts() {
  const tbody = document.getElementById('admin-products-tbody');
  if (!tbody) return;
  tbody.innerHTML = adminProducts.map(p => `
    <tr>
      <td>${p.emoji} ${p.name}</td>
      <td style="text-transform:capitalize">${p.category}</td>
      <td style="color:var(--gold)">${formatPrice(p.price)}</td>
      <td><span class="status-chip status-delivered">In Stock</span></td>
      <td>
        <div style="display:flex;gap:8px">
          <button class="btn btn-sm btn-outline" onclick="editProduct(${p.id})">Edit</button>
          <button class="btn btn-sm" style="background:rgba(231,76,60,0.1);color:var(--error);border:1px solid rgba(231,76,60,0.3);border-radius:50px;padding:6px 14px;font-size:0.72rem" onclick="deleteProduct(${p.id})">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function deleteProduct(id) {
  const idx = adminProducts.findIndex(p => p.id === id);
  if (idx > -1) {
    const name = adminProducts[idx].name;
    adminProducts.splice(idx, 1);
    renderAdminProducts();
    showToast(`${name} removed`, 'info');
  }
}

function editProduct(id) {
  const p = adminProducts.find(p => p.id === id);
  if (!p) return;
  document.getElementById('prod-name').value = p.name;
  document.getElementById('prod-cat').value = p.category;
  document.getElementById('prod-price').value = p.price;
  document.getElementById('prod-desc').value = p.desc;
  showToast('Product loaded for editing', 'info');
  document.getElementById('prod-name').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function initAddProduct() {
  const form = document.getElementById('add-product-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('prod-name').value;
    const cat = document.getElementById('prod-cat').value;
    const price = parseFloat(document.getElementById('prod-price').value);
    const desc = document.getElementById('prod-desc').value;
    if (!name || !cat || isNaN(price)) {
      showToast('Please fill all required fields', 'error'); return;
    }
    const newProd = { id: Date.now(), name, category: cat, price, oldPrice: null, rating: 5, reviews: 0, emoji: '⌚', badge: 'new', desc };
    adminProducts.unshift(newProd);
    products.unshift(newProd);
    form.reset();
    renderAdminProducts();
    showToast(`"${name}" added successfully ✓`, 'success');
  });
}

function renderAdminOrders() {
  const tbody = document.getElementById('admin-orders-tbody');
  if (!tbody) return;
  const extOrders = [
    ...orders,
    { id: '#ORD-7701', product: 'Lumière', emoji: '⌚', price: '$12,500', date: 'May 14, 2026', status: 'processing' },
    { id: '#ORD-7689', product: 'Vector Pro', emoji: '⌚', price: '$450', date: 'May 10, 2026', status: 'pending' },
  ];
  tbody.innerHTML = extOrders.map(o => `
    <tr>
      <td style="color:var(--gold)">${o.id}</td>
      <td>${o.emoji} ${o.product}</td>
      <td>${o.date}</td>
      <td>${o.price}</td>
      <td><span class="status-chip status-${o.status}">${o.status}</span></td>
      <td><button class="btn btn-sm btn-ghost">View</button></td>
    </tr>
  `).join('');
}

function renderAdminCustomers() {
  const tbody = document.getElementById('admin-customers-tbody');
  if (!tbody) return;
  const customers = [
    { name: 'Alexander Chen', email: 'a.chen@mail.com', orders: 7, total: '$34,200', joined: 'Jan 2024' },
    { name: 'Sofia Laurent', email: 's.laurent@mail.com', orders: 3, total: '$12,890', joined: 'Mar 2024' },
    { name: 'Marcus Williams', email: 'm.williams@mail.com', orders: 12, total: '$89,400', joined: 'Dec 2023' },
    { name: 'Aria Patel', email: 'a.patel@mail.com', orders: 2, total: '$7,600', joined: 'Apr 2026' },
    { name: 'Lucas Müller', email: 'l.muller@mail.com', orders: 5, total: '$24,100', joined: 'Feb 2025' },
  ];
  tbody.innerHTML = customers.map(c => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--gold-dark),var(--gold));display:flex;align-items:center;justify-content:center;font-size:0.8rem;font-weight:700;color:#080808">${c.name[0]}</div>
          ${c.name}
        </div>
      </td>
      <td style="color:var(--text-muted)">${c.email}</td>
      <td>${c.orders}</td>
      <td style="color:var(--gold)">${c.total}</td>
      <td style="color:var(--text-muted)">${c.joined}</td>
    </tr>
  `).join('');
}

// === CHARTS ===
function renderCharts() {
  if (typeof Chart === 'undefined') return;
  const chartColor = getComputedStyle(document.documentElement).getPropertyValue('--gold').trim() || '#d4af37';

  // Sales chart
  const salesCtx = document.getElementById('sales-chart');
  if (salesCtx && !salesCtx._chartInstance) {
    salesCtx._chartInstance = new Chart(salesCtx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Revenue',
          data: [48000, 62000, 54000, 78000, 95000, 112000],
          borderColor: '#d4af37',
          backgroundColor: 'rgba(212,175,55,0.08)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#d4af37',
          pointRadius: 4,
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#666' } },
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#666', callback: v => '$' + (v/1000) + 'k' } },
        }
      }
    });
  }

  // Category chart
  const catCtx = document.getElementById('category-chart');
  if (catCtx && !catCtx._chartInstance) {
    catCtx._chartInstance = new Chart(catCtx, {
      type: 'doughnut',
      data: {
        labels: ['Luxury', 'Smart', 'Sport'],
        datasets: [{
          data: [55, 30, 15],
          backgroundColor: ['#d4af37', '#a88820', '#f0d060'],
          borderWidth: 0,
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom', labels: { color: '#888', padding: 16, font: { size: 12 } } }
        },
        cutout: '70%',
      }
    });
  }
}

// === NEWSLETTER ===
function initNewsletter() {
  const form = document.getElementById('newsletter-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = form.querySelector('input').value;
    if (!validateEmail(email)) { showToast('Please enter a valid email', 'error'); return; }
    showToast('You\'re on the list! Welcome to CHRONOS ✦', 'success');
    form.reset();
  });
}

// === LOADING SCREEN ===
function initLoading() {
  setTimeout(() => {
    const loader = document.getElementById('loading-screen');
    if (loader) loader.classList.add('hidden');
  }, 0);
}

// === CHECKOUT (mock) ===
function checkout() {
  if (state.cart.length === 0) { showToast('Your cart is empty', 'error'); return; }
  closeCart();
  showToast('Redirecting to checkout… ✦', 'info');
  setTimeout(() => {
    state.cart = [];
    saveState();
    updateCartUI();
    showToast('Order placed successfully! 🎉', 'success');
  }, 1500);
}

// === PARALLAX ===
function initParallax() {
  const hero = document.getElementById('hero');
  if (!hero) return;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const grid = hero.querySelector('.hero-grid');
    if (grid) grid.style.transform = `translateY(${y * 0.2}px)`;
  }, { passive: true });
}

// === LOGOUT ===
function logout() {
  state.user = null;
  localStorage.removeItem('chronos_user');
  showToast('Logged out successfully', 'info');
  setTimeout(() => navigateTo('home'), 600);
}

// === GLOBAL INIT ===
document.addEventListener('DOMContentLoaded', () => {
  // Apply saved theme
  applyTheme();

  // Loading screen
  initLoading();

  // Navbar
  initNavbar();

  // Navigation
  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const page = el.dataset.page;
      if (page) navigateTo(page);
    });
  });

  // Theme toggles
  document.querySelectorAll('.theme-toggle, #theme-toggle-switch').forEach(el => {
    el.addEventListener('click', toggleTheme);
  });

  // Cart
  document.querySelectorAll('.cart-btn').forEach(btn => btn.addEventListener('click', openCart));
  document.getElementById('cart-close')?.addEventListener('click', closeCart);
  document.getElementById('overlay-dim')?.addEventListener('click', closeCart);
  document.getElementById('cart-checkout')?.addEventListener('click', checkout);
  updateCartUI();

  // Auth
  initAuth();

  // Filters
  initFilters();

  // Dashboard
  initDashboard();

  // Admin
  initAddProduct();

  // Newsletter
  initNewsletter();

  // Back to top
  document.getElementById('back-to-top')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Modal
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });

  // Parallax
  initParallax();

  // Scroll animations
  observeFadeIns();
  window.addEventListener('scroll', observeFadeIns, { passive: true });

  // Initial page
  navigateTo('home');

  // Render home products
  setTimeout(() => {
    renderProducts();
    observeFadeIns();
  }, 300);
});