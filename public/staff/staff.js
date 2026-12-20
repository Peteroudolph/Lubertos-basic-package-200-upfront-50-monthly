const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const esc = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const STATUS = {
  new: { label: 'New', next: 'preparing', action: 'Start order' },
  preparing: { label: 'Making', next: 'ready', action: 'Mark ready' },
  ready: { label: 'Ready', next: 'done', action: 'Picked up' },
  done: { label: 'Picked up' },
  cancelled: { label: 'Cancelled' }
};

const FILTERS = [
  { id: 'active', label: 'Active', test: (order) => ['new', 'preparing', 'ready'].includes(order.status) },
  { id: 'new', label: 'New', test: (order) => order.status === 'new' },
  { id: 'preparing', label: 'Making', test: (order) => order.status === 'preparing' },
  { id: 'ready', label: 'Ready', test: (order) => order.status === 'ready' },
  { id: 'done', label: 'Done', test: (order) => order.status === 'done' },
  { id: 'cancelled', label: 'Cancelled', test: (order) => order.status === 'cancelled' },
  { id: 'all', label: 'All', test: () => true }
];

const state = {
  orders: [],
  alerts: { email: false, text: false },
  filter: 'active',
  loading: false,
  busy: false,
  refreshTimer: null,
  signature: null,
  activeTab: 'orders',
  seoPages: [],
  seoLimits: { title: 60, description: 160, shareImage: 500 },
  seoDefaultShareImage: '/share/lubertos-share.jpg',
  seoLoaded: false,
  seoLoading: false
};

let toastTimer = null;

function money(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function showToast(message) {
  const toast = $('#staffToast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3200);
}

function showView(name) {
  $('#loadingView').hidden = name !== 'loading';
  $('#setupView').hidden = name !== 'setup';
  $('#loginView').hidden = name !== 'login';
  $('#adminView').hidden = name !== 'orders';
  $('#headerActions').hidden = name !== 'orders';
  if (name !== 'orders') stopRefreshTimer();
}

function stopRefreshTimer() {
  if (state.refreshTimer) {
    window.clearInterval(state.refreshTimer);
    state.refreshTimer = null;
  }
}

function handleSessionExpired(message = 'Your session ended. Sign in again.') {
  stopRefreshTimer();
  showView('login');
  setLoginError(message);
  const input = $('#staffKey');
  if (input) input.focus({ preventScroll: true });
}

function syncAdminTabUI() {
  const isSeo = state.activeTab === 'seo';
  const ordersView = $('#ordersView');
  const seoView = $('#seoView');
  if (ordersView) ordersView.hidden = isSeo;
  if (seoView) seoView.hidden = !isSeo;
  $$('#adminTabs [data-admin-tab]').forEach((button) => {
    const selected = button.dataset.adminTab === state.activeTab;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
    button.classList.toggle('is-active', selected);
  });
  const refresh = $('#refreshBtn');
  if (refresh) refresh.hidden = isSeo;
}

function switchAdminTab(tab, { focus = false } = {}) {
  if (tab !== 'orders' && tab !== 'seo') return;
  const changed = state.activeTab !== tab;
  state.activeTab = tab;
  syncAdminTabUI();
  if (focus) {
    const button = $(`#adminTabs [data-admin-tab="${tab}"]`);
    if (button) button.focus({ preventScroll: true });
  }
  if (!changed) return;
  if (tab === 'seo') {
    stopRefreshTimer();
    loadSeoPages();
  } else if (!$('#adminView').hidden) {
    refreshOrders({ quiet: true }).then((ok) => {
      if (ok && state.activeTab === 'orders') startRefreshTimer();
    });
  }
}

function setLoginError(message) {
  const error = $('#loginError');
  const input = $('#staffKey');
  if (!message) {
    error.hidden = true;
    error.textContent = '';
    if (input) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
    return;
  }
  error.textContent = message;
  error.hidden = false;
  if (input) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', 'loginError');
  }
}

function startRefreshTimer() {
  stopRefreshTimer();
  state.refreshTimer = window.setInterval(() => {
    if (document.visibilityState === 'visible' && !$('#adminView').hidden && state.activeTab === 'orders' && !state.busy) {
      refreshOrders({ quiet: true });
    }
  }, 20000);
}

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

function parsePickupTime(value) {
  const match = String(value || '').match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === 'PM') hour += 12;
  return hour * 60 + Number(match[2]);
}

