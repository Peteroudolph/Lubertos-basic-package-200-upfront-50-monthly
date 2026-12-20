import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/manrope';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './style.css';
import {
  BUSINESS,
  HOURS,
  DAY_NAMES,
  MENU_GROUPS,
  GALLERY,
  BAKERY_TABS,
  BAKERY_SPECIALS,
  BAKERY_PAGES,
  menuItemId
} from './data.js';

/* --------------------------------------------------------------------------
   Small helpers
   -------------------------------------------------------------------------- */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const pad2 = (value) => String(value).padStart(2, '0');
const esc = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const money = (value) => (value == null ? 'Ask for price' : `$${Number(value).toFixed(2)}`);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PLUS_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/* --------------------------------------------------------------------------
   Dates, hours & open status
   -------------------------------------------------------------------------- */
const easternFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  weekday: 'short',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});
const WEEKDAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function getEasternNow(date = new Date()) {
  const parts = {};
  for (const part of easternFormatter.formatToParts(date)) {
    if (part.type !== 'literal') parts[part.type] = part.value;
  }
  let hour = Number(parts.hour);
  if (hour === 24) hour = 0;
  return {
    weekday: WEEKDAY_INDEX[parts.weekday],
    minutes: hour * 60 + Number(parts.minute),
    dateStr: `${parts.year}-${parts.month}-${parts.day}`
  };
}

function parseDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}
function dateToStr(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}
function addDays(dateStr, days) {
  const date = parseDate(dateStr);
  date.setDate(date.getDate() + days);
  return dateToStr(date);
}
function formatDateLong(dateStr) {
  return parseDate(dateStr).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}
