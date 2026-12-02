/**
 * AFOSTECH Marketplace - Standalone Commercialization & Ordering Engine
 */

const AppState = {
  projects: [],
  productOrders: [],
  activeTryProjectId: null,
  activeTryTier: 'single',
  activeTryQty: 1
};

document.addEventListener('DOMContentLoaded', () => {
  loadMarketplaceData();
  renderMarketplaceGrid();
  renderMarketplaceOrders();
  setupMarketplaceClosers();

  // Auto-open product if directed with ?product=<id>
  const params = new URLSearchParams(window.location.search);
  const targetProduct = params.get('product');
  if (targetProduct && AppState.projects.some(p => p.id === targetProduct)) {
    openTryProductModal(targetProduct);
  }
});

function loadMarketplaceData() {
  AppState.projects = JSON.parse(JSON.stringify((typeof MARKETPLACE_DATA !== 'undefined' && MARKETPLACE_DATA.products) || []));
  try {
    const savedOrders = localStorage.getItem('afostech_product_orders');
    if (savedOrders) {
      AppState.productOrders = JSON.parse(savedOrders);
    } else {
      AppState.productOrders = JSON.parse(JSON.stringify((typeof MARKETPLACE_DATA !== 'undefined' && MARKETPLACE_DATA.productOrders) || []));
    }
  } catch (e) {
    AppState.productOrders = JSON.parse(JSON.stringify((typeof MARKETPLACE_DATA !== 'undefined' && MARKETPLACE_DATA.productOrders) || []));
  }
}

function setupMarketplaceClosers() {
  document.querySelectorAll('.js-modal-close').forEach(btn => btn.addEventListener('click', closeModal));
  document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}

function closeModal() {
  document.querySelectorAll('.modal-backdrop.active').forEach(m => m.classList.remove('active'));
  document.body.style.overflow = '';
}

function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3600);
}