function pickupSortKey(order) {
  const [year, month, day] = order.pickupDate.split('-').map(Number);
  return Date.UTC(year, month - 1, day) / 60000 + parsePickupTime(order.pickupTime);
}

function sortOrders(orders) {
  const isFinished = (order) => order.status === 'done' || order.status === 'cancelled';
  return [...orders].sort((a, b) => {
    const aFinished = isFinished(a);
    const bFinished = isFinished(b);
    if (aFinished !== bFinished) return aFinished ? 1 : -1;
    if (!aFinished) {
      return pickupSortKey(a) - pickupSortKey(b) || new Date(a.createdAt) - new Date(b.createdAt);
    }
    return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
  });
}

function formatPickupDate(dateStr) {
  const [year, month, day] = String(dateStr).split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  });
}

function formatPlacedTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-US', {
    timeZone: 'America/New_York',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

function alertMeta(order) {
  switch (order.alertStatus) {
    case 'sent':
      return { label: 'Alert sent', className: 'alert-pill--sent' };
    case 'partial':
      return { label: 'Alert partly sent', className: 'alert-pill--partial' };
    case 'failed':
      return { label: 'Alert failed', className: 'alert-pill--failed' };
    case 'pending':
      return { label: 'Sending alert…', className: 'alert-pill--pending' };
    default:
      return { label: 'Alerts off', className: '' };
  }
}

function renderAlerts() {
  const card = $('#alertsCard');
  const summary = $('#alertsSummary');
  const detail = $('#alertsDetail');
  if (!card || !summary || !detail) return;
  const { email, text } = state.alerts;
  card.classList.remove('alerts-card--on', 'alerts-card--off');
  if (!email && !text) {
    card.classList.add('alerts-card--off');
    summary.textContent = 'Alerts are off';
    detail.textContent = 'New orders show here when this page refreshes. Add Resend or Twilio secrets to turn alerts on.';
    return;
  }
  card.classList.add('alerts-card--on');
  if (email && text) summary.textContent = 'Email and text alerts are on';
  else if (email) summary.textContent = 'Email alerts are on';
  else summary.textContent = 'Text alerts are on';
  detail.textContent = 'New orders alert the bakery right away. This list also refreshes every 20 seconds.';
}

function syncFilterCue() {
  const tabs = $('#filterTabs');
  if (!tabs) return;
  const max = tabs.scrollWidth - tabs.clientWidth;
  tabs.classList.toggle('is-overflowing', max > 1 && tabs.scrollLeft < max - 1);
}

function revealFilterTab(tab) {
  const tabs = $('#filterTabs');
  if (!tabs || !tab) return;
  const wrap = tabs.getBoundingClientRect();
  const rect = tab.getBoundingClientRect();
  const pad = 12;
  if (rect.left < wrap.left + pad) tabs.scrollLeft += rect.left - wrap.left - pad;
  else if (rect.right > wrap.right - pad) tabs.scrollLeft += rect.right - wrap.right + pad;
  syncFilterCue();
}

function renderFilters() {
  const tabs = $('#filterTabs');
  if (!tabs) return;
  const visibleFilters = FILTERS.filter(
    (filter) => filter.id !== 'cancelled' || state.orders.some((order) => order.status === 'cancelled')
  );
  if (state.filter === 'cancelled' && !visibleFilters.some((filter) => filter.id === 'cancelled')) {
    state.filter = 'active';
  }
  const scrollLeft = tabs.scrollLeft;
  tabs.innerHTML = visibleFilters.map((filter) => {
    const count = state.orders.filter(filter.test).length;
    const selected = filter.id === state.filter;
    return `<button
      class="filter-tab"
      type="button"
      role="tab"
      data-filter="${filter.id}"
      aria-selected="${selected}"
      tabindex="${selected ? '0' : '-1'}"
    >${esc(filter.label)} <span class="tab-count">${count}</span></button>`;
  }).join('');
  tabs.scrollLeft = scrollLeft;
  syncFilterCue();
}