function formatDateShort(dateStr) {
  return parseDate(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
}
function formatMinutes(minutes) {
  const hour24 = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${pad2(mins)} ${suffix}`;
}

function getOpenState(now = getEasternNow()) {
  const today = HOURS[now.weekday];
  if (today && now.minutes >= today.open && now.minutes < today.close) {
    return {
      open: true,
      topbar: `Open now until ${formatMinutes(today.close)}`
    };
  }
  if (today && now.minutes < today.open) {
    return {
      open: false,
      topbar: `Closed until ${formatMinutes(today.open)}`
    };
  }
  for (let offset = 1; offset <= 7; offset += 1) {
    const day = (now.weekday + offset) % 7;
    if (HOURS[day]) {
      return {
        open: false,
        topbar: `Closed until ${DAY_NAMES[day]} at ${formatMinutes(HOURS[day].open)}`
      };
    }
  }
  return { open: false, topbar: 'Call for hours' };
}

function highlightTodayHours(now) {
  $$('#hoursList .hours-row').forEach((row) => {
    const isToday = Number(row.dataset.day) === now.weekday;
    row.classList.toggle('is-today', isToday);
    const dayCell = $('.hours-day', row);
    if (!dayCell) return;
    const existing = $('.today-tag', dayCell);
    if (isToday && !existing) {
      dayCell.insertAdjacentHTML('beforeend', ' <span class="today-tag">Today</span>');
    } else if (!isToday && existing) {
      existing.remove();
    }
  });
}

function updateOpenStatus() {
  const now = getEasternNow();
  const state = getOpenState(now);

  const topbar = $('#topbarStatus');
  if (topbar) {
    topbar.textContent = state.topbar;
    topbar.classList.toggle('is-open', state.open);
  }
  const heroHours = $('#heroHours');
  if (heroHours) heroHours.textContent = state.topbar;
  const visitStatus = $('#visitStatus');
  if (visitStatus) {
    visitStatus.hidden = false;
    visitStatus.classList.toggle('is-open', state.open);
  }
  const visitText = $('#visitStatusText');
  if (visitText) visitText.textContent = state.open ? 'Open now' : 'Closed now';

  highlightTodayHours(now);
}

/* --------------------------------------------------------------------------
   Menu data index & shared state
   -------------------------------------------------------------------------- */
const STORAGE_KEY = 'lubertos-order-v2';
const RECEIPT_KEY = 'lubertos-last-order-v1';

const MENU_INDEX = new Map();
const ALL_MENU_ITEMS = [];
const MENU_GROUP_INDEX = new Map();

MENU_GROUPS.forEach((group) => {
  const sections = group.sections.map((section) => ({
    ...section,
    entries: section.items.map((item) => {
      const id = menuItemId(item.name, item.price);
      const entry = {
        ...item,
        id,
        groupId: group.id,
        groupLabel: group.label,
        sectionTitle: section.title || group.label,
        searchText: [group.label, item.name, item.desc].filter(Boolean).join(' ').toLowerCase()
      };
      const existing = MENU_INDEX.get(id);
      if (existing) {
        // Popular repeats dishes from other categories. Use the category entry for search and labels.
        if (existing.groupId === 'popular' && group.id !== 'popular') {
          MENU_INDEX.set(id, entry);
          const index = ALL_MENU_ITEMS.findIndex((candidate) => candidate.id === id);
          if (index !== -1) ALL_MENU_ITEMS[index] = entry;
        }
        return entry;
      }
      MENU_INDEX.set(id, entry);
      ALL_MENU_ITEMS.push(entry);
      return entry;
    })
  }));
  MENU_GROUP_INDEX.set(group.id, { ...group, sections });
});

let state = {
  items: {},
  pickup: { name: '', phone: '', date: '', time: '', notes: '' }
};
let activeMenuGroup = 'popular';
let activeOrderGroup = 'popular';
let menuRenderVersion = 0;
let orderMenuRenderVersion = 0;
const MENU_RENDER_CHUNK = 4;
const MENU_SYNC_LIMIT = 6;
let lastOrder = null;
let placingOrder = false;
let checkoutRequestId = '';
const captchaState = {
  loaded: false,
  configPromise: null,
  scriptPromise: null,
  configured: false,
  siteKey: '',
  widgetId: null,
  token: ''
};

function addLabel(item, qty) {
  return qty > 0
    ? `Add another ${item.name} to your order (${qty} in your order)`
    : `Add ${item.name} to your order`;
}

function addTitle(item, qty) {
  return qty > 0 ? `${qty} in your order. Click to add another.` : 'Add to order';
}

/* --------------------------------------------------------------------------
   Menu rendering, search & category tabs
   -------------------------------------------------------------------------- */
function menuItemHtml(item, showWhere) {
  const qty = state.items[item.id] || 0;
  return `<article class="menu-item" data-item-id="${item.id}">
    <div class="menu-item__body">
      <div class="menu-item__head">
        <h4 class="menu-item__name">${esc(item.name)}</h4>
        <span class="menu-item__price${item.price == null ? ' is-ask' : ''}">${money(item.price)}</span>
      </div>
      ${item.desc ? `<p class="menu-item__desc">${esc(item.desc)}</p>` : ''}
      ${showWhere ? `<p class="menu-item__where">${esc(item.groupLabel)}, ${esc(item.sectionTitle)}</p>` : ''}
    </div>
    <button
      class="add-btn${qty > 0 ? ' is-added' : ''}"
      type="button"
      data-add="${item.id}"
      aria-label="${esc(addLabel(item, qty))}"
      title="${esc(addTitle(item, qty))}"
    >
      ${qty > 0 ? `<span aria-hidden="true">${qty}</span>` : PLUS_ICON}
    </button>
  </article>`;
}

function buildMenuFrames(list, sections) {
  list.innerHTML = sections
    .map(
      (section) => `<section class="menu-group" aria-label="${esc(section.label)}">${section.heading || ''}<div class="menu-grid"></div></section>`
    )
    .join('');
  const grids = $$('.menu-grid', list);
  const frames = [];
  let frame = [];
  let used = 0;
  const flush = () => {
    if (frame.length) {
      frames.push(frame);
      frame = [];
      used = 0;
    }
  };
  sections.forEach((section, index) => {
    const grid = grids[index];
    section.entries.forEach((item) => {
      if (used >= MENU_RENDER_CHUNK) flush();
      let part = frame.find((entry) => entry.grid === grid);
      if (!part) {
        part = { grid, items: [], showWhere: section.showWhere };
        frame.push(part);
      }
      part.items.push(item);
      used += 1;
    });
  });
  flush();
  return frames;
}

function insertMenuFrame(frame) {
  frame.forEach(({ grid, items, showWhere }) => {
    grid.insertAdjacentHTML('beforeend', items.map((item) => menuItemHtml(item, showWhere)).join(''));
  });
}

function syncMenuButtons(onlyId = null) {
  $$('.add-btn[data-add]').forEach((button) => {
    const id = button.dataset.add;
    if (onlyId && id !== onlyId) return;
    const item = MENU_INDEX.get(id);
    if (!item) return;
    const qty = state.items[item.id] || 0;
    button.classList.toggle('is-added', qty > 0);
    const nextIcon = qty > 0 ? `<span aria-hidden="true">${qty}</span>` : PLUS_ICON;
    if (button.dataset.qty !== String(qty)) {
      button.innerHTML = nextIcon;
      button.dataset.qty = String(qty);
    }
    button.setAttribute('aria-label', addLabel(item, qty));
    button.title = addTitle(item, qty);
  });
}

function renderMenuTabs() {
  const tabs = $('#menuTabs');
  if (!tabs) return;
  tabs.innerHTML = MENU_GROUPS.map(
    (group) => `<button
      class="menu-tab"
      type="button"
      role="tab"
      id="menu-tab-${group.id}"
      data-group="${group.id}"
      aria-controls="menuList"
      aria-selected="${group.id === activeMenuGroup}"
      tabindex="${group.id === activeMenuGroup ? '0' : '-1'}"
    >${esc(group.label)}</button>`
  ).join('');
  syncMenuTabs();
  syncScrollCues();
}

function syncMenuTabs() {
  $$('.menu-tab').forEach((tab) => {
    const selected = tab.dataset.group === activeMenuGroup;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  const list = $('#menuList');
  if (list) list.setAttribute('aria-labelledby', `menu-tab-${activeMenuGroup}`);
}

function clearMenuSearch({ focus = true } = {}) {
  const input = $('#menuSearch');
  if (!input) return;
  input.value = '';
  $('#clearSearch').hidden = true;
  renderMenu();
  if (focus) input.focus({ preventScroll: true });
}

function selectMenuGroup(groupId) {
  if (!MENU_GROUP_INDEX.has(groupId)) return;
  const input = $('#menuSearch');
  if (input && input.value) {
    input.value = '';
    $('#clearSearch').hidden = true;
  }
  activeMenuGroup = groupId;
  syncMenuTabs();
  renderMenu();
  const group = MENU_GROUP_INDEX.get(groupId);
  const count = group ? group.sections.reduce((total, section) => total + section.entries.length, 0) : 0;
  if (count <= MENU_SYNC_LIMIT) playSoftSwap($('#menuList'));
}

function renderMenu() {
  const input = $('#menuSearch');
  const list = $('#menuList');
  const empty = $('#menuEmpty');
  const summary = $('#menuSummary');
  const reset = $('#resetMenu');
  const clear = $('#clearSearch');
  if (!input || !list || !empty || !summary || !reset || !clear) return;

  const query = input.value.trim();
  const isSearch = query.length > 0;
  const version = ++menuRenderVersion;
  clear.hidden = !isSearch;
  reset.hidden = !isSearch;
  list.removeAttribute('aria-busy');
  list.classList.remove('is-building');

  let count = 0;
  let sections = [];

  if (isSearch) {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    const results = ALL_MENU_ITEMS.filter((item) => tokens.every((token) => item.searchText.includes(token)));
    count = results.length;
    summary.textContent = `${count} ${count === 1 ? 'result' : 'results'} for “${query}” across the full menu`;
    if (count > 0) {
      sections = [
        {
          label: 'Search results',
          heading: '<h3 class="sr-only">Search results</h3>',
          entries: results,
          showWhere: true
        }
      ];
    }
  } else {
    const group = MENU_GROUP_INDEX.get(activeMenuGroup) || MENU_GROUP_INDEX.get('popular');
    count = group.sections.reduce((total, section) => total + section.entries.length, 0);
    summary.textContent =
      group.id === 'popular'
        ? `Showing ${count} customer favorites. Choose a category for the full menu.`
        : `${group.label}, ${count} ${count === 1 ? 'item' : 'items'}`;
    sections = group.sections.map((section) => {
      const heading = section.title
        ? `<div class="menu-group__head"><h3>${esc(section.title)}</h3>${
            section.note ? `<p>${esc(section.note)}</p>` : ''
          }</div>`
        : `<h3 class="sr-only">${esc(section.label || group.label)}</h3>`;
      return { label: section.title || group.label, heading, entries: section.entries, showWhere: false };
    });
  }

  if (count === 0) {
    list.innerHTML = '';
    list.hidden = true;
    empty.hidden = false;
    $('#emptyQuery').textContent = query;
    return;
  }
  empty.hidden = true;
  list.hidden = false;
  const progressive = count > MENU_SYNC_LIMIT;
  if (progressive) list.classList.add('is-building');
  const frames = buildMenuFrames(list, sections);
  if (!progressive) {
    frames.forEach(insertMenuFrame);
    return;
  }
  insertMenuFrame(frames[0]);
  let nextFrame = 1;
  list.setAttribute('aria-busy', 'true');
  const step = () => {
    if (version !== menuRenderVersion) return;
    insertMenuFrame(frames[nextFrame]);
    nextFrame += 1;
    if (nextFrame < frames.length) {
      requestAnimationFrame(step);
    } else {
      list.removeAttribute('aria-busy');
      list.classList.remove('is-building');
    }
  };
  requestAnimationFrame(step);
}

function initMenu() {
  renderMenuTabs();
  renderMenu();

  const tabs = $('#menuTabs');
  const input = $('#menuSearch');
  if (!tabs || !input) return;

  tabs.addEventListener('click', (event) => {
    const tab = event.target.closest('.menu-tab');
    if (tab) selectMenuGroup(tab.dataset.group);
  });

  tabs.addEventListener('keydown', (event) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const buttons = $$('.menu-tab', tabs);
    const current = buttons.indexOf(document.activeElement);
    if (current === -1) return;
    event.preventDefault();
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % buttons.length;
    if (event.key === 'ArrowLeft') next = (current - 1 + buttons.length) % buttons.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = buttons.length - 1;
    buttons[next].focus();
    selectMenuGroup(buttons[next].dataset.group);
  });

  input.addEventListener('input', renderMenu);

  $('#clearSearch').addEventListener('click', () => clearMenuSearch());
  $('#resetMenu').addEventListener('click', () => clearMenuSearch());
  $('#emptyClearBtn').addEventListener('click', () => clearMenuSearch());

  $('#menuList').addEventListener('click', (event) => {
    const button = event.target.closest('[data-add]');
    if (!button) return;
    addToOrder(button.dataset.add, { source: button });
  });
}

/* --------------------------------------------------------------------------
   Ordering: storage, pickup times, totals & checkout
   -------------------------------------------------------------------------- */
function getPickupSlots(dateStr, now = getEasternNow()) {
  if (!dateStr) return { closed: true, slots: [], note: 'Choose a date to see pickup times.' };
  if (dateStr < now.dateStr) {
    return { closed: true, slots: [], note: 'That date has passed. Please choose today or a later date.' };
  }
  const weekday = parseDate(dateStr).getDay();
  const hours = HOURS[weekday];
  if (!hours) {
    return {
      closed: true,
      slots: [],
      note: weekday === 1 ? 'We’re closed on Mondays. Please choose another day.' : 'We’re closed that day. Please choose another day.'
    };
  }
  const slots = [];
  const earliest = dateStr === now.dateStr ? now.minutes + 30 : -1;
  for (let minutes = hours.open; minutes <= hours.close - 30; minutes += 30) {
    if (minutes >= earliest) slots.push(minutes);
  }
  if (slots.length === 0) {
    return {
      closed: false,
      slots: [],
      note: 'Today’s pickup times have passed. Please choose another day.'
    };
  }
  return { closed: false, slots, note: '' };
}

function getNextOpenDateStr(now = getEasternNow()) {
  for (let offset = 0; offset <= 7; offset += 1) {
    const dateStr = addDays(now.dateStr, offset);
    const weekday = parseDate(dateStr).getDay();
    if (!HOURS[weekday]) continue;
    if (offset === 0) {
      if (getPickupSlots(dateStr, now).slots.length > 0) return dateStr;
    } else {
      return dateStr;
    }
  }
  return now.dateStr;
}

function defaultPickup(now = getEasternNow()) {
  const date = getNextOpenDateStr(now);
  const slots = getPickupSlots(date, now).slots;
  return { date, time: slots.length ? formatMinutes(slots[0]) : '' };
}

function loadState() {
  const base = {
    items: {},
    pickup: { name: '', phone: '', date: '', time: '', notes: '' }
  };
  let saved = null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch {
    saved = null;
  }
  if (!saved || typeof saved !== 'object') saved = {};

  if (saved.items && typeof saved.items === 'object') {
    for (const [id, qty] of Object.entries(saved.items)) {
      const count = Math.min(99, Math.floor(Number(qty)));
      if (MENU_INDEX.has(id) && count > 0) base.items[id] = count;
    }
  }

  // Only cart items are kept between visits. Contact details stay in this tab so the next
  // customer on a shared device never sees the last customer's name or phone number.
  const fallback = defaultPickup();
  base.pickup.date = fallback.date;
  base.pickup.time = fallback.time;
  return base;
}

function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: state.items }));
  } catch {
    /* Storage can be unavailable in private browsing. The order still works for this visit. */
  }
}

function clearSavedReceipt() {
  try {
    window.sessionStorage.removeItem(RECEIPT_KEY);
  } catch {
    /* The receipt stays available until this tab closes. */
  }
}

function saveReceipt() {
  if (!lastOrder) {
    clearSavedReceipt();
    return;
  }
  const receipt = {
    number: lastOrder.number,
    customerName: lastOrder.customerName,
    pickupDate: lastOrder.pickupDate,
    pickupTime: lastOrder.pickupTime,
    notes: lastOrder.notes || '',
    items: Array.isArray(lastOrder.items) ? lastOrder.items : [],
    subtotal: lastOrder.subtotal,
    askQty: lastOrder.askQty,
    pricedQty: lastOrder.pricedQty
  };
  try {
    window.sessionStorage.setItem(RECEIPT_KEY, JSON.stringify(receipt));
  } catch {
    /* The receipt stays available until this page closes. */
  }
}

function loadSavedReceipt() {
  try {
    const raw = window.sessionStorage.getItem(RECEIPT_KEY);
    if (!raw) return null;
    const receipt = JSON.parse(raw);
    if (!receipt || typeof receipt.number !== 'string' || !Array.isArray(receipt.items)) return null;
    return receipt;
  } catch {
    return null;
  }
}

function getListEntries() {
  return Object.entries(state.items)
    .map(([id, qty]) => ({ id, qty, item: MENU_INDEX.get(id) }))
    .filter((entry) => entry.item && entry.qty > 0);
}

function updateCountBadges() {
  const total = getListEntries().reduce((sum, entry) => sum + entry.qty, 0);
  const label = total > 0 ? `Open your order (${total} ${total === 1 ? 'item' : 'items'})` : 'Open your order';
  $$('[data-count]').forEach((badge) => {
    const next = String(total);
    if (badge.textContent !== next) badge.textContent = next;
    badge.classList.toggle('has-items', total > 0);
  });
  $$('[data-open-order="cart"]').forEach((button) => {
    if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
  });
}

function getOrderTotals(entries = getListEntries()) {
  let subtotal = 0;
  let askQty = 0;
  let pricedQty = 0;
  entries.forEach(({ item, qty }) => {
    if (item.price == null) askQty += qty;
    else {
      subtotal += item.price * qty;
      pricedQty += qty;
    }
  });
  return { subtotal, askQty, pricedQty };
}

/* --------------------------------------------------------------------------
   In-app ordering
   -------------------------------------------------------------------------- */
function setOrderPanel(panel) {
  const empty = $('#orderEmpty');
  const cart = $('#orderCartView');
  const confirm = $('#orderConfirm');
  if (empty) empty.hidden = panel !== 'empty';
  if (cart) cart.hidden = panel !== 'cart';
  if (confirm) confirm.hidden = panel !== 'confirm';
}

function updateOrderMobileBar(entries) {
  const bar = $('#orderMobileBar');
  if (!bar) return;
  const show = entries.length > 0 && !lastOrder;
  bar.hidden = !show;
  if (!show) return;
  const totals = getOrderTotals(entries);
  const total = $('#orderMobileTotal');
  if (total) total.textContent = totals.pricedQty > 0 ? money(totals.subtotal) : 'Ask for price';
}

function focusOrderQtyControl(id, preferred) {
  const target =
    $(`#orderItems .qty-btn[data-${preferred}="${id}"]`) ||
    $('#orderItems .qty-btn') ||
    $('#orderSearch') ||
    $('#closeOrderModal');
  if (target) target.focus({ preventScroll: true });
}

function renderOrderConfirmation() {
  if (!lastOrder) return;
  const order = lastOrder;
  const firstName = order.customerName.trim().split(/\s+/)[0] || order.customerName.trim();
  $('#orderConfirmTitle').textContent = 'Got it, we’re on it.';
  $('#orderConfirmLead').textContent = `Thanks, ${firstName}. Your pickup order is in for ${formatDateLong(order.pickupDate)} at ${order.pickupTime}.`;
  $('#orderConfirmNumber').textContent = order.number;
  $('#orderConfirmItems').innerHTML = order.items
    .map(
      (line) => `<li>
        <span>${line.qty} × ${esc(line.name)}</span>
        <strong>${line.lineTotal == null ? 'Ask for price' : money(line.lineTotal)}</strong>
      </li>`
    )
    .join('');
  let totals = '';
  if (order.items.some((line) => line.unitPrice != null)) {
    totals += `<div class="drawer__totals-row"><span>Subtotal${
      order.askQty > 0 ? ' of priced items' : ''
    }</span><strong>${money(order.subtotal)}</strong></div>`;
  }
  if (order.askQty > 0) {
    totals += `<p>${order.askQty} ${order.askQty === 1 ? 'item is' : 'items are'} marked “Ask for price”. We’ll confirm the price at pickup.</p>`;
  }
  $('#orderConfirmTotals').innerHTML = totals;
  const notes = String(order.notes || '').trim();
  const notesLine = notes && !/[.!?]$/.test(notes) ? `${notes}.` : notes;
  $('#orderConfirmHint').textContent = notes
    ? `Notes: ${notesLine} Call (215) 766-2744 with any changes.`
    : 'Call (215) 766-2744 with any changes.';
}

function renderOrderPanel({ focusQty = null } = {}) {
  if (!$('#orderEmpty') || !$('#orderCartView') || !$('#orderItems')) return;
  const entries = getListEntries();
  updateOrderMobileBar(entries);

  if (lastOrder) {
    renderOrderConfirmation();
    setOrderPanel('confirm');
    return;
  }

  if (entries.length === 0) {
    setOrderPanel('empty');
    if (focusQty) {
      const search = $('#orderSearch');
      if (search) search.focus({ preventScroll: true });
    }
    return;
  }

  $('#orderItems').innerHTML = entries
    .map(({ id, qty, item }) => {
      const priceHtml =
        item.price == null
          ? '<span class="list-item__ask">Ask for price</span>'
          : qty > 1
            ? `${money(item.price * qty)} <span class="list-item__each">(${money(item.price)} each)</span>`
            : money(item.price);
      return `<li class="list-item" data-id="${id}">
        <div class="list-item__main">
          <span class="list-item__name">${esc(item.name)}</span>
          <span class="list-item__price">${priceHtml}</span>
        </div>
        <div class="list-item__controls">
          <button class="qty-btn" type="button" data-decrease="${id}" aria-label="Remove one ${esc(item.name)} from your order">−</button>
          <span class="qty-value" aria-label="Quantity ${qty}">${qty}</span>
          <button class="qty-btn" type="button" data-increase="${id}" aria-label="Add one more ${esc(item.name)} to your order">+</button>
        </div>
      </li>`;
    })
    .join('');

  const totals = getOrderTotals(entries);
  let totalsHtml = '';
  if (totals.pricedQty > 0) {
    totalsHtml += `<div class="drawer__totals-row"><span>Subtotal${
      totals.askQty > 0 ? ' of priced items' : ''
    }</span><strong>${money(totals.subtotal)}</strong></div>`;
  }
  if (totals.askQty > 0) {
    totalsHtml += `<p>${totals.askQty} ${
      totals.askQty === 1 ? 'item is' : 'items are'
    } marked “Ask for price”. We’ll confirm the price at pickup.</p>`;
  }
  totalsHtml += '<p>Pay at pickup. Pickup only at 5477 Durham Rd.</p>';
  $('#orderTotals').innerHTML = totalsHtml;

  setOrderPanel('cart');
  const orderModal = $('#orderModal');
  if (orderModal && !orderModal.hidden && orderModal.classList.contains('is-open')) ensureCaptchaWidget();
  if (focusQty) focusOrderQtyControl(focusQty.id, focusQty.preferred);
}

function addToOrder(id, { silent = false, source = null } = {}) {
  const item = MENU_INDEX.get(id);
  if (!item) return;
  checkoutRequestId = '';
  if (lastOrder) {
    lastOrder = null;
    clearSavedReceipt();
    state.items = {};
  }
  state.items[id] = Math.min(99, (state.items[id] || 0) + 1);
  saveState();
  syncMenuButtons(id);
  updateCountBadges();
  renderOrderPanel();
  const modal = $('#orderModal');
  if (!silent) {
    if (!orderModalOpen) showToast(`${item.name} added to your order`);
    if (source) launchBagFlight(source);
  }
}

function changeQty(id, delta) {
  const item = MENU_INDEX.get(id);
  if (!item) return;
  checkoutRequestId = '';
  const next = (state.items[id] || 0) + delta;
  if (next <= 0) delete state.items[id];
  else state.items[id] = Math.min(99, next);
  saveState();
  syncMenuButtons(id);
  updateCountBadges();
  renderOrderPanel({ focusQty: { id, preferred: delta > 0 ? 'increase' : 'decrease' } });
}

function refreshPickupSchedule({ initial = false } = {}) {
  const dateInput = $('#orderDate');
  const timeSelect = $('#orderTime');
  const note = $('#orderDateNote');
  if (!dateInput || !timeSelect || !note) return;

  const now = getEasternNow();
  dateInput.min = now.dateStr;
  dateInput.max = addDays(now.dateStr, 365);

  const maxDate = addDays(now.dateStr, 365);
  dateInput.min = now.dateStr;
  dateInput.max = maxDate;

  let date = dateInput.value || state.pickup.date || getNextOpenDateStr(now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < now.dateStr) {
    date = getNextOpenDateStr(now);
  }
  dateInput.value = date;

  const result =
    date > maxDate
      ? { closed: true, slots: [], note: 'Please choose a pickup date within the next year.' }
      : getPickupSlots(date, now);
  const previousTime = initial ? state.pickup.time : timeSelect.value;

  if (result.slots.length === 0) {
    if (timeSelect.dataset.optionsKey !== 'none') {
      timeSelect.innerHTML = '<option value="">No pickup times</option>';
      timeSelect.dataset.optionsKey = 'none';
    }
    timeSelect.disabled = true;
    note.hidden = false;
    note.textContent = result.note || 'Please choose another day for pickup.';
    state.pickup.date = date;
    state.pickup.time = '';
  } else {
    const options = result.slots.map(formatMinutes);
    const optionsKey = options.join('|');
    if (timeSelect.dataset.optionsKey !== optionsKey) {
      timeSelect.innerHTML = options.map((label) => `<option value="${label}">${label}</option>`).join('');
      timeSelect.dataset.optionsKey = optionsKey;
    }
    timeSelect.disabled = false;
    timeSelect.value = options.includes(previousTime) ? previousTime : options[0];
    note.hidden = true;
    note.textContent = '';
    state.pickup.date = date;
    state.pickup.time = timeSelect.value;
  }
  saveState();
}

function renderOrderTabs() {
  const tabs = $('#orderTabs');
  if (!tabs) return;
  tabs.innerHTML = MENU_GROUPS.map(
    (group) => `<button
      class="order-menu__tab"
      type="button"
      role="tab"
      id="order-tab-${group.id}"
      data-order-group="${group.id}"
      aria-controls="orderMenuList"
      aria-selected="${group.id === activeOrderGroup}"
      tabindex="${group.id === activeOrderGroup ? '0' : '-1'}"
    >${esc(group.label)}</button>`
  ).join('');
  syncOrderTabs();
  syncScrollCues();
}

function syncOrderTabs() {
  $$('.order-menu__tab').forEach((tab) => {
    const selected = tab.dataset.orderGroup === activeOrderGroup;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  const list = $('#orderMenuList');
  if (list) list.setAttribute('aria-labelledby', `order-tab-${activeOrderGroup}`);
}

function clearOrderSearch({ focus = true } = {}) {
  const input = $('#orderSearch');
  if (!input) return;
  input.value = '';
  $('#orderClearSearch').hidden = true;
  renderOrderMenu();
  if (focus) input.focus({ preventScroll: true });
}

function selectOrderGroup(groupId) {
  if (!MENU_GROUP_INDEX.has(groupId)) return;
  const input = $('#orderSearch');
  if (input && input.value) {
    input.value = '';
    $('#orderClearSearch').hidden = true;
  }
  activeOrderGroup = groupId;
  syncOrderTabs();
  renderOrderMenu();
  const menuPane = $('.order-menu');
  if (menuPane) menuPane.scrollTop = 0;
}

function renderOrderMenu() {
  const input = $('#orderSearch');
  const list = $('#orderMenuList');
  const summary = $('#orderMenuSummary');
  const clear = $('#orderClearSearch');
  if (!input || !list || !summary || !clear) return;

  const query = input.value.trim();
  const version = ++orderMenuRenderVersion;
  clear.hidden = query.length === 0;
  list.removeAttribute('aria-busy');
  list.classList.remove('is-building');
  let count = 0;
  let sections = [];

  if (query) {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    const results = ALL_MENU_ITEMS.filter((item) => tokens.every((token) => item.searchText.includes(token)));
    count = results.length;
    summary.textContent = `${count} ${count === 1 ? 'result' : 'results'} for “${query}”`;
    if (count > 0) {
      sections = [
        {
          label: 'Search results',
          heading: '<h3 class="sr-only">Search results</h3>',
          entries: results,
          showWhere: true
        }
      ];
    }
  } else {
    const group = MENU_GROUP_INDEX.get(activeOrderGroup) || MENU_GROUP_INDEX.get('popular');
    count = group.sections.reduce((total, section) => total + section.entries.length, 0);
    summary.textContent =
      group.id === 'popular'
        ? `Customer favorites. Pick a category for the full menu.`
        : `${group.label}, ${count} ${count === 1 ? 'item' : 'items'}`;
    sections = group.sections.map((section) => {
      const heading = section.title
        ? `<div class="menu-group__head"><h3>${esc(section.title)}</h3>${
            section.note ? `<p>${esc(section.note)}</p>` : ''
          }</div>`
        : `<h3 class="sr-only">${esc(section.label || group.label)}</h3>`;
      return { label: section.title || group.label, heading, entries: section.entries, showWhere: false };
    });
  }

  if (count === 0) {
    list.innerHTML = `<p class="order-menu__empty">No items match “${esc(query)}”. Try another search or pick a category.</p>`;
    return;
  }
  const progressive = count > MENU_SYNC_LIMIT;
  if (progressive) list.classList.add('is-building');
  const frames = buildMenuFrames(list, sections);
  if (!progressive) {
    frames.forEach(insertMenuFrame);
    return;
  }
  insertMenuFrame(frames[0]);
  let nextFrame = 1;
  list.setAttribute('aria-busy', 'true');
  const step = () => {
    if (version !== orderMenuRenderVersion) return;
    insertMenuFrame(frames[nextFrame]);
    nextFrame += 1;
    if (nextFrame < frames.length) {
      requestAnimationFrame(step);
    } else {
      requestAnimationFrame(() => {
        if (version !== orderMenuRenderVersion) return;
        list.removeAttribute('aria-busy');
        list.classList.remove('is-building');
      });
    }
  };
  requestAnimationFrame(step);
}

function clearOrderError() {
  const error = $('#orderError');
  if (!error) return;
  error.hidden = true;
  error.textContent = '';
  ['orderName', 'orderPhone', 'orderDate', 'orderTime'].forEach((id) => {
    const field = document.getElementById(id);
    if (!field) return;
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
  });
}

function createCheckoutRequestId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function setCaptchaNote(message) {
  const note = $('#orderCaptchaNote');
  if (!note) return;
  note.textContent = message || '';
  note.hidden = !message;
}

function loadOrderConfig() {
  if (captchaState.loaded) return Promise.resolve();
  if (captchaState.configPromise) return captchaState.configPromise;
  captchaState.configPromise = fetch('/api/orders/config', {
    headers: { Accept: 'application/json' },
    cache: 'no-store'
  })
    .then((response) => {
      if (!response.ok) throw new Error('config');
      return response.json();
    })
    .then((data) => {
      const info = data && data.captcha ? data.captcha : null;
      captchaState.configured = Boolean(info && info.configured && info.siteKey);
      captchaState.siteKey = captchaState.configured ? String(info.siteKey) : '';
      captchaState.loaded = true;
      if (!captchaState.configured) {
        setCaptchaNote('Online ordering is not available right now. Please call (215) 766-2744.');
      }
    })
    .catch(() => {
      /* Keep loaded false so the next open or submit tries again. */
    })
    .finally(() => {
      captchaState.configPromise = null;
    });
  return captchaState.configPromise;
}

function resetCaptcha() {
  captchaState.token = '';
  if (window.turnstile && captchaState.widgetId != null) {
    try {
      window.turnstile.reset(captchaState.widgetId);
    } catch {
      /* A later submit will ask for a fresh check. */
    }
  }
  setCaptchaNote('');
}

function ensureCaptchaWidget() {
  const container = $('#orderCaptcha');
  if (!container) return;
  if (!captchaState.loaded) {
    loadOrderConfig().then(() => {
      if (captchaState.loaded) {
        ensureCaptchaWidget();
      } else if (!container.childElementCount) {
        setCaptchaNote('The security check could not load. Check your connection and try again.');
      }
    });
    return;
  }
  if (!captchaState.configured) {
    setCaptchaNote('Online ordering is not available right now. Please call (215) 766-2744.');
    return;
  }
  if (captchaState.widgetId != null) return;
  if (window.turnstile && typeof window.turnstile.render === 'function') {
    container.innerHTML = '';
    captchaState.widgetId = window.turnstile.render(container, {
      sitekey: captchaState.siteKey,
      action: 'place_order',
      theme: 'light',
      size: 'flexible',
      callback: (token) => {
        captchaState.token = token || '';
        setCaptchaNote('');
      },
      'expired-callback': () => {
        captchaState.token = '';
      },
      'timeout-callback': () => {
        captchaState.token = '';
      },
      'error-callback': () => {
        captchaState.token = '';
        setCaptchaNote('The security check could not load. Check your connection and try again.');
      }
    });
    return;
  }
  if (!captchaState.scriptPromise) {
    captchaState.scriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-turnstile]');
      if (existing) existing.remove();
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.turnstile = 'true';
      script.addEventListener('load', resolve, { once: true });
      script.addEventListener('error', () => reject(new Error('captcha script')), { once: true });
      document.head.appendChild(script);
    })
      .then(() => {
        if (captchaState.widgetId == null) ensureCaptchaWidget();
      })
      .catch(() => {
        setCaptchaNote('The security check could not load. Check your connection and try again.');
      })
      .finally(() => {
        captchaState.scriptPromise = null;
      });
  }
}

