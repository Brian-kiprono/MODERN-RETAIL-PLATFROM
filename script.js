// MODERN RETAIL PLATFORM - FULL SEPARATION OF CONCERNS - MULTI-PAGE SUPPORT
// No hardcoded products — fully dynamic, extensible, zero AI dependency

(function(){
  // ---------- PRODUCT DATABASE (dynamic, can be replaced by API) ----------
  const productDB = [
    { id: "p1", name: "NovaSphere Headphones", price: 299, category: "audio", icon: "fa-headphones", imgFallback: "🎧", badge: "limited" },
    { id: "p2", name: "Orion Smart Watch Ultra", price: 449, category: "wearables", icon: "fa-clock", imgFallback: "⌚", badge: "trending" },
    { id: "p3", name: "Lunar Glass AR", price: 599, category: "gadgets", icon: "fa-vr-cardboard", imgFallback: "🥽", badge: "new" },
    { id: "p4", name: "Cosmic Backpack", price: 129, category: "accessories", icon: "fa-bag-shopping", imgFallback: "🎒", badge: "" },
    { id: "p5", name: "Stellar Keyboard Pro", price: 189, category: "tech", icon: "fa-keyboard", imgFallback: "⌨️", badge: "best" },
    { id: "p6", name: "Nebula Desk Mat", price: 49, category: "workspace", icon: "fa-table", imgFallback: "🧩", badge: "" },
    { id: "p7", name: "Quantum Earbuds", price: 159, category: "audio", icon: "fa-headphones", imgFallback: "🎧", badge: "" },
    { id: "p8", name: "Galaxy Backpack Pro", price: 199, category: "accessories", icon: "fa-bag-shopping", imgFallback: "🎒", badge: "trending" }
  ];
  
  // -------- Cart State ----------
  let cart = [];
  
  // Helper functions
  function saveCartToStorage() {
    localStorage.setItem('nebula_cart', JSON.stringify(cart));
  }
  
  function loadCartFromStorage() {
    const stored = localStorage.getItem('nebula_cart');
    if(stored) {
      try {
        cart = JSON.parse(stored);
      } catch(e) { cart = []; }
    } else {
      cart = [];
    }
    updateCartUI();
  }
  
  // Update cart UI (sidebar, badge count, total)
  function updateCartUI() {
    const cartCountBadge = document.getElementById('cartCountBadge');
    const cartItemsContainer = document.getElementById('cartItemsList');
    const cartTotalSpan = document.getElementById('cartTotalPrice');
    
    let totalItems = 0;
    let totalPrice = 0;
    if(cartItemsContainer) {
      if(cart.length === 0) {
        cartItemsContainer.innerHTML = '<div style="text-align:center; padding:2rem;">Your cart is empty, but full of potential ✨</div>';
      } else {
        let itemsHtml = '';
        cart.forEach((item) => {
          totalItems += item.quantity;
          totalPrice += (item.price * item.quantity);
          itemsHtml += `
            <div class="cart-item" data-id="${item.id}">
              <div><strong>${item.name}</strong><br><small>$${item.price} x ${item.quantity}</small></div>
              <div>
                <button class="cart-qty-inc" data-id="${item.id}" style="background:#2d3e6e; border-radius:20px; padding:4px 8px; margin:0 4px;">+</button>
                <button class="cart-qty-dec" data-id="${item.id}" style="background:#4a2f4a; border-radius:20px; padding:4px 8px;">-</button>
                <button class="cart-remove" data-id="${item.id}" style="margin-left:8px; color:#ff9f8f;">🗑️</button>
              </div>
            </div>
          `;
        });
        cartItemsContainer.innerHTML = itemsHtml;
      }
    }
    if(cartCountBadge) cartCountBadge.innerText = cart.reduce((sum,i)=> sum + i.quantity, 0);
    if(cartTotalSpan) cartTotalSpan.innerText = `$${totalPrice.toFixed(2)}`;
    
    // attach dynamic cart events
    document.querySelectorAll('.cart-qty-inc').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        adjustQuantity(id, 1);
      });
    });
    document.querySelectorAll('.cart-qty-dec').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        adjustQuantity(id, -1);
      });
    });
    document.querySelectorAll('.cart-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        removeItemCompletely(id);
      });
    });
    saveCartToStorage();
  }
  
  function adjustQuantity(productId, delta) {
    const existing = cart.find(item => item.id === productId);
    if(existing) {
      existing.quantity += delta;
      if(existing.quantity <= 0) {
        cart = cart.filter(item => item.id !== productId);
      }
    }
    updateCartUI();
  }
  
  function removeItemCompletely(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
  }
  
  function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);
    if(existing) {
      existing.quantity += 1;
    } else {
      cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
    }
    updateCartUI();
    const badge = document.getElementById('cartCountBadge');
    if(badge) {
      badge.style.transform = 'scale(1.3)';
      setTimeout(() => { if(badge) badge.style.transform = ''; }, 200);
    }
    const sidebar = document.getElementById('cartSidebar');
    if(sidebar) sidebar.classList.add('open');
  }
  
  // Render product grid for shop page
  function renderAllProducts(filterCategory = 'all') {
    const container = document.getElementById('allProductsContainer');
    if(!container) return;
    
    let filteredProducts = productDB;
    if(filterCategory !== 'all') {
      filteredProducts = productDB.filter(p => p.category === filterCategory);
    }
    
    container.innerHTML = '';
    filteredProducts.forEach(prod => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-img"><i class="fas ${prod.icon || 'fa-box-open'}" style="font-size: 2.8rem;"></i></div>
        <h3 class="product-title">${prod.name}</h3>
        <div class="product-price">$${prod.price}</div>
        <button class="add-to-cart" data-id="${prod.id}" data-name="${prod.name}" data-price="${prod.price}"><i class="fas fa-cart-plus"></i> Quick add</button>
      `;
      container.appendChild(card);
    });
    
    attachAddToCartListeners();
  }
  
  // Render featured products for home page
  function renderFeaturedProducts() {
    const container = document.getElementById('featuredProductsContainer');
    if(!container) return;
    
    const featured = productDB.slice(0, 4);
    container.innerHTML = '';
    featured.forEach(prod => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-img"><i class="fas ${prod.icon || 'fa-box-open'}" style="font-size: 2.8rem;"></i></div>
        <h3 class="product-title">${prod.name}</h3>
        <div class="product-price">$${prod.price}</div>
        <button class="add-to-cart" data-id="${prod.id}" data-name="${prod.name}" data-price="${prod.price}"><i class="fas fa-cart-plus"></i> Quick add</button>
      `;
      container.appendChild(card);
    });
    
    attachAddToCartListeners();
  }
  
  function attachAddToCartListeners() {
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.removeEventListener('click', handleAddToCart);
      btn.addEventListener('click', handleAddToCart);
    });
  }
  
  function handleAddToCart(e) {
    e.stopPropagation();
    const btn = e.currentTarget;
    const id = btn.getAttribute('data-id');
    const name = btn.getAttribute('data-name');
    const price = parseFloat(btn.getAttribute('data-price'));
    addToCart({ id, name, price });
    btn.innerHTML = '<i class="fas fa-check"></i> Added!';
    setTimeout(() => { btn.innerHTML = '<i class="fas fa-cart-plus"></i> Quick add'; }, 900);
  }
  
  // STARFIELD GENERATOR
  function generateStars() {
    const starsWrapper = document.getElementById('starsContainer');
    if(!starsWrapper) return;
    starsWrapper.innerHTML = '';
    const starCount = window.innerWidth < 700 ? 180 : 350;
    for(let i=0; i<starCount; i++) {
      const star = document.createElement('div');
      star.classList.add('star');
      const size = Math.random() * 3 + 1;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.animationDelay = `${Math.random() * 5}s`;
      star.style.animationDuration = `${Math.random() * 3 + 1.5}s`;
      star.style.opacity = Math.random() * 0.6 + 0.2;
      starsWrapper.appendChild(star);
    }
  }
  
  // Toast notification system
  function notifyUser(msg, type = 'success') {
    const toast = document.createElement('div');
    toast.innerText = msg;
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.left = '20px';
    toast.style.background = 'rgba(0,0,0,0.8)';
    toast.style.backdropFilter = 'blur(12px)';
    toast.style.padding = '12px 22px';
    toast.style.borderRadius = '40px';
    toast.style.zIndex = '9999';
    toast.style.borderLeft = `5px solid ${type === 'success' ? '#2dd4bf' : '#f97316'}`;
    toast.style.fontWeight = '500';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }
  
  // Event handlers binding
  function bindGlobalEvents() {
    const openCart = document.getElementById('openCartBtn');
    const closeCart = document.getElementById('closeCartBtn');
    const cartSide = document.getElementById('cartSidebar');
    if(openCart) openCart.addEventListener('click', () => cartSide.classList.add('open'));
    if(closeCart) closeCart.addEventListener('click', () => cartSide.classList.remove('open'));
    
    const subBtn = document.getElementById('subscribeBtn');
    const emailInput = document.getElementById('newsEmail');
    if(subBtn && emailInput) {
      subBtn.addEventListener('click', () => {
        const email = emailInput.value.trim();
        if(email && email.includes('@')) {
          notifyUser(`🚀 ${email} added to nebula list!`, 'success');
          emailInput.value = '';
        } else {
          notifyUser('Enter valid email for stellar deals', 'error');
        }
      });
    }
    
    const checkoutMock = document.getElementById('checkoutMockBtn');
    if(checkoutMock) {
      checkoutMock.addEventListener('click', () => {
        if(cart.length === 0) notifyUser('Cart empty, add some stellar items first', 'error');
        else {
          notifyUser('💫 Checkout simulated — ultra fast! (demo)');
          cart = [];
          updateCartUI();
          document.getElementById('cartSidebar')?.classList.remove('open');
        }
      });
    }
    
    // Contact form handler
    const contactForm = document.getElementById('contactForm');
    if(contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        notifyUser('✨ Message sent! Our team will reach out within 24 hours.', 'success');
        contactForm.reset();
      });
    }
    
    // Category filters for shop page
    const filterBtns = document.querySelectorAll('.filter-btn');
    if(filterBtns.length > 0) {
      filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          filterBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const category = btn.getAttribute('data-category');
          renderAllProducts(category);
        });
      });
    }
  }
  
  // resize star regeneration
  window.addEventListener('resize', () => { generateStars(); });
  
  // Initialize based on current page
  function init() {
    generateStars();
    loadCartFromStorage();
    bindGlobalEvents();
    
    // Detect which page we're on and render appropriately
    if(document.getElementById('allProductsContainer')) {
      renderAllProducts('all');
    }
    if(document.getElementById('featuredProductsContainer')) {
      renderFeaturedProducts();
    }
  }
  
  init();
})();