function orderCardHtml(order) {
  const status = STATUS[order.status] || STATUS.new;
  const alert = alertMeta(order);
  const items = (order.items || [])
    .map((item) => {
      const lineTotal = item.lineTotal == null ? 'Ask for price' : money(item.lineTotal);
      return `<li>
        <span><strong>${esc(item.qty)} ×</strong> ${esc(item.name)}</span>
        <span class="order-item-price">${lineTotal}</span>
      </li>`;
    })
    .join('');
  const dialable = String(order.customerPhone || '').replace(/[^\d+]/g, '');
  const subtotalLabel = order.pricedQty > 0 ? money(order.subtotal) : 'Ask for price';
  const actions = [];
  if (status.next) {
    actions.push(
      `<button class="button button--primary" type="button" data-action="status" data-id="${esc(order.id)}" data-status="${status.next}">${esc(status.action)}</button>`
    );
  }
  if (order.status === 'new' || order.status === 'preparing') {
    actions.push(
      `<button class="button button--outline button--danger" type="button" data-action="status" data-id="${esc(order.id)}" data-status="cancelled">Cancel</button>`
    );
  }
  const alertNote =
    (order.alertStatus === 'failed' || order.alertStatus === 'partial') && order.alertDetail
      ? `<p class="order-alert-detail">${esc(order.alertDetail)}</p>`
      : '';
  return `<article class="order-card order-card--${esc(order.status)}">
    <div class="order-card__head">
      <h3 class="order-number">${esc(order.number)}</h3>
      <span class="status-pill status-pill--${esc(order.status)}">${esc(status.label)}</span>
    </div>
    <div class="order-pickup">
      <span>Pickup</span>
      <strong>${esc(formatPickupDate(order.pickupDate))} at ${esc(order.pickupTime)}</strong>
    </div>
    <div class="order-customer">
      <strong>${esc(order.customerName)}</strong>
      <a href="tel:${esc(dialable)}">${esc(order.customerPhone)}</a>
    </div>
    ${
      order.notes
        ? `<div class="order-notes"><strong>Notes</strong>${esc(order.notes)}</div>`
        : ''
    }
    <ul class="order-items">${items}</ul>
    <div class="order-card__foot">
      <div class="order-total">
        <span>Subtotal${order.askQty > 0 ? ' (priced items)' : ''}</span>
        <strong>${esc(subtotalLabel)}</strong>
      </div>
      ${
        order.askQty > 0
          ? `<p class="order-ask-note">${order.askQty} ${
              order.askQty === 1 ? 'item is' : 'items are'
            } marked “Ask for price”. Confirm at pickup.</p>`
          : ''
      }
      <div class="order-meta">
        <span class="alert-pill ${alert.className}" title="${esc(order.alertDetail || '')}">${esc(alert.label)}</span>
        <span>Placed ${esc(formatPlacedTime(order.createdAt))}</span>
      </div>
      ${alertNote}
      ${actions.length ? `<div class="order-actions">${actions.join('')}</div>` : ''}
    </div>
  </article>`;
}

function renderOrders() {
  const list = $('#ordersList');
  if (!list) return;
  const filter = FILTERS.find((item) => item.id === state.filter) || FILTERS[0];
  const visible = sortOrders(state.orders.filter(filter.test));
  if (visible.length === 0) {
    const message =
      state.orders.length === 0
        ? ['No pickup orders yet.', 'New customer orders will show up here.']
        : filter.id === 'active'
          ? ['No active pickup orders right now.', 'Switch to Done or All to see older orders.']
          : ['No orders in this view.', 'Pick another tab to see more orders.'];
    list.innerHTML = `<div class="staff-card empty-orders"><h3>${esc(message[0])}</h3><p>${esc(message[1])}</p></div>`;
    return;
  }
  list.innerHTML = visible.map(orderCardHtml).join('');
}