async function submitOrder(event) {
  event.preventDefault();
  if (placingOrder) return;
  const error = $('#orderError');
  const fail = (message, field, markInvalid = true) => {
    error.textContent = message;
    error.hidden = false;
    if (field) {
      if (markInvalid && field.matches && field.matches('input, select, textarea')) {
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', 'orderError');
      }
      field.focus();
    } else {
      error.tabIndex = -1;
      error.focus({ preventScroll: true });
    }
  };
  clearOrderError();

  const entries = getListEntries();
  const nameInput = $('#orderName');
  const phoneInput = $('#orderPhone');
  const dateInput = $('#orderDate');
  const timeSelect = $('#orderTime');
  const notesInput = $('#orderNotes');
  if (entries.length === 0) {
    fail('Your order is empty. Add an item from the menu.', $('#orderSearch'));
    return;
  }

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const phoneDigits = phone.replace(/\D/g, '');
  if (!name) {
    fail('Please add a name for the order.', nameInput);
    return;
  }
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    fail('Please add a phone number so we can reach you about your order.', phoneInput);
    return;
  }
  if (!dateInput.value) {
    fail('Please choose a pickup date.', dateInput);
    return;
  }
  if (dateInput.max && dateInput.value > dateInput.max) {
    fail('Please choose a pickup date within the next year.', dateInput);
    return;
  }
  if (!timeSelect.value || timeSelect.disabled) {
    fail('Please choose a pickup time, or pick another date.', dateInput);
    return;
  }
  if (!captchaState.configured || !captchaState.token) {
    ensureCaptchaWidget();
    const message = captchaState.loaded && !captchaState.configured
      ? 'Online ordering is not available right now. Please call (215) 766-2744.'
      : 'Please complete the security check, then try again.';
    fail(message);
    return;
  }

  state.pickup.name = name.slice(0, 80);
  state.pickup.phone = phone.slice(0, 24);
  state.pickup.date = dateInput.value;
  state.pickup.time = timeSelect.value;
  state.pickup.notes = notesInput.value.trim().slice(0, 500);
  saveState();

  if (!checkoutRequestId) checkoutRequestId = createCheckoutRequestId();
  const requestId = checkoutRequestId;
  const captchaToken = captchaState.token;

  const button = $('#placeOrderBtn');
  if (button) playOrderBoxReopen(button);
  const originalLabel = button.innerHTML;
  placingOrder = true;
  button.disabled = true;
  button.textContent = 'Sending order…';

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestId },
      body: JSON.stringify({
        requestId,
        captchaToken,
        customerName: state.pickup.name,
        customerPhone: state.pickup.phone,
        pickupDate: state.pickup.date,
        pickupTime: state.pickup.time,
        notes: state.pickup.notes,
        items: entries.map(({ id, qty }) => ({ id, qty }))
      })
    });
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    if (!response.ok || !data || !data.order) {
      const detail = data && data.error ? data.error : 'We couldn’t send your order.';
      const message = /766-2744/.test(detail) ? detail : `${detail} Call (215) 766-2744 to order by phone.`;
      const failure = new Error(message);
      failure.fromServer = true;
      failure.code = data && data.code ? String(data.code) : '';
      throw failure;
    }

    checkoutRequestId = '';
    resetCaptcha();
    lastOrder = data.order;
    saveReceipt();
    state.items = {};
    state.pickup.notes = '';
    notesInput.value = '';
    saveState();
    syncMenuButtons();
    updateCountBadges();
    renderOrderPanel();

    const confirm = $('#orderConfirm');
    if (confirm) {
      if (!prefersReducedMotion) retriggerClass(confirm, 'is-just-confirmed', 780);
      confirm.focus({ preventScroll: true });
    }
    const checkout = $('#orderCheckout');
    if (checkout) checkout.scrollTop = 0;
    if (window.matchMedia('(max-width: 900px)').matches) {
      const grid = $('#orderGrid');
      if (grid && checkout) {
        grid.scrollTo({
          top: checkout.offsetTop - grid.offsetTop,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      }
    }
  } catch (err) {
    const raw = err && err.message ? err.message : '';
    if (err && err.fromServer) {
      if (err.code === 'captcha_not_configured') {
        setCaptchaNote('Online ordering is not available right now. Please call (215) 766-2744.');
      } else {
        resetCaptcha();
      }
      if (/pickup date|pickup time|no pickup times/i.test(raw)) {
        refreshPickupSchedule();
        [dateInput, timeSelect].forEach((field) => {
          field.setAttribute('aria-invalid', 'true');
          field.setAttribute('aria-describedby', 'orderError');
        });
      }
    }
    const message = raw && !/failed to fetch|networkerror|load failed/i.test(raw)
      ? raw
      : 'We couldn’t send your order. Check your connection and try again, or call (215) 766-2744.';
    error.textContent = message;
    error.hidden = false;
  } finally {
    placingOrder = false;
    button.disabled = false;
    button.classList.remove('is-box-pressed', 'is-box-reopen');
    button.innerHTML = originalLabel;
  }
}