function renderMarketplaceGrid() {
  const grid = document.getElementById('marketplaceProductsGrid');
  if (!grid) return;

  grid.innerHTML = AppState.projects.map(p => {
    const comm = p.commercial || {};
    return `
      <article class="mkt-card">
        <img src="${p.image}" alt="${p.title}" class="mkt-card-img">
        <div class="mkt-card-body">
          <div style="font-size: 0.72rem; font-weight: 800; color: #059669; text-transform: uppercase; margin-bottom: 4px;">
            ${p.universityName} &bull; ${comm.originCountry || 'Kenya'}
          </div>
          <h3 style="font-size: 1.08rem; font-weight: 900; color: #0f172a; margin-bottom: 6px;">${p.title}</h3>
          <p style="font-size: 0.84rem; color: #64748b; line-height: 1.45; margin-bottom: 14px; flex: 1;">${p.tagline}</p>

          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; margin-bottom: 14px; font-size: 0.8rem;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Retail (${comm.singleUnit || 'Sample'}):</span>
              <strong style="color: #059669;">${comm.singlePriceFormatted || '$2.00'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>Export (${comm.wholesaleUnit || 'Wholesale'}):</span>
              <strong style="color: #0284c7;">${comm.wholesalePriceFormatted || '$40.00'}</strong>
            </div>
          </div>

          <button class="btn-try-product" onclick="openTryProductModal('${p.id}')">
            🛒 Try Product / Order Now
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function renderMarketplaceOrders() {
  const list = document.getElementById('marketplaceOrdersList');
  const totals = document.getElementById('marketplaceRevenueTotals');
  if (!list) return;

  if (totals) {
    const orgRev = AppState.productOrders.reduce((s, o) => s + (o.afostechRevenueUSD || 0), 0);
    const innRev = AppState.productOrders.reduce((s, o) => s + (o.studentPayoutUSD || 0), 0);
    totals.innerHTML = `
      <span style="background: #ecfdf5; border: 1px solid #a7f3d0; padding: 6px 12px; border-radius: 8px; font-size: 0.8rem; font-weight: 800; color: #065f46;">
        Innovators (85%): $${innRev.toFixed(2)}
      </span>
      <span style="background: #e0f2fe; border: 1px solid #bae6fd; padding: 6px 12px; border-radius: 8px; font-size: 0.8rem; font-weight: 800; color: #0369a1;">
        AFOSTECH (15%): $${orgRev.toFixed(2)}
      </span>
    `;
  }

  list.innerHTML = AppState.productOrders.map(o => `
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; border: 1px solid #e2e8f0; border-radius: 10px; margin-bottom: 8px; flex-wrap: wrap; gap: 10px;">
      <div>
        <strong style="color: #047857; font-family: monospace;">${o.id}</strong> &bull; <strong>${o.productName}</strong>
        <div style="font-size: 0.78rem; color: #64748b;">
          Buyer: ${o.buyerName} (${o.buyerCity}, ${o.buyerCountry}) &bull; ${o.quantity}x ${o.unitName} &bull; Total: $${Number(o.totalUSD || 0).toFixed(2)}
        </div>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 0.78rem; font-weight: 800; color: #0284c7;">${o.status}</span>
        <button class="btn-outline" style="padding: 4px 10px; font-size: 0.74rem;" onclick="cycleOrderStatus('${o.id}')">Advance Dispatch</button>
      </div>
    </div>
  `).join('') || '<p style="color: #64748b; font-size: 0.85rem;">No product orders recorded yet.</p>';
}

// ============================================================================
// TRY PRODUCT & COMMERCIAL SALES ENGINE
// ============================================================================

function openTryProductModal(projectId) {
  const project = AppState.projects.find(p => p.id === projectId);
  if (!project) return;

  AppState.activeTryProjectId = projectId;
  AppState.activeTryTier = 'single';
  AppState.activeTryQty = 1;

  // Set Modal Header
  const titleEl = document.getElementById('tryModalProductTitle');
  if (titleEl) titleEl.textContent = 'Try ' + project.title;

  const imgEl = document.getElementById('tryModalProductImg');
  if (imgEl) imgEl.src = project.image;

  const origin = (project.commercial && project.commercial.originCountry) ? project.commercial.originCountry : 'Kenya';
  const badgeEl = document.getElementById('tryModalOriginBadge');
  if (badgeEl) {
    badgeEl.innerHTML = 'Formulated by <strong>' + project.universityName + '</strong> Researchers &bull; 📍 Origin: <strong>' + origin + '</strong>';
  }

  // Set Unit details
  const comm = project.commercial || {
    singleUnit: 'Single Pack (150g)',
    singlePriceUSD: 2.00,
    singlePriceFormatted: '$2.00',
    wholesaleUnit: 'Wholesale Box (24 Units)',
    wholesalePriceUSD: 40.00,
    wholesalePriceFormatted: '$40.00',
    originCountry: 'Kenya',
    originCity: 'Nairobi',
    stockists: []
  };

  const singleNameEl = document.getElementById('trySingleUnitName');
  if (singleNameEl) singleNameEl.textContent = comm.singleUnit;

  const singlePriceEl = document.getElementById('trySingleUnitPrice');
  if (singlePriceEl) singlePriceEl.textContent = comm.singlePriceFormatted || ('$' + comm.singlePriceUSD.toFixed(2));

  const wholeNameEl = document.getElementById('tryWholesaleUnitName');
  if (wholeNameEl) wholeNameEl.textContent = comm.wholesaleUnit;

  const wholePriceEl = document.getElementById('tryWholesaleUnitPrice');
  if (wholePriceEl) wholePriceEl.textContent = comm.wholesalePriceFormatted || ('$' + comm.wholesalePriceUSD.toFixed(2));

  // Reset Quantity
  const qtyInput = document.getElementById('tryOrderQty');
  if (qtyInput) qtyInput.value = 1;

  // Set default buyer country
  const countrySelect = document.getElementById('tryBuyerCountry');
  if (countrySelect && !countrySelect.value) {
    countrySelect.value = comm.originCountry;
  }

  // Populate Stockists list
  renderStockistsList();

  // Reset tab to Order Online
  switchTryProductTab('order');

  // Trigger location change calculation
  onBuyerLocationChange();

  const modal = document.getElementById('tryProductModal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function switchTryProductTab(tab) {
  const btnOrder = document.getElementById('tryTabBtnOrder');
  const btnStockists = document.getElementById('tryTabBtnStockists');
  const contentOrder = document.getElementById('tryTabContentOrder');
  const contentStockists = document.getElementById('tryTabContentStockists');

  if (!btnOrder || !btnStockists || !contentOrder || !contentStockists) return;

  if (tab === 'order') {
    btnOrder.classList.add('active');
    btnStockists.classList.remove('active');
    contentOrder.style.display = 'block';
    contentStockists.style.display = 'none';
  } else {
    btnOrder.classList.remove('active');
    btnStockists.classList.add('active');
    contentOrder.style.display = 'none';
    contentStockists.style.display = 'block';
    renderStockistsList();
  }
}

function onBuyerLocationChange() {
  const project = AppState.projects.find(p => p.id === AppState.activeTryProjectId);
  if (!project) return;

  const comm = project.commercial || {
    originCountry: 'Kenya',
    singlePriceUSD: 2.00,
    wholesalePriceUSD: 40.00,
    wholesaleUnit: 'Wholesale Box'
  };

  const countrySelect = document.getElementById('tryBuyerCountry');
  if (!countrySelect) return;
  const buyerCountry = countrySelect.value;
  const isCrossBorder = buyerCountry.trim().toLowerCase() !== comm.originCountry.trim().toLowerCase();

  const alertBox = document.getElementById('tryCrossBorderAlert');
  const alertText = document.getElementById('tryCrossBorderAlertText');
  const tierCardSingle = document.getElementById('tierCardSingle');
  const radioSingle = document.getElementById('tryTierRadioSingle');
  const badgeSingle = document.getElementById('trySingleDomesticBadge');

  if (isCrossBorder) {
    // Cross-border order: MUST BE WHOLESALE
    if (alertBox) alertBox.style.display = 'flex';
    if (alertText) {
      alertText.innerHTML = 'The product is manufactured and dispatched from <strong>' + comm.originCountry + '</strong> (' + project.universityName + '), while your delivery destination is <strong>' + buyerCountry + '</strong>.<br>To ensure phytosanitary clearance and cross-border freight viability, <strong>the minimum purchase is the least wholesale unit: ' + comm.wholesaleUnit + '</strong>.<br>Retail sample packs are restricted to domestic dispatch only.';
    }
    
    // Disable single tier
    if (tierCardSingle) tierCardSingle.classList.add('disabled');
    if (radioSingle) radioSingle.disabled = true;
    if (badgeSingle) {
      badgeSingle.textContent = '⚠️ Domestic Only (Unavailable)';
      badgeSingle.style.color = '#dc2626';
    }

    // Auto switch to wholesale
    AppState.activeTryTier = 'wholesale';
    selectOrderTier('wholesale');
  } else {
    // Domestic order: both tiers available
    if (alertBox) alertBox.style.display = 'none';
    if (tierCardSingle) tierCardSingle.classList.remove('disabled');
    if (radioSingle) radioSingle.disabled = false;
    if (badgeSingle) {
      badgeSingle.textContent = '✓ Domestic Dispatch';
      badgeSingle.style.color = '#047857';
    }
  }

  calculateOrderPricing();
}

function selectOrderTier(tier) {
  const project = AppState.projects.find(p => p.id === AppState.activeTryProjectId);
  if (!project) return;
  const comm = project.commercial || { originCountry: 'Kenya' };
  const countrySelect = document.getElementById('tryBuyerCountry');
  const buyerCountry = countrySelect ? countrySelect.value : 'Kenya';
  const isCrossBorder = buyerCountry.trim().toLowerCase() !== comm.originCountry.trim().toLowerCase();

  if (tier === 'single' && isCrossBorder) {
    showToast('Cross-border orders require the minimum wholesale unit due to international freight regulations.');
    return;
  }

  AppState.activeTryTier = tier;
  const cardSingle = document.getElementById('tierCardSingle');
  const cardWholesale = document.getElementById('tierCardWholesale');
  const radioSingle = document.getElementById('tryTierRadioSingle');
  const radioWholesale = document.getElementById('tryTierRadioWholesale');

  if (tier === 'single') {
    if (cardSingle) cardSingle.classList.add('selected');
    if (cardWholesale) cardWholesale.classList.remove('selected');
    if (radioSingle) radioSingle.checked = true;
    const qtyLabel = document.getElementById('tryQtyLabel');
    if (qtyLabel) qtyLabel.textContent = 'Number of Sample Packs:';
    const qtySubtext = document.getElementById('tryQtySubtext');
    if (qtySubtext) qtySubtext.textContent = 'Min. 1 pack (Domestic courier)';
  } else {
    if (cardSingle) cardSingle.classList.remove('selected');
    if (cardWholesale) cardWholesale.classList.add('selected');
    if (radioWholesale) radioWholesale.checked = true;
    const qtyLabel = document.getElementById('tryQtyLabel');
    if (qtyLabel) qtyLabel.textContent = 'Number of Wholesale Units:';
    const qtySubtext = document.getElementById('tryQtySubtext');
    if (qtySubtext) qtySubtext.textContent = 'Min. 1 wholesale unit (' + (comm.wholesaleUnit || 'Carton/Bale') + ')';
  }

  calculateOrderPricing();
}

function updateOrderQuantity(delta) {
  let qty = AppState.activeTryQty + delta;
  if (qty < 1) qty = 1;
  if (qty > 50) qty = 50;
  AppState.activeTryQty = qty;
  const qtyInput = document.getElementById('tryOrderQty');
  if (qtyInput) qtyInput.value = qty;
  calculateOrderPricing();
}

function calculateOrderPricing() {
  const project = AppState.projects.find(p => p.id === AppState.activeTryProjectId);
  if (!project) return;

  const comm = project.commercial || {
    singlePriceUSD: 2.00,
    wholesalePriceUSD: 40.00,
    originCountry: 'Kenya',
    wholesaleUnit: 'Wholesale Box',
    singleUnit: 'Sample Pack'
  };

  const countrySelect = document.getElementById('tryBuyerCountry');
  const buyerCountry = countrySelect ? countrySelect.value : 'Kenya';
  const isCrossBorder = buyerCountry.trim().toLowerCase() !== comm.originCountry.trim().toLowerCase();
  const qty = AppState.activeTryQty || 1;

  let unitPrice = AppState.activeTryTier === 'wholesale' ? comm.wholesalePriceUSD : comm.singlePriceUSD;
  let subtotal = unitPrice * qty;
  
  // Shipping calculation:
  // Domestic: $2.50 base
  // Cross-Border: $14.50 base freight + $3.00 per additional unit
  let shippingFee = isCrossBorder ? (14.50 + (qty - 1) * 3.00) : 2.50;
  let total = subtotal + shippingFee;

  // AFOSTECH 15% / Student Innovators 85% Split of subtotal
  let orgShare = subtotal * 0.15;
  let studentShare = subtotal * 0.85;

  const tierName = AppState.activeTryTier === 'wholesale' ? (comm.wholesaleUnit || 'Wholesale Unit') : (comm.singleUnit || 'Sample Pack');

  const subLabel = document.getElementById('trySummaryItemLabel');
  if (subLabel) subLabel.textContent = 'Subtotal (' + qty + 'x ' + tierName + '):';

  const subVal = document.getElementById('trySummarySubtotal');
  if (subVal) subVal.textContent = '$' + subtotal.toFixed(2);
  
  const shipLabel = document.getElementById('trySummaryShippingLabel');
  if (shipLabel) shipLabel.textContent = isCrossBorder ? ('🌍 Cross-Border Air/Road Freight to ' + buyerCountry + ':') : ('🚚 Standard Domestic Courier (' + buyerCountry + '):');

  const shipVal = document.getElementById('trySummaryShipping');
  if (shipVal) shipVal.textContent = '$' + shippingFee.toFixed(2);
  
  const totVal = document.getElementById('trySummaryTotal');
  if (totVal) totVal.textContent = '$' + total.toFixed(2);

  const studentSplitVal = document.getElementById('trySplitStudent');
  if (studentSplitVal) studentSplitVal.textContent = '$' + studentShare.toFixed(2);

  const orgSplitVal = document.getElementById('trySplitOrg');
  if (orgSplitVal) orgSplitVal.textContent = '$' + orgShare.toFixed(2);
  
  const submitBtn = document.getElementById('trySubmitOrderBtn');
  if (submitBtn) submitBtn.innerHTML = '💳 Confirm Order &amp; Pay ($' + total.toFixed(2) + ') →';
}

function renderStockistsList() {
  const container = document.getElementById('tryStockistsList');
  if (!container) return;

  const project = AppState.projects.find(p => p.id === AppState.activeTryProjectId);
  if (!project) return;

  const comm = project.commercial;
  const stockists = (comm && comm.stockists) ? comm.stockists : [];
  const filterSelect = document.getElementById('tryStockistFilterCountry');
  const filterVal = filterSelect ? filterSelect.value : 'all';

  const filtered = filterVal === 'all' 
    ? stockists 
    : stockists.filter(s => s.country && s.country.toLowerCase() === filterVal.toLowerCase());

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="padding: 24px; text-align: center; background: #f8fafc; border-radius: 12px; border: 1.5px dashed #cbd5e1;">
        <span style="font-size: 2rem;">🏬</span>
        <h5 style="font-size: 1rem; font-weight: 800; color: var(--navy); margin: 6px 0;">No Physical Outlets in ${filterVal}</h5>
        <p style="font-size: 0.82rem; color: #64748b; max-width: 440px; margin: 0 auto 14px;">
          This prototype is currently stocked in <strong>${comm ? comm.originCountry : 'Kenya'}</strong> pilot stores. Please select <strong>🚚 Order Online & Ship to Me</strong> to receive the product via courier or cross-border freight.
        </p>
        <button class="btn-primary" style="font-size: 0.82rem; padding: 6px 16px;" onclick="switchTryProductTab('order')">
          Order Online Instead →
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(s => `
    <div class="stockist-card">
      <div class="stockist-meta">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
          <h5>${s.name}</h5>
          <span class="stockist-badge in-stock">${s.status || 'In Stock'}</span>
        </div>
        <p>📍 <strong>${s.address}</strong> (${s.city}, ${s.country})</p>
        <div class="stockist-hours">
          <span>🕒 ${s.hours}</span> &bull; 
          <span style="color: #0284c7; font-weight: 700;">📞 ${s.phone}</span>
        </div>
      </div>
      <div>
        <button class="btn-outline" style="padding: 6px 14px; font-size: 0.78rem; white-space: nowrap;" onclick="showToast('Directions & store contact for ' + '${s.name}' + ' sent to your device!')">
          🗺️ Get Directions
        </button>
      </div>
    </div>
  `).join('');
}

function handleTryProductOrderSubmit(e) {
  e.preventDefault();

  const project = AppState.projects.find(p => p.id === AppState.activeTryProjectId);
  if (!project) return;

  const comm = project.commercial || {
    singlePriceUSD: 2.00,
    wholesalePriceUSD: 40.00,
    originCountry: 'Kenya',
    wholesaleUnit: 'Wholesale Box',
    singleUnit: 'Sample Pack'
  };

  const buyerCountry = document.getElementById('tryBuyerCountry').value;
  const buyerCity = document.getElementById('tryBuyerCity').value.trim();
  const buyerAddress = document.getElementById('tryBuyerAddress').value.trim();
  const buyerName = document.getElementById('tryBuyerName').value.trim();
  const buyerEmail = document.getElementById('tryBuyerEmail').value.trim();
  const buyerPhone = document.getElementById('tryBuyerPhone').value.trim();

  const isCrossBorder = buyerCountry.trim().toLowerCase() !== comm.originCountry.trim().toLowerCase();
  const tier = AppState.activeTryTier;
  const qty = AppState.activeTryQty;

  const unitPrice = tier === 'wholesale' ? comm.wholesalePriceUSD : comm.singlePriceUSD;
  const subtotal = unitPrice * qty;
  const shippingFee = isCrossBorder ? (14.50 + (qty - 1) * 3.00) : 2.50;
  const total = subtotal + shippingFee;

  const studentPayout = subtotal * 0.85;
  const afostechRevenue = subtotal * 0.15;

  const paymentMethodInput = document.querySelector('input[name="paymentOption"]:checked');
  const paymentMethod = paymentMethodInput ? paymentMethodInput.value : 'M-Pesa / Mobile Money';

  const orderId = 'AFOST-ORD-2026-' + Math.floor(1000 + Math.random() * 9000);
  const now = new Date();
  const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);

  const newOrder = {
    id: orderId,
    date: dateStr,
    projectId: project.id,
    productName: project.title,
    universityName: project.universityName,
    buyerName,
    buyerEmail,
    buyerPhone,
    buyerCountry,
    buyerCity,
    buyerAddress,
    originCountry: comm.originCountry,
    isCrossBorder,
    tier,
    unitName: tier === 'wholesale' ? comm.wholesaleUnit : comm.singleUnit,
    quantity: qty,
    unitPriceUSD: unitPrice,
    subtotalUSD: subtotal,
    shippingFeeUSD: shippingFee,
    totalUSD: total,
    studentPayoutUSD: studentPayout,
    afostechRevenueUSD: afostechRevenue,
    paymentMethod,
    paymentRef: 'PAY-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
    status: 'Dispatched',
    courier: isCrossBorder 
      ? ('AFOSTECH Cross-Border Cargo (' + comm.originCountry + ' → ' + buyerCountry + ') Waybill: AF-XB-' + Math.floor(10000+Math.random()*90000)) 
      : ('AFOSTECH Inter-Campus Domestic Courier Waybill: AF-KE-' + Math.floor(10000+Math.random()*90000))
  };

  AppState.productOrders.unshift(newOrder);

  try {
    localStorage.setItem('afostech_product_orders', JSON.stringify(AppState.productOrders));
  } catch (err) {}

  // Close Try Product Modal
  const tryModal = document.getElementById('tryProductModal');
  if (tryModal) tryModal.classList.remove('active');

  // Open Order Confirmation Modal
  openOrderConfirmationModal(orderId);
}

function openOrderConfirmationModal(orderId) {
  const order = AppState.productOrders.find(o => o.id === orderId);
  if (!order) return;

  const modal = document.getElementById('orderConfirmationModal');
  const body = document.getElementById('orderConfirmationModalBody');
  if (!modal || !body) return;

  const isCross = order.isCrossBorder;

  body.innerHTML = `
    <div style="text-align: center; margin-bottom: 22px;">
      <div style="width: 56px; height: 56px; border-radius: 50%; background: #ecfdf5; color: #059669; font-size: 2rem; display: inline-flex; align-items: center; justify-content: center; border: 2px solid #a7f3d0; margin-bottom: 8px;">
        ✓
      </div>
      <h3 style="font-size: 1.35rem; font-weight: 900; color: var(--navy); margin-bottom: 4px;">Commercial Consignment Booked!</h3>
      <p style="font-size: 0.85rem; color: #64748b;">
        Official Order Reference: <strong style="font-family: monospace; color: #047857;">${order.id}</strong> &bull; Paid via ${order.paymentMethod}
      </p>
    </div>

    <!-- Order Tracking Timeline -->
    <div style="background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 18px; margin-bottom: 20px;">
      <div style="font-size: 0.8rem; font-weight: 800; color: var(--navy); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px;">
        🚚 Live Consignment Tracking
      </div>
      <div style="display: flex; justify-content: space-between; position: relative;">
        <div style="text-align: center; flex: 1;">
          <div style="width: 24px; height: 24px; border-radius: 50%; background: #059669; color: white; font-size: 0.72rem; display: inline-flex; align-items: center; justify-content: center; font-weight: 900;">✓</div>
          <div style="font-size: 0.72rem; font-weight: 800; color: #059669; margin-top: 4px;">Payment Cleared</div>
        </div>
        <div style="text-align: center; flex: 1;">
          <div style="width: 24px; height: 24px; border-radius: 50%; background: #059669; color: white; font-size: 0.72rem; display: inline-flex; align-items: center; justify-content: center; font-weight: 900;">✓</div>
          <div style="font-size: 0.72rem; font-weight: 800; color: #059669; margin-top: 4px;">Lab QC &amp; Pack</div>
        </div>
        <div style="text-align: center; flex: 1;">
          <div style="width: 24px; height: 24px; border-radius: 50%; background: #0284c7; color: white; font-size: 0.72rem; display: inline-flex; align-items: center; justify-content: center; font-weight: 900;">⚡</div>
          <div style="font-size: 0.72rem; font-weight: 800; color: #0284c7; margin-top: 4px;">${isCross ? 'Cross-Border Freight' : 'Courier Dispatched'}</div>
        </div>
        <div style="text-align: center; flex: 1;">
          <div style="width: 24px; height: 24px; border-radius: 50%; background: #e2e8f0; color: #64748b; font-size: 0.72rem; display: inline-flex; align-items: center; justify-content: center; font-weight: 900;">○</div>
          <div style="font-size: 0.72rem; font-weight: 700; color: #64748b; margin-top: 4px;">Delivered</div>
        </div>
      </div>
      <div style="margin-top: 14px; padding: 10px; background: white; border-radius: 8px; border: 1px solid #cbd5e1; font-size: 0.78rem; color: #334155;">
        <strong>Courier Logistics:</strong> ${order.courier}<br>
        <strong>Estimated Transit:</strong> ${isCross ? '3 - 5 Business Days (Air Freight / Regional Border Hub)' : '1 - 2 Business Days (Campus Express)'}
      </div>
    </div>

    <!-- Consignment Details -->
    <div style="border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
      <h5 style="font-size: 0.88rem; font-weight: 900; color: var(--navy); margin-bottom: 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px;">
        📦 Consignment Waybill &amp; Buyer Details
      </h5>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.82rem; margin-bottom: 12px;">
        <div>
          <span style="color: #64748b;">Consignee / Buyer:</span><br>
          <strong>${order.buyerName}</strong> (${order.buyerPhone})<br>
          <span style="color: #64748b;">Destination:</span> ${order.buyerAddress}, ${order.buyerCity}, <strong>${order.buyerCountry}</strong>
        </div>
        <div>
          <span style="color: #64748b;">Originating Campus Pilot Lab:</span><br>
          <strong>${order.universityName}</strong> (${order.originCountry})<br>
          <span style="color: #64748b;">Order Classification:</span> 
          <span style="font-weight: 800; color: ${isCross ? '#b45309' : '#047857'};">
            ${isCross ? '🌍 Cross-Border Wholesale Export' : '🚚 Domestic Retail / Bulk'}
          </span>
        </div>
      </div>

      <div style="background: #f8fafc; border-radius: 8px; padding: 10px 14px; font-size: 0.82rem;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
          <span>Item: <strong>${order.productName}</strong> (${order.quantity}x ${order.unitName})</span>
          <strong>$${order.subtotalUSD.toFixed(2)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
          <span>Freight Logistics &amp; Phytosanitary Clearance:</span>
          <strong>$${order.shippingFeeUSD.toFixed(2)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 0.95rem; font-weight: 900; border-top: 1px dashed #cbd5e1; padding-top: 6px; color: #059669;">
          <span>Total Paid:</span>
          <span>$${order.totalUSD.toFixed(2)}</span>
        </div>
      </div>
    </div>

    <!-- Official AFOSTECH Institutional Revenue Transparency -->
    <div style="background: linear-gradient(135deg, #f0fdf4, #ecfdf5); border: 1.5px solid #a7f3d0; border-radius: 12px; padding: 16px; margin-bottom: 22px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <h5 style="font-size: 0.85rem; font-weight: 900; color: #065f46;">
          🏛️ AFOSTECH Organization Revenue Disbursement
        </h5>
        <span style="font-size: 0.72rem; font-weight: 800; background: #059669; color: white; padding: 2px 8px; border-radius: 9999px;">Audited Allocation</span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 0.82rem;">
        <div style="background: white; border: 1px solid #a7f3d0; border-radius: 8px; padding: 10px;">
          <span style="color: #64748b;">Direct Student Innovator Payout (85%):</span>
          <div style="font-size: 1.15rem; font-weight: 900; color: #047857; margin-top: 2px;">
            $${order.studentPayoutUSD.toFixed(2)}
          </div>
          <p style="font-size: 0.72rem; color: #475569; margin-top: 2px;">Funds lab consumables, packaging &amp; student founder equity.</p>
        </div>
        <div style="background: white; border: 1px solid #bae6fd; border-radius: 8px; padding: 10px;">
          <span style="color: #64748b;">AFOSTECH Commercialization Fund (15%):</span>
          <div style="font-size: 1.15rem; font-weight: 900; color: #0369a1; margin-top: 2px;">
            $${order.afostechRevenueUSD.toFixed(2)}
          </div>
          <p style="font-size: 0.72rem; color: #475569; margin-top: 2px;">Retained by the organization to organize hackathons &amp; patent grants.</p>
        </div>
      </div>
    </div>

    <div style="display: flex; justify-content: space-between; align-items: center;">
      <button class="btn-outline" style="font-size: 0.82rem; padding: 8px 16px;" onclick="showToast('Sales Receipt & Consignment Waybill #' + '${order.id}' + ' downloaded as PDF!')">
        🖨️ Download Official PDF Receipt
      </button>
      <button class="btn-primary" style="font-size: 0.85rem; padding: 8px 20px;" onclick="document.getElementById('orderConfirmationModal').classList.remove('active'); document.body.style.overflow = '';">
        ✓ Done &amp; Return to Catalog
      </button>
    </div>
  `;

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function cycleOrderStatus(orderId) {
  const order = AppState.productOrders.find(o => o.id === orderId);
  if (!order) return;

  const statuses = ['Processing in Lab', 'Dispatched', 'Cross-Border Transit', 'Out for Delivery', 'Delivered'];
  const currentIndex = statuses.indexOf(order.status);
  const nextStatus = statuses[(currentIndex + 1) % statuses.length];
  order.status = nextStatus;

  try {
    localStorage.setItem('afostech_product_orders', JSON.stringify(AppState.productOrders));
  } catch (err) {}

  renderMarketplaceOrders();
  showToast('Order #' + order.id + ' status updated to ' + nextStatus);
}