async function refreshOrders({ quiet = false } = {}) {
  if (state.loading) return false;
  state.loading = true;
  try {
    const response = await fetch('/api/staff/orders', {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    if (response.status === 401) {
      handleSessionExpired();
      return false;
    }
    const data = await readJson(response);
    if (response.status === 503) {
      if (/not set up/i.test(data.error || '')) {
        stopRefreshTimer();
        showView('setup');
        return false;
      }
      throw new Error(data.error || 'The orders list is not available right now.');
    }
    if (!response.ok) throw new Error(data.error || 'Could not load orders.');
    const orders = Array.isArray(data.orders) ? data.orders : [];
    const alerts = data.alerts || state.alerts;
    const signature = JSON.stringify({ orders, alerts });
    const changed = signature !== state.signature;
    state.orders = orders;
    state.alerts = alerts;
    state.signature = signature;
    if (changed || !quiet) {
      const filterTabs = $('#filterTabs');
      const hadFilterFocus = Boolean(filterTabs && filterTabs.contains(document.activeElement));
      renderAlerts();
      renderFilters();
      renderOrders();
      if (hadFilterFocus) {
        const selected = $(`#filterTabs [data-filter="${state.filter}"]`);
        if (selected) {
          selected.focus({ preventScroll: true });
          revealFilterTab(selected);
        }
      }
    }
    const updated = new Date(data.serverTime || Date.now());
    $('#updatedAt').textContent = `Updated ${updated.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'America/New_York'
    })}. Auto-refreshes every 20 seconds.`;
    return true;
  } catch (error) {
    const raw = error && error.message ? error.message : '';
    const message = raw && !/failed to fetch|networkerror|load failed/i.test(raw)
      ? raw
      : 'Could not load orders. Check your connection and try again.';
    showToast(message);
    return false;
  } finally {
    state.loading = false;
  }
}

async function showOrders({ firstLoad = false } = {}) {
  state.activeTab = 'orders';
  showView('orders');
  syncAdminTabUI();
  if (firstLoad) $('#updatedAt').textContent = 'Loading orders…';
  const loaded = await refreshOrders({ quiet: !firstLoad });
  if (!loaded) {
    if (firstLoad && !$('#ordersView').hidden) $('#updatedAt').textContent = 'Could not load orders.';
    return;
  }
  startRefreshTimer();
  if (firstLoad) {
    const activeTab = $(`#filterTabs [data-filter="${state.filter}"]`);
    if (activeTab) activeTab.focus({ preventScroll: true });
  }
}

async function handleLogin(event) {
  event.preventDefault();
  setLoginError('');
  const input = $('#staffKey');
  const button = $('#loginBtn');
  const accessKey = input.value;
  if (!accessKey) {
    setLoginError('Enter the staff passcode.');
    input.focus();
    return;
  }
  button.disabled = true;
  const original = button.textContent;
  button.textContent = 'Signing in…';
  try {
    const response = await fetch('/api/staff/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ accessKey })
    });
    const data = await readJson(response);
    if (!response.ok) {
      if (response.status === 503) {
        showView('setup');
        return;
      }
      setLoginError(data.error || 'That passcode is not correct.');
      input.select();
      return;
    }
    input.value = '';
    await showOrders({ firstLoad: true });
  } catch {
    setLoginError('Could not sign in. Check your connection and try again.');
  } finally {
    button.disabled = false;
    button.textContent = original;
  }
}

async function updateStatus(id, nextStatus) {
  if (state.busy) return;
  if (nextStatus === 'cancelled' && !window.confirm('Cancel this order? This cannot be undone.')) return;
  state.busy = true;
  $$('#ordersList [data-action="status"]').forEach((button) => {
    button.disabled = true;
  });
  try {
    const response = await fetch(`/api/staff/orders/${encodeURIComponent(id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    });
    if (response.status === 401) {
      handleSessionExpired();
      return;
    }
    const data = await readJson(response);
    if (!response.ok) throw new Error(data.error || 'Could not update this order.');
    const messages = {
      preparing: 'Order marked as in progress.',
      ready: 'Order marked ready for pickup.',
      done: 'Order marked picked up.',
      cancelled: 'Order cancelled.'
    };
    showToast(messages[nextStatus] || 'Order updated.');
    await refreshOrders({ quiet: true });
    const nextAction = $(`#ordersList [data-action="status"][data-id="${id}"]`);
    const activeTab = $('#filterTabs .filter-tab[aria-selected="true"]');
    const target = nextAction || activeTab || $('#refreshBtn');
    if (target) target.focus({ preventScroll: true });
  } catch (error) {
    showToast(error.message || 'Could not update this order. Try again.');
  } finally {
    state.busy = false;
    $$('#ordersList [data-action="status"]').forEach((button) => {
      button.disabled = false;
    });
  }
}

async function signOut() {
  try {
    await fetch('/api/staff/logout', { method: 'POST', headers: { Accept: 'application/json' } });
  } catch {
    /* Clear the page view even if the sign-out request cannot reach the server. */
  }
  stopRefreshTimer();
  state.orders = [];
  state.filter = 'active';
  state.signature = null;
  state.activeTab = 'orders';
  state.seoPages = [];
  state.seoLoaded = false;
  state.seoLoading = false;
  setLoginError('');
  showView('login');
  const input = $('#staffKey');
  if (input) input.focus();
}

async function checkSession() {
  try {
    const response = await fetch('/api/staff/session', {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    const data = await readJson(response);
    if (!response.ok) throw new Error(data.error || 'Could not check access.');
    state.alerts = data.alerts || state.alerts;
    if (!data.configured) {
      showView('setup');
      return;
    }
    if (data.authenticated) {
      await showOrders({ firstLoad: true });
      return;
    }
    showView('login');
    const input = $('#staffKey');
    if (input) input.focus();
  } catch {
    showView('login');
    setLoginError('Could not check access. Check your connection and reload.');
  }
}

/* --------------------------------------------------------------------------
   SEO settings
   -------------------------------------------------------------------------- */
function seoPreviewSrc(page, value) {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (raw && raw.startsWith('/') && !raw.startsWith('//')) return raw;
  if (raw && /^https:\/\//i.test(raw)) return raw;
  return page.defaultShareImage || state.seoDefaultShareImage;
}

function seoCardHtml(page) {
  const key = esc(page.key);
  const titleMax = state.seoLimits.title;
  const descriptionMax = state.seoLimits.description;
  const imageMax = state.seoLimits.shareImage;
  const previewSrc = esc(seoPreviewSrc(page, page.shareImage));
  return `<article class="seo-card" data-seo-card="${key}">
    <div class="seo-card__head">
      <div>
        <h3>${esc(page.name)}</h3>
        <p class="seo-path"><code>${esc(page.path)}</code></p>
      </div>
      <span class="seo-group-tag">${esc(page.group || 'Website page')}</span>
    </div>
    <form class="seo-form" data-seo-form="${key}" novalidate>
      <div class="seo-field">
        <div class="seo-label-row">
          <label for="seoTitle-${key}">Page title</label>
          <span class="seo-count" data-seo-count="title-${key}">${page.title.length} / ${titleMax}</span>
        </div>
        <input id="seoTitle-${key}" name="title" type="text" value="${esc(page.title)}" maxlength="${titleMax}" autocomplete="off" required />
        <p class="seo-help">Shows in the browser tab and in search results. Keep it under ${titleMax} characters.</p>
      </div>
      <div class="seo-field">
        <div class="seo-label-row">
          <label for="seoDescription-${key}">Meta description</label>
          <span class="seo-count" data-seo-count="description-${key}">${page.description.length} / ${descriptionMax}</span>
        </div>
        <textarea id="seoDescription-${key}" name="description" rows="3" maxlength="${descriptionMax}" required>${esc(page.description)}</textarea>
        <p class="seo-help">Shows under the page title in search results. Keep it under ${descriptionMax} characters.</p>
      </div>
      <div class="seo-field">
        <div class="seo-label-row">
          <label for="seoImage-${key}">Share image URL or path</label>
          <span class="seo-count" data-seo-count="shareImage-${key}">${page.shareImage.length} / ${imageMax}</span>
        </div>
        <input id="seoImage-${key}" name="shareImage" type="text" value="${esc(page.shareImage)}" maxlength="${imageMax}" placeholder="${esc(page.defaultShareImage || state.seoDefaultShareImage)}" autocomplete="off" inputmode="url" />
        <p class="seo-help">Use an https:// image link or a site path such as /share/lubertos-share.jpg. Use a 1200 by 630 image. Leave blank to use the default share image.</p>
        <div class="seo-share-preview">
          <img data-seo-preview="${key}" src="${previewSrc}" width="1200" height="630" loading="lazy" alt="Share image preview for ${esc(page.name)}." />
          <div class="seo-share-preview__copy">
            <span class="seo-share-preview__label">Share preview</span>
            <strong data-seo-preview-title="${key}">${esc(page.title)}</strong>
            <span data-seo-preview-description="${key}">${esc(page.description)}</span>
          </div>
        </div>
      </div>
      <p class="staff-error seo-error" data-seo-error="${key}" role="alert" hidden></p>
      <div class="seo-actions">
        <button class="button button--primary" type="submit">Save SEO</button>
        <button class="button button--ghost" type="button" data-seo-reset="${key}">Use defaults</button>
        <span class="seo-saved" data-seo-saved="${key}" role="status"></span>
      </div>
    </form>
  </article>`;
}

function renderSeoPages() {
  const list = $('#seoList');
  if (!list) return;
  if (!state.seoPages.length) {
    list.innerHTML = '<div class="staff-card seo-state"><h3>No pages to edit.</h3><p>Reload this page and try again.</p></div>';
    return;
  }
  list.innerHTML = state.seoPages.map(seoCardHtml).join('');
}

async function loadSeoPages({ force = false } = {}) {
  if (state.seoLoading) return;
  if (state.seoLoaded && !force) return;
  const list = $('#seoList');
  state.seoLoading = true;
  if (list) {
    list.innerHTML = '<div class="staff-card seo-state"><h3>Loading SEO settings…</h3><p>This should take a moment.</p></div>';
  }
  try {
    const response = await fetch('/api/staff/seo', {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    if (response.status === 401) {
      handleSessionExpired();
      return;
    }
    const data = await readJson(response);
    if (response.status === 503 && /not set up/i.test(data.error || '')) {
      showView('setup');
      return;
    }
    if (!response.ok) throw new Error(data.error || 'Could not load SEO settings.');
    state.seoPages = Array.isArray(data.pages) ? data.pages : [];
    if (data.limits) state.seoLimits = { ...state.seoLimits, ...data.limits };
    if (data.defaultShareImage) state.seoDefaultShareImage = data.defaultShareImage;
    state.seoLoaded = true;
    renderSeoPages();
  } catch (error) {
    if (list) {
      list.innerHTML = `<div class="staff-card seo-state"><h3>SEO settings could not load.</h3><p>${esc(error.message || 'Check your connection and try again.')}</p><button class="button button--outline" type="button" data-seo-retry>Try again</button></div>`;
    }
  } finally {
    state.seoLoading = false;
  }
}

function updateSeoForm(form) {
  const key = form.dataset.seoForm;
  const page = state.seoPages.find((item) => item.key === key);
  if (!page) return;
  for (const name of ['title', 'description', 'shareImage']) {
    const field = form.elements[name];
    const counter = $(`[data-seo-count="${name}-${key}"]`, form);
    const max = state.seoLimits[name] || 0;
    if (field && counter) {
      counter.textContent = `${field.value.length} / ${max}`;
      counter.classList.toggle('is-over', field.value.length > max);
    }
  }
  const title = form.elements.title.value.trim() || page.defaultTitle;
  const description = form.elements.description.value.trim() || page.defaultDescription;
  const titleEl = $(`[data-seo-preview-title="${key}"]`, form);
  const descriptionEl = $(`[data-seo-preview-description="${key}"]`, form);
  const imageEl = $(`[data-seo-preview="${key}"]`, form);
  if (titleEl) titleEl.textContent = title;
  if (descriptionEl) descriptionEl.textContent = description;
  if (imageEl) imageEl.src = seoPreviewSrc(page, form.elements.shareImage.value);
}

function setSeoMessage(form, selector, message) {
  const element = $(selector, form);
  if (!element) return;
  element.textContent = message || '';
  element.hidden = !message;
}

async function saveSeoForm(form) {
  const key = form.dataset.seoForm;
  const page = state.seoPages.find((item) => item.key === key);
  if (!page) return;
  const errorSelector = `[data-seo-error="${key}"]`;
  const savedSelector = `[data-seo-saved="${key}"]`;
  const button = form.querySelector('button[type="submit"]');
  const title = form.elements.title.value.replace(/\s+/g, ' ').trim();
  const description = form.elements.description.value.replace(/\s+/g, ' ').trim();
  const shareImage = form.elements.shareImage.value.trim();
  setSeoMessage(form, errorSelector, '');
  setSeoMessage(form, savedSelector, '');
  if (!title) {
    setSeoMessage(form, errorSelector, 'Add a page title.');
    form.elements.title.focus();
    return;
  }
  if (title.length > state.seoLimits.title) {
    setSeoMessage(form, errorSelector, `Keep the title to ${state.seoLimits.title} characters or fewer.`);
    form.elements.title.focus();
    return;
  }
  if (!description) {
    setSeoMessage(form, errorSelector, 'Add a meta description.');
    form.elements.description.focus();
    return;
  }
  if (description.length > state.seoLimits.description) {
    setSeoMessage(form, errorSelector, `Keep the meta description to ${state.seoLimits.description} characters or fewer.`);
    form.elements.description.focus();
    return;
  }
  if (shareImage) {
    let valid = false;
    if (shareImage.startsWith('/') && !shareImage.startsWith('//') && !/[\s"'<>\\]/.test(shareImage)) {
      valid = true;
    } else {
      try {
        valid = new URL(shareImage).protocol === 'https:';
      } catch {
        valid = false;
      }
    }
    if (!valid) {
      setSeoMessage(form, errorSelector, 'Use an https:// image link or a site path that starts with /.');
      form.elements.shareImage.focus();
      return;
    }
  }
  if (form.dataset.saving === 'true') return;
  form.dataset.saving = 'true';
  const originalLabel = button ? button.textContent : 'Save SEO';
  if (button) {
    button.disabled = true;
    button.textContent = 'Saving…';
  }
  try {
    const response = await fetch('/api/staff/seo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ pageKey: key, title, description, shareImage })
    });
    if (response.status === 401) {
      handleSessionExpired();
      return;
    }
    const data = await readJson(response);
    if (!response.ok) {
      setSeoMessage(form, errorSelector, data.error || 'Could not save SEO settings. Try again.');
      return;
    }
    const saved = data.page || { ...page, title, description, shareImage: shareImage || page.defaultShareImage };
    const index = state.seoPages.findIndex((item) => item.key === key);
    if (index !== -1) state.seoPages[index] = { ...page, ...saved };
    form.elements.title.value = saved.title;
    form.elements.description.value = saved.description;
    form.elements.shareImage.value = saved.shareImage;
    updateSeoForm(form);
    setSeoMessage(form, savedSelector, 'Saved. Live now.');
    showToast(`SEO saved for ${page.group ? `${page.group}: ` : ''}${page.name}.`);
  } catch {
    setSeoMessage(form, errorSelector, 'Could not save SEO settings. Check your connection and try again.');
  } finally {
    form.dataset.saving = 'false';
    if (button) {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  }
}

function resetSeoForm(form) {
  const key = form.dataset.seoForm;
  const page = state.seoPages.find((item) => item.key === key);
  if (!page) return;
  form.elements.title.value = page.defaultTitle;
  form.elements.description.value = page.defaultDescription;
  form.elements.shareImage.value = page.defaultShareImage;
  setSeoMessage(form, `[data-seo-error="${key}"]`, '');
  setSeoMessage(form, `[data-seo-saved="${key}"]`, 'Defaults loaded. Select Save SEO to apply.');
  updateSeoForm(form);
}

function initSeoSection() {
  const list = $('#seoList');
  if (!list) return;
  list.addEventListener('input', (event) => {
    const form = event.target.closest('form[data-seo-form]');
    if (!form) return;
    const key = form.dataset.seoForm;
    setSeoMessage(form, `[data-seo-error="${key}"]`, '');
    setSeoMessage(form, `[data-seo-saved="${key}"]`, '');
    updateSeoForm(form);
  });
  list.addEventListener('submit', (event) => {
    const form = event.target.closest('form[data-seo-form]');
    if (!form) return;
    event.preventDefault();
    saveSeoForm(form);
  });
  list.addEventListener('click', (event) => {
    if (event.target.closest('[data-seo-retry]')) {
      loadSeoPages({ force: true });
      return;
    }
    const reset = event.target.closest('[data-seo-reset]');
    if (!reset) return;
    const form = reset.closest('form[data-seo-form]');
    if (form) resetSeoForm(form);
  });
}

function initAdminTabs() {
  const tabs = $('#adminTabs');
  if (!tabs) return;
  tabs.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-admin-tab]');
    if (!tab) return;
    switchAdminTab(tab.dataset.adminTab);
  });
  tabs.addEventListener('keydown', (event) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const items = $$('#adminTabs [data-admin-tab]');
    const current = items.indexOf(document.activeElement);
    if (current === -1) return;
    event.preventDefault();
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % items.length;
    if (event.key === 'ArrowLeft') next = (current - 1 + items.length) % items.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = items.length - 1;
    switchAdminTab(items[next].dataset.adminTab, { focus: true });
  });
}

function init() {
  $('#loginForm').addEventListener('submit', handleLogin);
  $('#staffKey').addEventListener('input', () => setLoginError(''));
  $('#refreshBtn').addEventListener('click', async () => {
    const ok = await refreshOrders();
    if (ok) showToast('Orders refreshed.');
  });
  $('#signOutBtn').addEventListener('click', signOut);
  initAdminTabs();
  initSeoSection();

  $('#filterTabs').addEventListener('click', (event) => {
    const tab = event.target.closest('.filter-tab');
    if (!tab) return;
    state.filter = tab.dataset.filter;
    renderFilters();
    renderOrders();
    const nextTab = $(`#filterTabs [data-filter="${state.filter}"]`);
    if (nextTab) {
      nextTab.focus({ preventScroll: true });
      revealFilterTab(nextTab);
    }
  });

  $('#filterTabs').addEventListener('keydown', (event) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const tabs = $$('.filter-tab', $('#filterTabs'));
    const current = tabs.indexOf(document.activeElement);
    if (current === -1) return;
    event.preventDefault();
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    state.filter = tabs[next].dataset.filter;
    renderFilters();
    renderOrders();
    const nextTab = $(`#filterTabs [data-filter="${state.filter}"]`);
    if (nextTab) {
      nextTab.focus({ preventScroll: true });
      revealFilterTab(nextTab);
    }
  });

  $('#ordersList').addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="status"]');
    if (!button) return;
    updateStatus(button.dataset.id, button.dataset.status);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !$('#adminView').hidden && state.activeTab === 'orders' && !state.busy) {
      refreshOrders({ quiet: true });
    }
  });

  $('#filterTabs').addEventListener('scroll', syncFilterCue, { passive: true });
  window.addEventListener('resize', syncFilterCue);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncFilterCue).catch(() => {});
  }

  checkSession();
}

init();