function initOrdering() {
  state = loadState();
  lastOrder = loadSavedReceipt();
  const nameInput = $('#orderName');
  const phoneInput = $('#orderPhone');
  const notesInput = $('#orderNotes');
  const dateInput = $('#orderDate');
  const timeSelect = $('#orderTime');
  if (!nameInput || !phoneInput || !notesInput || !dateInput || !timeSelect) return;

  nameInput.value = state.pickup.name;
  phoneInput.value = state.pickup.phone;
  notesInput.value = state.pickup.notes;
  dateInput.value = state.pickup.date;
  timeSelect.value = state.pickup.time;
  refreshPickupSchedule({ initial: true });
  updateCountBadges();
  renderOrderTabs();
  renderOrderMenu();
  renderOrderPanel();
  syncMenuButtons();
  loadOrderConfig();

  nameInput.addEventListener('input', () => {
    state.pickup.name = nameInput.value.slice(0, 80);
    saveState();
  });
  phoneInput.addEventListener('input', () => {
    state.pickup.phone = phoneInput.value.slice(0, 24);
    saveState();
  });
  notesInput.addEventListener('input', () => {
    state.pickup.notes = notesInput.value.slice(0, 500);
    saveState();
  });
  dateInput.addEventListener('change', () => {
    state.pickup.date = dateInput.value;
    refreshPickupSchedule();
  });
  timeSelect.addEventListener('change', () => {
    state.pickup.time = timeSelect.value;
    saveState();
  });
  $('#orderForm').addEventListener('input', clearOrderError);
  $('#orderForm').addEventListener('submit', submitOrder);

  const tabs = $('#orderTabs');
  if (tabs) {
    tabs.addEventListener('click', (event) => {
      const tab = event.target.closest('.order-menu__tab');
      if (tab) selectOrderGroup(tab.dataset.orderGroup);
    });
    tabs.addEventListener('keydown', (event) => {
      const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      const buttons = $$('.order-menu__tab', tabs);
      const current = buttons.indexOf(document.activeElement);
      if (current === -1) return;
      event.preventDefault();
      let next = current;
      if (event.key === 'ArrowRight') next = (current + 1) % buttons.length;
      if (event.key === 'ArrowLeft') next = (current - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = buttons.length - 1;
      buttons[next].focus();
      selectOrderGroup(buttons[next].dataset.orderGroup);
    });
  }

  const search = $('#orderSearch');
  search.addEventListener('input', () => {
    $('#orderClearSearch').hidden = !search.value;
    renderOrderMenu();
  });
  $('#orderClearSearch').addEventListener('click', () => clearOrderSearch());

  $('#orderMenuList').addEventListener('click', (event) => {
    const button = event.target.closest('[data-add]');
    if (!button) return;
    addToOrder(button.dataset.add, { silent: true });
  });

  $('#orderItems').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-increase], button[data-decrease]');
    if (!button) return;
    const id = button.dataset.increase || button.dataset.decrease;
    changeQty(id, button.dataset.increase ? 1 : -1);
  });

  $('#clearOrderBtn').addEventListener('click', () => {
    checkoutRequestId = '';
    state.items = {};
    lastOrder = null;
    clearSavedReceipt();
    saveState();
    syncMenuButtons();
    updateCountBadges();
    renderOrderPanel();
    const searchInput = $('#orderSearch');
    if (searchInput) searchInput.focus({ preventScroll: true });
  });

  $('#newOrderBtn').addEventListener('click', () => {
    checkoutRequestId = '';
    lastOrder = null;
    clearSavedReceipt();
    state.items = {};
    state.pickup.notes = '';
    notesInput.value = '';
    saveState();
    syncMenuButtons();
    updateCountBadges();
    renderOrderPanel();
    renderOrderMenu();
    refreshPickupSchedule();
    const grid = $('#orderGrid');
    if (grid) grid.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    const searchInput = $('#orderSearch');
    if (searchInput) searchInput.focus({ preventScroll: true });
  });

  $('#doneOrderBtn').addEventListener('click', () => closeOrderModal());

  $('#orderMobileBtn').addEventListener('click', () => {
    const grid = $('#orderGrid');
    const checkout = $('#orderCheckout');
    if (grid && checkout) {
      grid.scrollTo({
        top: checkout.offsetTop - grid.offsetTop,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    }
    window.setTimeout(
      () => {
        const target = $('#orderName') || $('#orderItems .qty-btn');
        if (target) target.focus({ preventScroll: true });
      },
      prefersReducedMotion ? 0 : 320
    );
  });

  $$('[data-open-order]').forEach((button) => {
    if (button.dataset.openOrder === 'menu') {
      bindOrderBoxPress(button);
      button.addEventListener('click', (event) => handleOrderCta(button, event));
    } else {
      button.addEventListener('click', () => openOrderModal(button, button.dataset.openOrder || 'menu'));
    }
  });
  bindOrderBoxPress($('#placeOrderBtn'));
  $('#closeOrderModal').addEventListener('click', () => closeOrderModal());
  $('#orderBackdrop').addEventListener('click', () => closeOrderModal());
}

/* --------------------------------------------------------------------------
   Interactive location map
   -------------------------------------------------------------------------- */
const MAP_TILES = [
  {
    id: 'osm',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    credit:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
  },
  {
    id: 'esri',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    credit:
      'Tiles &copy; <a href="https://www.esri.com/en-us/arcgis/products/arcgis-online/basemaps" target="_blank" rel="noopener">Esri</a> &mdash; Sources: Esri, HERE, Garmin, USGS, Intermap, INCREMENT P, NRCan, Esri Japan, METI, Esri China (Hong Kong), Esri Korea, Esri (Thailand), NGCC, &copy; OpenStreetMap contributors, and the GIS User Community'
  }
];
const MAP_ZOOM = 16;
const MAP_MIN_ZOOM = 11;
const MAP_MAX_ZOOM = 19;
const MAP_LOAD_TIMEOUT = 10000;
const MAP_PIN_HTML = `
  <span class="map-pin">
    <svg viewBox="0 0 44 56" aria-hidden="true" focusable="false">
      <path class="map-pin__body" d="M22 2.5C12.7 2.5 5.2 9.9 5.2 19.1c0 12.6 13.6 26.7 15.8 28.3.6.4 1.4.4 2 0 2.2-1.6 15.8-15.7 15.8-28.3C38.8 9.9 31.3 2.5 22 2.5Z"/>
      <circle class="map-pin__inner" cx="22" cy="19.2" r="9.4"/>
    </svg>
    <span class="map-pin__letter" aria-hidden="true">L</span>
  </span>`;

function toCoordinate(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return NaN;
}

function resolveMapLocation(business = BUSINESS) {
  const lat = toCoordinate(business?.coordinates?.lat);
  const lng = toCoordinate(business?.coordinates?.lng);
  const hasCoordinates =
    Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  const address = typeof business?.address === 'string' ? business.address.trim() : '';
  const name = typeof business?.name === 'string' && business.name.trim() ? business.name.trim() : 'Our location';
  let mapsUrl = typeof business?.mapsUrl === 'string' ? business.mapsUrl.trim() : '';
  if (!mapsUrl && hasCoordinates) {
    mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
  return { lat, lng, hasCoordinates, address, name, mapsUrl };
}

function syncMapContent(location) {
  $$('[data-map-name]').forEach((element) => {
    element.textContent = location.name;
  });
  const addressText = location.address || 'Address not available';
  $$('[data-map-address]').forEach((element) => {
    element.textContent = addressText;
  });
  $$('[data-map-link]').forEach((element) => {
    if (location.mapsUrl) {
      element.href = location.mapsUrl;
      element.hidden = false;
    } else {
      element.hidden = true;
      element.removeAttribute('href');
    }
  });
  const regionLabel = location.address
    ? `Interactive map showing ${location.name} at ${location.address}. Drag to move and scroll or pinch to zoom.`
    : `Interactive map showing ${location.name}. Drag to move and scroll or pinch to zoom.`;
  ['#locationMap', '#locationMapLarge'].forEach((selector) => {
    const element = $(selector);
    if (element) element.setAttribute('aria-label', regionLabel);
  });
}

function createLocationMap({ container, stateEl, creditEl, zoom = MAP_ZOOM }) {
  if (!container || !stateEl) return null;
  const location = resolveMapLocation();
  const messageEl = $('[data-map-message]', stateEl);
  const spinnerEl = $('[data-map-spinner]', stateEl);
  const actionsEl = $('[data-map-actions]', stateEl);
  const retryBtn = $('[data-map-retry]', stateEl);
  const stateLink = $('[data-map-link]', stateEl);
  let map = null;
  let layer = null;
  let sourceIndex = 0;
  let tileLoaded = 0;
  let tileFailed = 0;
  let loadTimer = null;
  let ready = false;

  const stage = container.parentElement;
  const setBusy = (busy) => container.setAttribute('aria-busy', busy ? 'true' : 'false');
  const setStageInert = (inert) => {
    if (!stage) return;
    [...stage.children].forEach((child) => {
      if (child !== stateEl) child.inert = inert;
    });
  };

  function clearLoadTimer() {
    if (loadTimer) {
      window.clearTimeout(loadTimer);
      loadTimer = null;
    }
  }

  function showLoading() {
    setBusy(true);
    setStageInert(true);
    stateEl.hidden = false;
    stateEl.classList.remove('is-error');
    if (spinnerEl) spinnerEl.hidden = false;
    if (messageEl) messageEl.textContent = 'Loading map…';
    if (actionsEl) actionsEl.hidden = true;
  }

  function showError(message, canRetry = true) {
    clearLoadTimer();
    ready = false;
    setBusy(false);
    setStageInert(true);
    stateEl.hidden = false;
    stateEl.classList.add('is-error');
    if (spinnerEl) spinnerEl.hidden = true;
    if (messageEl) messageEl.textContent = message;
    const allowRetry = canRetry && location.hasCoordinates;
    const allowLink = Boolean(location.mapsUrl);
    if (actionsEl) actionsEl.hidden = !(allowRetry || allowLink);
    if (retryBtn) retryBtn.hidden = !allowRetry;
    if (stateLink) {
      if (allowLink) {
        stateLink.href = location.mapsUrl;
        stateLink.hidden = false;
      } else {
        stateLink.hidden = true;
      }
    }
  }

  function showReady() {
    clearLoadTimer();
    ready = true;
    setBusy(false);
    setStageInert(false);
    stateEl.hidden = true;
    stateEl.classList.remove('is-error');
  }

  function updateCredit(source) {
    if (creditEl) creditEl.innerHTML = `Map data: ${source.credit}`;
  }

  function removeLayer() {
    if (!layer) return;
    layer.off();
    if (map && map.hasLayer(layer)) map.removeLayer(layer);
    layer = null;
  }

  function startLoadTimer() {
    clearLoadTimer();
    if (ready) return;
    loadTimer = window.setTimeout(() => {
      if (!ready) handleTileFailure();
    }, MAP_LOAD_TIMEOUT);
  }

  function handleTileFailure() {
    if (ready || !map) return;
    removeLayer();
    if (sourceIndex + 1 < MAP_TILES.length) {
      sourceIndex += 1;
      addTileLayer();
    } else {
      showError('The map could not load. Check your connection, then try again.');
    }
  }

  function addTileLayer() {
    if (!map) return;
    const source = MAP_TILES[sourceIndex];
    tileLoaded = 0;
    tileFailed = 0;
    updateCredit(source);
    layer = L.tileLayer(source.url, {
      updateWhenIdle: false,
      keepBuffer: 2
    });
    layer.on('tileload', () => {
      tileLoaded += 1;
      if (!ready) showReady();
    });
    layer.on('tileerror', () => {
      tileFailed += 1;
      if (!ready && tileLoaded === 0 && tileFailed >= 2) handleTileFailure();
    });
    layer.on('load', () => {
      if (ready) return;
      if (tileLoaded > 0) showReady();
      else handleTileFailure();
    });
    layer.addTo(map);
    if (!ready) startLoadTimer();
  }

  showLoading();

  if (!location.hasCoordinates) {
    let message = 'Location details are not available right now.';
    if (location.address) {
      message = location.mapsUrl
        ? 'Map coordinates are not available right now. Open the location in Google Maps instead.'
        : 'Map coordinates are not available right now.';
    }
    showError(message, false);
    return null;
  }

  try {
    map = L.map(container, {
      center: [location.lat, location.lng],
      zoom,
      minZoom: MAP_MIN_ZOOM,
      maxZoom: MAP_MAX_ZOOM,
      scrollWheelZoom: true,
      touchZoom: true,
      dragging: true,
      doubleClickZoom: true,
      zoomControl: true,
      attributionControl: false,
      zoomAnimation: !prefersReducedMotion,
      fadeAnimation: !prefersReducedMotion,
      markerZoomAnimation: !prefersReducedMotion
    });
  } catch {
    showError('The map could not load. Open the location in Google Maps instead.', false);
    return null;
  }

  try {
    const pinIcon = L.divIcon({
      className: 'map-pin-wrap',
      html: MAP_PIN_HTML,
      iconSize: [44, 56],
      iconAnchor: [22, 49],
      popupAnchor: [0, -43]
    });
    const marker = L.marker([location.lat, location.lng], {
      icon: pinIcon,
      title: location.name,
      riseOnHover: true,
      zIndexOffset: 600
    });
    marker.addTo(map);
    const pinElement = marker.getElement();
    if (pinElement) {
      pinElement.setAttribute('role', 'button');
      pinElement.setAttribute('aria-label', location.address ? `${location.name}, ${location.address}` : location.name);
    }
    marker.bindPopup(
      `<strong>${esc(location.name)}</strong><span>${esc(location.address || 'Open in Google Maps for directions')}</span>`,
      { closeButton: false, minWidth: 168, maxWidth: 180, autoPanPadding: [24, 24], className: 'map-popup' }
    );
  } catch {
    // The map still works if the custom pin cannot render.
  }

  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      if (!map) return;
      clearLoadTimer();
      removeLayer();
      sourceIndex = 0;
      ready = false;
      showLoading();
      addTileLayer();
      map.invalidateSize();
    });
  }

  addTileLayer();

  return {
    map,
    refresh() {
      if (map) map.invalidateSize();
    }
  };
}

let mapDialogReturnFocus = null;
let mapDialogCloseTimer = null;
let largeMapInitTimer = 0;
let largeMapController = null;

function openMapDialog(trigger) {
  const dialog = $('#mapDialog');
  if (!dialog) return;
  const toast = $('#toast');
  if (toast) toast.classList.remove('is-visible');
  window.clearTimeout(mapDialogCloseTimer);
  window.clearTimeout(largeMapInitTimer);
  mapDialogReturnFocus = trigger || document.activeElement;
  dialog.hidden = false;
  document.body.classList.add('has-modal');
  if (!largeMapController) {
    const largeState = $('#locationMapLargeState');
    if (largeState) largeState.hidden = false;
  }
  requestAnimationFrame(() => {
    dialog.classList.add('is-open');
    if (largeMapController) largeMapController.refresh();
    const closeButton = $('#mapDialogClose');
    if (closeButton) closeButton.focus({ preventScroll: true });
  });
  if (!largeMapController) {
    largeMapInitTimer = window.setTimeout(
      () => {
        if (dialog.hidden || largeMapController) return;
        largeMapController = createLocationMap({
          container: $('#locationMapLarge'),
          stateEl: $('#locationMapLargeState'),
          creditEl: $('#locationCreditLarge')
        });
        if (largeMapController) largeMapController.refresh();
      },
      prefersReducedMotion ? 0 : 450
    );
  } else {
    window.setTimeout(() => {
      if (dialog.classList.contains('is-open') && largeMapController) largeMapController.refresh();
    }, 300);
  }
}

function closeMapDialog({ restoreFocus = true } = {}) {
  const dialog = $('#mapDialog');
  if (!dialog || dialog.hidden) return;
  window.clearTimeout(largeMapInitTimer);
  dialog.classList.remove('is-open');
  document.body.classList.remove('has-modal');
  mapDialogCloseTimer = window.setTimeout(
    () => {
      dialog.hidden = true;
    },
    prefersReducedMotion ? 0 : 220
  );
  if (restoreFocus && mapDialogReturnFocus && document.contains(mapDialogReturnFocus)) {
    mapDialogReturnFocus.focus({ preventScroll: true });
  }
  mapDialogReturnFocus = null;
}

function initLocationMap() {
  const location = resolveMapLocation();
  syncMapContent(location);

  let started = false;
  const startPreviewMap = () => {
    if (started) return;
    started = true;
    createLocationMap({
      container: $('#locationMap'),
      stateEl: $('#locationMapState'),
      creditEl: $('#locationCredit')
    });
  };

  const expandButton = $('#expandMapBtn');
  if (expandButton) expandButton.addEventListener('click', () => openMapDialog(expandButton));
  const closeButton = $('#mapDialogClose');
  if (closeButton) closeButton.addEventListener('click', () => closeMapDialog());
  const backdrop = $('#mapDialogBackdrop');
  if (backdrop) backdrop.addEventListener('click', () => closeMapDialog());

  const visit = $('#visit');
  if (!visit || typeof IntersectionObserver !== 'function') {
    startPreviewMap();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      startPreviewMap();
    },
    { rootMargin: '300px 0px' }
  );
  observer.observe(visit);
}

/* --------------------------------------------------------------------------
   Order dialog, photo viewer & focus helpers
   -------------------------------------------------------------------------- */
let orderReturnFocus = null;
let orderCloseTimer = null;
let orderModalOpen = false;
let orderPrewarmTimer = 0;

function getFocusable(container) {
  return $$(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    container
  ).filter((element) => !element.hidden && element.getClientRects().length > 0);
}

function trapFocus(event, container) {
  if (event.key !== 'Tab') return;
  const focusable = getFocusable(container);
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function openOrderModal(trigger, focus = 'menu') {
  const modal = $('#orderModal');
  if (!modal) return;
  const hadReceipt = Boolean(lastOrder);
  if (focus === 'menu' && hadReceipt) {
    lastOrder = null;
    clearSavedReceipt();
  }
  orderReturnFocus = trigger || document.activeElement;
  window.clearTimeout(orderCloseTimer);
  const toast = $('#toast');
  if (toast) toast.classList.remove('is-visible');
  if (hadReceipt && focus === 'menu') renderOrderPanel();
  window.clearTimeout(orderPrewarmTimer);
  refreshPickupSchedule();
  orderModalOpen = true;
  modal.hidden = false;
  modal.classList.remove('is-preloaded');
  document.body.classList.add('has-modal');
  const isMobile = window.matchMedia('(max-width: 900px)').matches;
  const hasCart = focus === 'cart' && getListEntries().length > 0;
  requestAnimationFrame(() => {
    modal.classList.add('is-open');
    if (focus === 'menu') {
      const menuPane = $('.order-menu');
      const grid = $('#orderGrid');
      if (menuPane) menuPane.scrollTop = 0;
      if (isMobile && grid) grid.scrollTop = 0;
    } else if (hasCart && isMobile) {
      const grid = $('#orderGrid');
      const checkout = $('#orderCheckout');
      if (grid && checkout) {
        grid.scrollTop = checkout.offsetTop - grid.offsetTop;
      }
    }
    const target = $('#closeOrderModal');
    if (target) target.focus({ preventScroll: true });
    const needsCaptcha = getListEntries().length > 0 && (!captchaState.loaded || captchaState.configured);
    if (needsCaptcha) {
      window.setTimeout(
        () => {
          const run = () => {
            if (modal.hidden || !modal.classList.contains('is-open') || getListEntries().length === 0) return;
            ensureCaptchaWidget();
          };
          if (typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(run, { timeout: 2000 });
          } else {
            window.setTimeout(run, 400);
          }
        },
        prefersReducedMotion ? 0 : 500
      );
    }
  });
}

let prewarmLastActivity = 0;
let prewarmListenersBound = false;

function scheduleOrderPrewarm(delay = 250) {
  if (!prewarmListenersBound) {
    prewarmListenersBound = true;
    const markActivity = () => {
      prewarmLastActivity = performance.now();
    };
    ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach((type) => {
      window.addEventListener(type, markActivity, { passive: true, capture: true });
    });
  }
  const idle = () => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(run, { timeout: 2500 });
    } else {
      orderPrewarmTimer = window.setTimeout(run, 700);
    }
  };
  const run = () => {
    const modal = $('#orderModal');
    if (!modal || orderModalOpen || modal.classList.contains('is-preloaded')) return;
    const quietFor = performance.now() - prewarmLastActivity;
    if (prewarmLastActivity && quietFor < 500) {
      orderPrewarmTimer = window.setTimeout(idle, Math.ceil(500 - quietFor) + 20);
      return;
    }
    modal.hidden = false;
    modal.classList.add('is-preloaded');
  };
  if (document.readyState === 'complete') {
    orderPrewarmTimer = window.setTimeout(idle, delay);
  } else {
    window.addEventListener('load', () => {
      orderPrewarmTimer = window.setTimeout(idle, delay);
    }, { once: true });
  }
}

function closeOrderModal({ restoreFocus = true } = {}) {
  const modal = $('#orderModal');
  if (!modal || !orderModalOpen) return;
  orderModalOpen = false;
  modal.classList.remove('is-open');
  document.body.classList.remove('has-modal');
  orderCloseTimer = window.setTimeout(() => {
    if (orderModalOpen) return;
    modal.hidden = true;
    modal.classList.remove('is-preloaded');
    scheduleOrderPrewarm(1200);
  }, 220);
  if (restoreFocus && orderReturnFocus && document.contains(orderReturnFocus)) {
    orderReturnFocus.focus({ preventScroll: true });
  }
  orderReturnFocus = null;
}

let lightboxItems = [];
let lightboxIndex = 0;
let lightboxReturnFocus = null;
let lightboxCloseTimer = null;
let lightboxPreloadTimer = 0;

function updateLightbox() {
  const item = lightboxItems[lightboxIndex];
  if (!item) return;
  const image = $('#lightboxImg');
  image.src = item.src;
  image.alt = item.alt || item.caption || '';
  $('#lightboxCategory').textContent = item.category || '';
  $('#lightboxCaption').textContent = item.caption || '';
  $('#lightboxCount').textContent = `${lightboxIndex + 1} / ${lightboxItems.length}`;
  $('#lightboxOpen').href = item.src;

  window.clearTimeout(lightboxPreloadTimer);
  if (lightboxItems.length > 1) {
    const neighbors = [lightboxIndex + 1, lightboxIndex - 1]
      .map((neighbor) => lightboxItems[(neighbor + lightboxItems.length) % lightboxItems.length])
      .filter(Boolean);
    lightboxPreloadTimer = window.setTimeout(
      () => {
        neighbors.forEach((next) => {
          const preload = new Image();
          preload.src = next.src;
        });
      },
      prefersReducedMotion ? 0 : 320
    );
  }
}

function openLightbox(items, index = 0, trigger = null) {
  if (!items || !items.length) return;
  const box = $('#lightbox');
  if (!box) return;
  lightboxItems = items;
  lightboxIndex = Math.max(0, Math.min(index, items.length - 1));
  lightboxReturnFocus = trigger || document.activeElement;
  window.clearTimeout(lightboxCloseTimer);
  const isBakery = items === BAKERY_PAGES;
  box.classList.toggle('lightbox--doc', isBakery);
  box.setAttribute('aria-label', isBakery ? 'Printed bakery list' : 'Photo gallery');
  $('#lightboxPrev').setAttribute('aria-label', isBakery ? 'Previous bakery list page' : 'Previous photo');
  $('#lightboxNext').setAttribute('aria-label', isBakery ? 'Next bakery list page' : 'Next photo');
  const toast = $('#toast');
  if (toast) toast.classList.remove('is-visible');
  updateLightbox();
  box.hidden = false;
  document.body.classList.add('has-modal');
  requestAnimationFrame(() => {
    box.classList.add('is-open');
    const close = $('#lightboxClose');
    if (close) close.focus({ preventScroll: true });
  });
}

function closeLightbox({ restoreFocus = true } = {}) {
  const box = $('#lightbox');
  if (!box || box.hidden) return;
  window.clearTimeout(lightboxPreloadTimer);
  box.classList.remove('is-open');
  document.body.classList.remove('has-modal');
  lightboxCloseTimer = window.setTimeout(() => {
    box.hidden = true;
  }, 220);
  if (restoreFocus && lightboxReturnFocus && document.contains(lightboxReturnFocus)) {
    lightboxReturnFocus.focus({ preventScroll: true });
  }
  lightboxReturnFocus = null;
}

function stepLightbox(direction) {
  if (lightboxItems.length === 0) return;
  lightboxIndex = (lightboxIndex + direction + lightboxItems.length) % lightboxItems.length;
  updateLightbox();
}

/* --------------------------------------------------------------------------
   Bakery tabs & specials
   -------------------------------------------------------------------------- */
let activeBakeryTab = BAKERY_TABS[0].id;

function renderBakeryTabs() {
  const tabs = $('#bakeryTabs');
  if (!tabs) return;
  tabs.innerHTML = BAKERY_TABS.map(
    (tab) => `<button
      class="bakery-tab"
      type="button"
      role="tab"
      id="bakery-tab-${tab.id}"
      data-bakery-tab="${tab.id}"
      aria-controls="bakeryContent"
      aria-selected="${tab.id === activeBakeryTab}"
      tabindex="${tab.id === activeBakeryTab ? '0' : '-1'}"
    >${esc(tab.label)}</button>`
  ).join('');
  syncScrollCues();
}

function renderBakeryContent() {
  const content = $('#bakeryContent');
  if (!content) return;
  const tab = BAKERY_TABS.find((item) => item.id === activeBakeryTab) || BAKERY_TABS[0];
  content.setAttribute('aria-labelledby', `bakery-tab-${tab.id}`);
  const intro = `<p class="bakery-content__intro">${esc(tab.intro)}</p>`;
  const lists = tab.lists
    .map((list) => {
      const items = list.items
        .map((item) => {
          if (typeof item === 'string') {
            return `<li class="bakery-item"><span>${esc(item)}</span></li>`;
          }
          return `<li class="bakery-item"><span>${esc(item.name)}</span><strong>${esc(item.price)}</strong></li>`;
        })
        .join('');
      return `<section class="bakery-list">
        <div class="bakery-list__head">
          <h3>${esc(list.title)}</h3>
          ${list.price ? `<span class="bakery-list__price">${esc(list.price)}</span>` : ''}
        </div>
        ${list.note ? `<p class="bakery-list__note">${esc(list.note)}</p>` : ''}
        <ul class="bakery-items">${items}</ul>
      </section>`;
    })
    .join('');
  content.innerHTML = intro + lists;
  content.scrollTop = 0;
}

function setBakeryTab(id) {
  if (!BAKERY_TABS.some((tab) => tab.id === id)) return;
  activeBakeryTab = id;
  $$('.bakery-tab').forEach((tab) => {
    const selected = tab.dataset.bakeryTab === id;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  renderBakeryContent();
  playSoftSwap($('#bakeryContent'));
}

function initBakery() {
  renderBakeryTabs();
  renderBakeryContent();

  const specials = $('#bakerySpecials');
  if (specials) {
    specials.innerHTML = BAKERY_SPECIALS.map(
      (item) => `<article class="bakery-special">
        <div>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.detail)}</p>
        </div>
      </article>`
    ).join('');
  }

  const tabs = $('#bakeryTabs');
  if (tabs) {
    tabs.addEventListener('click', (event) => {
      const tab = event.target.closest('.bakery-tab');
      if (tab) setBakeryTab(tab.dataset.bakeryTab);
    });
    tabs.addEventListener('keydown', (event) => {
      const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      const buttons = $$('.bakery-tab', tabs);
      const current = buttons.indexOf(document.activeElement);
      if (current === -1) return;
      event.preventDefault();
      let next = current;
      if (event.key === 'ArrowRight') next = (current + 1) % buttons.length;
      if (event.key === 'ArrowLeft') next = (current - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = buttons.length - 1;
      buttons[next].focus();
      setBakeryTab(buttons[next].dataset.bakeryTab);
    });
  }

  const openList = $('#openBakeryList');
  if (openList) {
    openList.addEventListener('click', (event) => openLightbox(BAKERY_PAGES, 0, event.currentTarget));
  }
}

/* --------------------------------------------------------------------------
   Gallery
   -------------------------------------------------------------------------- */
function renderGallery() {
  const grid = $('#galleryGrid');
  if (!grid) return;
  const featured = GALLERY.slice(0, 8);
  grid.innerHTML = featured
    .map(
      (item, index) => `<button
        class="gallery-item"
        type="button"
        data-gallery-index="${index}"
        aria-label="Open photo: ${esc(item.caption)}"
      >
        <img src="${item.src}" alt="${esc(item.alt)}" width="700" height="700" loading="lazy" decoding="async" />
        <span class="gallery-item__caption">
          <span>${esc(item.category)}</span>
          <strong>${esc(item.caption)}</strong>
        </span>
      </button>`
    )
    .join('');
}

function initGallery() {
  renderGallery();
  const grid = $('#galleryGrid');
  if (grid) {
    grid.addEventListener('click', (event) => {
      const button = event.target.closest('.gallery-item');
      if (!button) return;
      openLightbox(GALLERY, Number(button.dataset.galleryIndex), button);
    });
  }
  const openAll = $('#openGalleryBtn');
  if (openAll) {
    openAll.addEventListener('click', (event) => openLightbox(GALLERY, 0, event.currentTarget));
  }
  $('#lightboxClose').addEventListener('click', () => closeLightbox());
  $('#lightboxPrev').addEventListener('click', () => stepLightbox(-1));
  $('#lightboxNext').addEventListener('click', () => stepLightbox(1));
  $('#lightboxBackdrop').addEventListener('click', () => closeLightbox());
}

/* --------------------------------------------------------------------------
   Catering inquiry builder
   -------------------------------------------------------------------------- */
let cateringMessage = '';

function initCatering() {
  const dateInput = $('#catDate');
  const form = $('#cateringForm');
  if (!form) return;

  if (dateInput) dateInput.min = getEasternNow().dateStr;

  const error = $('#cateringError');
  const nameInput = $('#catName');
  const contactInput = $('#catContact');
  const clearError = () => {
    error.hidden = true;
    error.textContent = '';
    [nameInput, contactInput].forEach((input) => {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    });
  };
  nameInput.addEventListener('input', clearError);
  contactInput.addEventListener('input', clearError);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearError();

    const name = nameInput.value.trim();
    const contact = contactInput.value.trim();
    if (!name || !contact) {
      const missing = [];
      if (!name) missing.push(nameInput);
      if (!contact) missing.push(contactInput);
      missing.forEach((input) => {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', 'cateringError');
      });
      error.textContent = 'Please add your name and a phone number or email so we can reply.';
      error.hidden = false;
      missing[0].focus();
      return;
    }

    const dateValue = $('#catDate').value;
    const guestsValue = Number($('#catGuests').value);
    const notes = $('#catNotes').value.trim();

    const lines = [
      'Catering inquiry for Luberto’s Bakery & Deli',
      '',
      `Name: ${name}`,
      `Contact: ${contact}`
    ];
    if (dateValue) lines.push(`Event date: ${formatDateLong(dateValue)}`);
    if (Number.isFinite(guestsValue) && guestsValue > 0) lines.push(`Guests: ${Math.round(guestsValue)}`);
    if (notes) lines.push('', `Details: ${notes}`);
    lines.push('', 'Please let me know about availability, menu options and pricing. Thank you!');
    cateringMessage = lines.join('\n');

    $('#cateringPreview').textContent = cateringMessage;
    const subject = `Catering inquiry from ${name}${dateValue ? ` for ${formatDateShort(dateValue)}` : ''}`;
    $('#catEmailBtn').href = `mailto:${BUSINESS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(cateringMessage)}`;
    $('#catTextBtn').href = `${BUSINESS.smsHref}?body=${encodeURIComponent(cateringMessage)}`;

    form.hidden = true;
    const result = $('#cateringResult');
    result.hidden = false;
    playSoftSwap(result);
    result.focus({ preventScroll: true });
  });

  $('#catCopyBtn').addEventListener('click', async () => {
    const ok = await copyText(cateringMessage);
    showToast(ok ? 'Inquiry message copied' : 'Could not copy automatically. Please try email or text.');
    if (ok) {
      const button = $('#catCopyBtn');
      const original = button.textContent;
      button.textContent = 'Copied';
      window.setTimeout(() => {
        button.textContent = original;
      }, 1800);
    }
  });

  $('#catEditBtn').addEventListener('click', () => {
    $('#cateringResult').hidden = true;
    form.hidden = false;
    playSoftSwap(form);
    $('#catName').focus({ preventScroll: true });
  });
}

/* --------------------------------------------------------------------------
   Micro-interactions: pizza-box buttons, bag drops & dough press
   -------------------------------------------------------------------------- */
const motionTimers = new WeakMap();
const orderCtaTimers = new WeakMap();

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function retriggerClass(element, className, duration) {
  if (!element) return;
  const hadClass = element.classList.contains(className);
  element.classList.remove(className);
  if (hadClass) void element.offsetWidth;
  element.classList.add(className);
  let timers = motionTimers.get(element);
  if (!timers) {
    timers = {};
    motionTimers.set(element, timers);
  }
  window.clearTimeout(timers[className]);
  timers[className] = window.setTimeout(() => element.classList.remove(className), duration);
}

function playSoftSwap(element) {
  if (!element || prefersReducedMotion) return;
  if (typeof element.animate === 'function') {
    element.getAnimations().forEach((animation) => {
      if (animation.id === 'soft-swap') animation.cancel();
    });
    element.animate(
      [
        { opacity: 0.35, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'none' }
      ],
      { id: 'soft-swap', duration: 260, easing: 'cubic-bezier(0.22, 0.8, 0.28, 1)' }
    );
    return;
  }
  retriggerClass(element, 'is-swapping', 300);
}

function playOrderBoxReopen(button) {
  if (!button || prefersReducedMotion || window.matchMedia('(max-width: 900px)').matches) return;
  button.style.setProperty('--box-twist', `${randomBetween(-1.2, 1.2).toFixed(2)}deg`);
  retriggerClass(button, 'is-box-reopen', 700);
}

function settleOrderBox(button) {
  if (!button) return;
  button.classList.remove('is-box-pressed', 'is-box-reopen');
  button.style.transition = 'none';
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      button.style.transition = '';
    });
  });
}

function handleOrderCta(button, event) {
  if (!button || orderCtaTimers.has(button)) return;
  button.classList.remove('is-box-pressed');
  if (prefersReducedMotion || window.matchMedia('(max-width: 900px)').matches) {
    orderCtaTimers.delete(button);
    settleOrderBox(button);
    openOrderModal(button, button.dataset.openOrder || 'menu');
    return;
  }
  playOrderBoxReopen(button);
  const delay = event && event.detail === 0 ? 130 : 235;
  const timer = window.setTimeout(() => {
    orderCtaTimers.delete(button);
    settleOrderBox(button);
    openOrderModal(button, button.dataset.openOrder || 'menu');
  }, delay);
  orderCtaTimers.set(button, timer);
}

function bindOrderBoxPress(button) {
  if (!button) return;
  button.addEventListener('pointerdown', (event) => {
    if (prefersReducedMotion || (event.pointerType === 'mouse' && event.button !== 0)) return;
    button.style.setProperty('--box-twist', `${randomBetween(-1.1, 1.1).toFixed(2)}deg`);
    button.classList.remove('is-box-reopen');
    button.classList.add('is-box-pressed');
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((type) => {
    button.addEventListener(type, () => button.classList.remove('is-box-pressed'));
  });
}

function wobbleBag() {
  if (prefersReducedMotion) return;
  $$('.bag-icon').forEach((icon) => {
    icon.style.setProperty('--wobble-dir', Math.random() > 0.5 ? '1' : '-1');
    retriggerClass(icon, 'is-wobbling', 680);
  });
}

function bumpCountBadges() {
  if (prefersReducedMotion) return;
  $$('[data-count]').forEach((badge) => retriggerClass(badge, 'is-bumping', 560));
}

function launchBagFlight(source) {
  if (prefersReducedMotion) return;
  const target = $('#openOrderBtn .bag-icon') || $('.bag-icon');
  if (!target || !source || typeof Element.prototype.animate !== 'function') {
    wobbleBag();
    bumpCountBadges();
    return;
  }
  const sourceRect = source.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  if (!sourceRect.width || !targetRect.width) return;
  const startX = sourceRect.left + sourceRect.width / 2;
  const startY = sourceRect.top + sourceRect.height / 2;
  const endX = targetRect.left + targetRect.width / 2;
  const endY = targetRect.top + targetRect.height * 0.58;
  const dx = endX - startX;
  const dy = endY - startY;
  const lift = Math.min(120, Math.max(42, Math.hypot(dx, dy) * 0.2));
  const drift = randomBetween(-28, 28);
  const spin = randomBetween(-26, 26);
  const token = document.createElement('span');
  token.className = 'fly-to-bag';
  token.setAttribute('aria-hidden', 'true');
  document.body.appendChild(token);
  const motion = token.animate(
    [
      {
        transform: `translate3d(${startX - 10}px, ${startY - 9}px, 0) scale(.72) rotate(${(spin * 0.2).toFixed(1)}deg)`,
        opacity: 0,
        easing: 'cubic-bezier(.2, .7, .3, 1)'
      },
      {
        transform: `translate3d(${(startX + dx * 0.5 + drift).toFixed(1)}px, ${(startY + dy * 0.34 - lift).toFixed(1)}px, 0) scale(1.06) rotate(${(spin * 0.6).toFixed(1)}deg)`,
        opacity: 1,
        offset: 0.46,
        easing: 'cubic-bezier(.42, 0, .72, .5)'
      },
      {
        transform: `translate3d(${(endX - 10 + drift * 0.12).toFixed(1)}px, ${(endY - 9).toFixed(1)}px, 0) scale(.5) rotate(${spin.toFixed(1)}deg)`,
        opacity: 1,
        offset: 0.9,
        easing: 'cubic-bezier(.55, 0, 1, .45)'
      },
      {
        transform: `translate3d(${(endX - 10).toFixed(1)}px, ${(endY - 2).toFixed(1)}px, 0) scale(.16) rotate(${(spin * 1.3).toFixed(1)}deg)`,
        opacity: 0
      }
    ],
    { duration: 640, fill: 'forwards' }
  );
  const cleanup = () => token.remove();
  if (motion.finished && typeof motion.finished.then === 'function') motion.finished.then(cleanup).catch(cleanup);
  else window.setTimeout(cleanup, 700);
  window.setTimeout(() => {
    wobbleBag();
    bumpCountBadges();
  }, 560);
}

function initDoughPress() {
  const containers = [$('#menuList'), $('#orderMenuList')].filter(Boolean);
  if (!containers.length) return;
  let activePress = null;

  const releasePress = () => {
    if (!activePress) return;
    activePress.item.classList.remove('is-pressed');
    activePress = null;
  };

  containers.forEach((container) => {
    container.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const item = event.target.closest('.menu-item');
      if (!item || !container.contains(item)) return;
      releasePress();
      activePress = { item, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
      item.classList.add('is-pressed');
    });

    container.addEventListener('keydown', (event) => {
      if ((event.key !== 'Enter' && event.key !== ' ') || event.repeat) return;
      const button = event.target.closest('.add-btn');
      if (!button) return;
      const item = button.closest('.menu-item');
      if (!item) return;
      retriggerClass(item, 'is-pressed', 230);
    });
  });

  window.addEventListener(
    'pointermove',
    (event) => {
      if (!activePress || event.pointerId !== activePress.pointerId || activePress.moved) return;
      if (Math.hypot(event.clientX - activePress.x, event.clientY - activePress.y) > 10) {
        activePress.moved = true;
        activePress.item.classList.remove('is-pressed');
      }
    },
    { passive: true }
  );

  window.addEventListener('pointerup', (event) => {
    if (!activePress || event.pointerId !== activePress.pointerId) return;
    releasePress();
  });

  window.addEventListener('pointercancel', (event) => {
    if (activePress && event.pointerId === activePress.pointerId) releasePress();
  });
  window.addEventListener('blur', releasePress);
}

/* --------------------------------------------------------------------------
   Header, mobile navigation, scroll reveal & page boot
   -------------------------------------------------------------------------- */
function initHeader() {
  const header = $('#siteHeader');
  if (!header) return;
  const setOffset = () => {
    document.documentElement.style.setProperty('--header-offset', `${header.offsetHeight}px`);
  };
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  setOffset();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', setOffset);
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(setOffset).observe(header);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(setOffset).catch(() => {});
  }
}

function initActiveNav() {
  const nav = $('.nav__links');
  const links = nav ? $$('a', nav) : [];
  if (!nav || links.length === 0) return;
  const header = $('#siteHeader');
  const items = links
    .map((link) => {
      const href = link.getAttribute('href') || '';
      return { link, section: href.startsWith('#') ? document.getElementById(href.slice(1)) : null };
    })
    .filter((item) => item.section);
  if (items.length === 0) return;

  const indicator = document.createElement('span');
  indicator.className = 'nav__indicator';
  indicator.setAttribute('aria-hidden', 'true');
  nav.appendChild(indicator);

  let currentId = '';
  let frame = 0;
  let activeLink = null;
  let hoverLink = null;
  let focusLink = null;
  let pressedLink = null;
  let pressedTimer = 0;
  let placed = false;
  let currentPos = null;

  const targetLink = () => hoverLink || focusLink || pressedLink || activeLink || links[0];

  const rectInNav = (element) => {
    const navRect = nav.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    return { left: rect.left - navRect.left + nav.scrollLeft, width: rect.width };
  };

  const placeIndicator = (pos) => {
    indicator.style.transform = `translate3d(${pos.left}px, 0, 0) scaleX(${pos.width / 100})`;
  };

  let transitionResetFrame = 0;
  const jumpIndicator = (pos) => {
    indicator.style.transition = 'none';
    placeIndicator(pos);
    window.cancelAnimationFrame(transitionResetFrame);
    transitionResetFrame = window.requestAnimationFrame(() => {
      transitionResetFrame = window.requestAnimationFrame(() => {
        indicator.style.transition = '';
      });
    });
  };

  const moveIndicator = (link, immediate = false) => {
    if (!link) return;
    const next = rectInNav(link);
    const prev = currentPos;
    if (prev && Math.abs(prev.left - next.left) < 0.5 && Math.abs(prev.width - next.width) < 0.5) return;
    currentPos = next;
    if (!placed) {
      jumpIndicator(next);
      indicator.classList.add('is-ready');
      placed = true;
      return;
    }
    if (immediate || prefersReducedMotion) {
      jumpIndicator(next);
      return;
    }
    placeIndicator(next);
  };

  const revealLink = (link) => {
    if (nav.scrollWidth <= nav.clientWidth + 1) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const pad = 16;
    let left = nav.scrollLeft;
    if (linkRect.left < navRect.left + pad) left += linkRect.left - navRect.left - pad;
    else if (linkRect.right > navRect.right - pad) left += linkRect.right - navRect.right + pad;
    if (left === nav.scrollLeft) return;
    nav.scrollTo({ left, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const syncOverflow = () => {
    const max = nav.scrollWidth - nav.clientWidth;
    nav.classList.toggle('is-overflowing', max > 1 && nav.scrollLeft < max - 1);
  };

  const setActive = (id) => {
    if (id === currentId) return;
    currentId = id;
    let nextActive = null;
    items.forEach(({ link }) => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
        nextActive = link;
      } else {
        link.removeAttribute('aria-current');
      }
    });
    activeLink = nextActive;
    pressedLink = null;
    window.clearTimeout(pressedTimer);
    if (activeLink) {
      revealLink(activeLink);
      moveIndicator(targetLink());
    }
  };

  const update = () => {
    frame = 0;
    const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    const marker = headerBottom + 96;
    let activeId = items[0].section.id;
    items.forEach(({ section }) => {
      if (section.getBoundingClientRect().top <= marker) activeId = section.id;
    });
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) activeId = items[items.length - 1].section.id;
    setActive(activeId);
    syncOverflow();
  };

  const requestUpdate = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(update);
  };

  const linkFrom = (event) => {
    const link = event.target.closest ? event.target.closest('a') : null;
    return link && nav.contains(link) ? link : null;
  };

  const refresh = () => moveIndicator(targetLink());

  nav.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch') return;
    const link = linkFrom(event);
    if (!link || link === hoverLink) return;
    hoverLink = link;
    refresh();
  });
  nav.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'touch' || !hoverLink) return;
    hoverLink = null;
    refresh();
  });
  nav.addEventListener('focusin', (event) => {
    const link = linkFrom(event);
    if (!link || link === focusLink || !link.matches(':focus-visible')) return;
    focusLink = link;
    refresh();
  });
  nav.addEventListener('focusout', (event) => {
    if (!focusLink || (event.relatedTarget && nav.contains(event.relatedTarget))) return;
    focusLink = null;
    refresh();
  });
  nav.addEventListener('click', (event) => {
    const link = linkFrom(event);
    if (!link) return;
    if (link !== activeLink) {
      pressedLink = link;
      window.clearTimeout(pressedTimer);
      pressedTimer = window.setTimeout(() => {
        if (pressedLink !== link) return;
        pressedLink = null;
        refresh();
      }, 1400);
    }
    moveIndicator(link);
  });

  const onResize = () => {
    requestUpdate();
    moveIndicator(targetLink(), true);
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  nav.addEventListener('scroll', syncOverflow, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('hashchange', () => window.setTimeout(requestUpdate, 60));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => moveIndicator(targetLink(), true)).catch(() => {});
  }
  update();
}

function initSectionScroll() {
  if (prefersReducedMotion) return;
  const header = $('#siteHeader');
  let frame = 0;

  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const cancel = () => {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    document.documentElement.classList.remove('is-auto-scrolling');
  };

  const animateTo = (target, id) => {
    const headerHeight = header ? header.offsetHeight : 0;
    const rawTop = id === 'top' || id === 'main' ? 0 : target.getBoundingClientRect().top + window.scrollY - headerHeight;
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const destination = Math.max(0, Math.min(max, Math.round(rawTop)));
    const start = window.scrollY;
    const distance = destination - start;
    if (Math.abs(distance) < 2) return;
    const duration = Math.round(Math.min(820, Math.max(380, Math.sqrt(Math.abs(distance)) * 15)));
    const startedAt = performance.now();
    document.documentElement.classList.add('is-auto-scrolling');
    const step = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      window.scrollTo({ top: start + distance * easeInOutCubic(progress), behavior: 'instant' });
      if (progress < 1) {
        frame = window.requestAnimationFrame(step);
      } else {
        frame = 0;
        document.documentElement.classList.remove('is-auto-scrolling');
      }
    };
    frame = window.requestAnimationFrame(step);
  };

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link || link.classList.contains('skip-link')) return;
    const id = link.getAttribute('href').slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    event.preventDefault();
    cancel();
    if (window.location.hash !== `#${id}`) {
      try {
        window.history.pushState(null, '', `#${id}`);
      } catch (error) {
        // Keep scrolling even if the URL cannot change.
      }
    }
    if (id !== 'top' && id !== 'main' && target.matches('section[id]')) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    animateTo(target, id);
  });

  window.addEventListener('wheel', cancel, { passive: true });
  window.addEventListener('touchstart', cancel, { passive: true });
  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) cancel();
  });
}

const scrollCueSyncs = [];

function syncScrollCues() {
  scrollCueSyncs.forEach((sync) => sync());
}

function registerScrollCue(container) {
  if (!container) return;
  const sync = () => {
    const max = container.scrollWidth - container.clientWidth;
    container.classList.toggle('is-overflowing', max > 1 && container.scrollLeft < max - 1);
  };
  container.addEventListener('scroll', sync, { passive: true });
  scrollCueSyncs.push(sync);
  sync();
}

function initReveal() {
  const elements = $$('.reveal');
  if (elements.length === 0) return;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    elements.forEach((element) => element.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
  );
  elements.forEach((element) => {
    element.classList.add('is-pending');
    observer.observe(element);
  });
}

function initGlobalKeys() {
  document.addEventListener('keydown', (event) => {
    const lightbox = $('#lightbox');
    const orderModal = $('#orderModal');
    if (lightbox && !lightbox.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepLightbox(1);
      } else {
        trapFocus(event, lightbox);
      }
      return;
    }
    const mapDialog = $('#mapDialog');
    if (mapDialog && !mapDialog.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMapDialog();
      } else {
        trapFocus(event, $('#mapDialogPanel') || mapDialog);
      }
      return;
    }
    if (orderModal && orderModalOpen) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeOrderModal();
      } else {
        trapFocus(event, $('#orderPanel') || orderModal);
      }
      return;
    }
  });
}

function initFooter() {
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
}

function init() {
  updateOpenStatus();
  window.setInterval(updateOpenStatus, 60000);
  initHeader();
  initActiveNav();
  initSectionScroll();
  initOrdering();
  scheduleOrderPrewarm();
  initMenu();
  initDoughPress();
  initBakery();
  initCatering();
  initGallery();
  initLocationMap();
  initReveal();
  initGlobalKeys();
  initFooter();
  ['#menuTabs', '#bakeryTabs', '#orderTabs'].forEach((selector) => registerScrollCue($(selector)));
  window.addEventListener('resize', syncScrollCues);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncScrollCues).catch(() => {});
  }
}

init();

