/* ============================================
   AvoFuel 🥑 — Calorie Tracker
   Front-end app: photo upload + manual logging
   with an AI calorie estimator (Claude vision).
   ============================================ */

(function () {
  'use strict';

  // ========== State ==========
  const STORAGE_KEY = 'avofuel.v1';
  const state = {
    meals: [],           // {id, date, time, type, name, kcal, photo, p, c, f, notes}
    settings: {
      name: '',
      age: 28,
      sex: 'female',
      height: 170,
      weight: 65,
      activity: 1.4,
      goal: 'maintain',
      calOverride: '',
      apiKey: '',
      model: 'claude-sonnet-5',
    },
    editingId: null,
    currentPhoto: null,
    currentType: 'breakfast',
    selectedItems: [],
    logRange: 30,
  };

  // ========== Helpers ==========
  const $ = sel => document.querySelector(sel);
  const $$ = sel => document.querySelectorAll(sel);
  const uid = () => Math.random().toString(36).slice(2, 10);
  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function fmtDate(iso, opts) {
    return new Date(iso + 'T00:00:00').toLocaleDateString(undefined, opts || { weekday: 'long', month: 'long', day: 'numeric' });
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function greet() {
    const h = new Date().getHours();
    return h < 12 ? 'good morning' : h < 18 ? 'good afternoon' : 'good evening';
  }

  // Toast
  let toastTimer = null;
  function toast(msg) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  // ========== Persistence ==========
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      state.meals = data.meals || [];
      if (data.settings) state.settings = { ...state.settings, ...data.settings };
    } catch (e) { console.warn('load failed', e); }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ meals: state.meals, settings: state.settings })); }
    catch (e) {
      // localStorage might be too small because of photos
      try {
        const stripped = state.meals.map(m => ({ ...m, photo: null }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ meals: stripped, settings: state.settings }));
        toast('saved without photos — storage limit 🥑');
      } catch (e2) { toast('could not save 🥑'); }
    }
  }

  // ========== Calorie / macro math ==========
  function bmr(s) {
    const base = 10 * s.weight + 6.25 * s.height - 5 * s.age;
    return s.sex === 'male' ? base + 5 : base - 161;
  }
  function tdee(b, a) { return b * a; }
  function calorieTarget() {
    const s = state.settings;
    if (s.calOverride) return Number(s.calOverride);
    let t = tdee(bmr(s), s.activity);
    if (s.goal === 'lose') t -= 500;
    if (s.goal === 'gain') t += 300;
    return Math.round(t);
  }
  function macroGoals(kcal) {
    return {
      p: Math.round((kcal * 0.30) / 4),
      c: Math.round((kcal * 0.40) / 4),
      f: Math.round((kcal * 0.30) / 9),
    };
  }
  function itemMacros(item) {
    const food = FOODS.find(f => f.id === item.foodId);
    if (!food) return { kcal: 0, p: 0, c: 0, f: 0 };
    const k = (item.grams || 100) / 100;
    return { kcal: food.kcal * k, p: food.p * k, c: food.c * k, f: food.f * k };
  }
  function mealMacros(meal) {
    if (!meal.items || !meal.items.length) {
      return { kcal: meal.kcal || 0, p: meal.p || 0, c: meal.c || 0, f: meal.f || 0 };
    }
    return meal.items.reduce((acc, it) => {
      const m = itemMacros(it);
      acc.kcal += m.kcal; acc.p += m.p; acc.c += m.c; acc.f += m.f;
      return acc;
    }, { kcal: 0, p: 0, c: 0, f: 0 });
  }
  function dayMacros(iso) {
    return state.meals.filter(m => m.date === iso).reduce((acc, m) => {
      const x = mealMacros(m);
      acc.kcal += x.kcal; acc.p += x.p; acc.c += x.c; acc.f += x.f;
      return acc;
    }, { kcal: 0, p: 0, c: 0, f: 0 });
  }

  // ========== Meal rendering ==========
  function mealCard(m) {
    const mac = mealMacros(m);
    const photo = m.photo
      ? `<img class="meal__photo" src="${escapeHtml(m.photo)}" alt="" />`
      : `<div class="meal__photo placeholder">${m.icon || '🥑'}</div>`;
    const itemsText = (m.items || []).map(it => {
      const f = FOODS.find(x => x.id === it.foodId);
      if (!f) return '';
      return `${f.emoji || ''} ${f.name}`.trim();
    }).filter(Boolean).join(' · ') || escapeHtml(m.name || 'Meal');

    return `
      <div class="meal" data-id="${m.id}">
        ${photo}
        <div class="meal__main">
          <div class="meal__type">${escapeHtml(m.type)}</div>
          <div class="meal__title">${itemsText}</div>
          ${m.notes ? `<div class="meal__items" style="font-style:italic;color:var(--muted);">${escapeHtml(m.notes)}</div>` : ''}
        </div>
        <div class="meal__actions">
          <div class="meal__kcal">${Math.round(mac.kcal)}<small>kcal</small></div>
          <div style="display:flex;gap:4px;">
            <button class="icon-btn" data-act="edit" title="Edit">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>
            </button>
            <button class="icon-btn danger" data-act="del" title="Delete">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14"/></svg>
            </button>
          </div>
        </div>
      </div>`;
  }
  function bindMealActions(root) {
    $$(root + ' .meal').forEach(el => {
      const id = el.dataset.id;
      el.querySelector('[data-act="edit"]')?.addEventListener('click', () => openMealModal(id));
      el.querySelector('[data-act="del"]')?.addEventListener('click', () => {
        if (confirm('Delete this meal? 🥑')) {
          state.meals = state.meals.filter(m => m.id !== id);
          saveState(); renderAll();
          toast('Meal deleted 🥑');
        }
      });
    });
  }

  // ========== Views: Today ==========
  function renderToday() {
    const iso = todayISO();
    const day = dayMacros(iso);
    const goal = calorieTarget();
    const goals = macroGoals(goal);
    const eaten = Math.round(day.kcal);
    const left = Math.max(0, goal - eaten);
    const pct = Math.min(1, eaten / goal);

    $('#greet').textContent = state.settings.name ? `${greet()}, ${escapeHtml(state.settings.name)} 🥑` : `${greet()} 🥑`;
    $('#todayLabel').textContent = fmtDate(iso);

    $('#caloriesLeft').textContent = left.toLocaleString();
    $('#caloriesEaten').textContent = `${eaten.toLocaleString()} of ${goal.toLocaleString()} kcal`;

    const ring = $('#ringFill');
    const C = 2 * Math.PI * 52;
    ring.setAttribute('stroke-dasharray', C.toFixed(2));
    ring.setAttribute('stroke-dashoffset', (C * (1 - pct)).toFixed(2));

    $('#pVal').textContent = Math.round(day.p);
    $('#pGoal').textContent = goals.p;
    $('#cVal').textContent = Math.round(day.c);
    $('#cGoal').textContent = goals.c;
    $('#fVal').textContent = Math.round(day.f);
    $('#fGoal').textContent = goals.f;
    $('#barP').style.width = Math.min(100, (day.p / goals.p) * 100) + '%';
    $('#barC').style.width = Math.min(100, (day.c / goals.c) * 100) + '%';
    $('#barF').style.width = Math.min(100, (day.f / goals.f) * 100) + '%';

    const list = state.meals
      .filter(m => m.date === iso)
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    $('#mealCount').textContent = `${list.length} item${list.length === 1 ? '' : 's'}`;
    const ml = $('#mealList');
    if (!list.length) {
      ml.innerHTML = `
        <div class="empty">
          <div class="empty__icon">🥑</div>
          <div class="empty__title">no meals logged yet</div>
          <div>tap <strong>add meal</strong> to snap a photo or search a food 🥑</div>
        </div>`;
      return;
    }
    ml.innerHTML = list.map(mealCard).join('');
    bindMealActions('#mealList');
  }

  // ========== Views: Log ==========
  function renderLog() {
    const range = state.logRange;
    const now = new Date();
    const cutoff = new Date(now);
    if (range !== 'all') cutoff.setDate(now.getDate() - Number(range) + 1);

    const days = {};
    state.meals.forEach(m => {
      if (range !== 'all' && new Date(m.date) < cutoff) return;
      (days[m.date] = days[m.date] || []).push(m);
    });
    const dates = Object.keys(days).sort((a, b) => b.localeCompare(a));
    const grid = $('#logGrid');

    if (!dates.length) {
      grid.innerHTML = `<div class="empty"><div class="empty__icon">📒</div><div class="empty__title">no meals in this range</div></div>`;
      return;
    }

    grid.innerHTML = dates.map(d => {
      const meals = days[d].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      const tot = meals.reduce((acc, m) => ({ kcal: acc.kcal + mealMacros(m).kcal }), { kcal: 0 });
      const minis = meals.map(m => {
        const f = m.items?.[0] ? FOODS.find(x => x.id === m.items[0].foodId) : null;
        const photo = m.photo
          ? `<img class="log-mini__img" src="${escapeHtml(m.photo)}" alt="" />`
          : `<div class="log-mini__img placeholder">${f?.emoji || m.icon || '🥑'}</div>`;
        return `<div class="log-mini"><div class="log-mini__name">${f?.name || m.name || 'meal'}</div><div class="log-mini__kcal">${Math.round(mealMacros(m).kcal)} kcal</div>${photo}</div>`;
      }).join('');
      return `
        <div class="log-day">
          <div class="log-day__head">
            <div class="log-day__date">${fmtDate(d, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
            <div class="log-day__kcal"><strong>${Math.round(tot.kcal)}</strong> kcal</div>
          </div>
          <div class="log-day__meals">${minis}</div>
        </div>`;
    }).join('');
  }

  // ========== Views: Insights ==========
  function renderInsights() {
    const now = new Date();
    let total7 = 0, days7 = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(now); d.setDate(now.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const day = dayMacros(iso);
      if (day.kcal > 0) { total7 += day.kcal; days7++; }
    }
    $('#avg7').textContent = days7 ? Math.round(total7 / days7).toLocaleString() : '—';

    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date(now); d.setDate(now.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      if (dayMacros(iso).kcal > 0) streak++;
      else if (i > 0) break;
    }
    $('#streak').textContent = streak;
    $('#totalMeals').textContent = state.meals.length.toLocaleString();

    renderChart();
  }

  function renderChart() {
    const chart = $('#chart');
    if (!chart) return;
    const now = new Date();
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now); d.setDate(now.getDate() - i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      days.push({ iso, kcal: Math.round(dayMacros(iso).kcal), day: d.getDate() });
    }
    const goal = calorieTarget();
    const max = Math.max(goal, ...days.map(d => d.kcal), 1);
    const w = chart.clientWidth || 600;
    const h = 220;
    const pad = { l: 36, r: 12, t: 14, b: 28 };
    const innerW = w - pad.l - pad.r;
    const innerH = h - pad.t - pad.b;
    const barW = innerW / days.length * 0.7;
    const gap = innerW / days.length * 0.3;
    const goalY = pad.t + innerH * (1 - goal / max);

    let bars = '';
    let labels = '';
    days.forEach((d, i) => {
      const x = pad.l + i * (innerW / days.length) + gap / 2;
      const bh = (d.kcal / max) * innerH;
      const y = pad.t + (innerH - bh);
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="5" fill="url(#barG)" />
               <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="10" fill="#3f6321" font-weight="700">${d.kcal || ''}</text>`;
      // Show every 5th day label
      if (i % 5 === 0 || i === days.length - 1) {
        labels += `<text x="${(x + barW / 2).toFixed(1)}" y="${(h - 10).toFixed(1)}" text-anchor="middle" font-size="10" fill="#5b574e" font-weight="600">${d.day}</text>`;
      }
    });

    chart.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none">
        <defs>
          <linearGradient id="barG" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stop-color="#8fc460" />
            <stop offset="100%" stop-color="#54832d" />
          </linearGradient>
        </defs>
        <line x1="${pad.l}" x2="${w - pad.r}" y1="${goalY.toFixed(1)}" y2="${goalY.toFixed(1)}" stroke="#c5a368" stroke-dasharray="5 4" stroke-width="1.5" />
        <text x="${w - pad.r}" y="${(goalY - 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#a37f4a" font-weight="700">goal ${goal}</text>
        ${bars}
        ${labels}
      </svg>`;
  }

  // ========== Views: Monthly ==========
  let monthlyCursor = new Date();
  function renderMonthly() {
    const y = monthlyCursor.getFullYear();
    const m = monthlyCursor.getMonth();
    const first = new Date(y, m, 1);
    const last = new Date(y, m + 1, 0);
    const startWeekday = first.getDay();
    const totalDays = last.getDate();

    $('#monthTitle').textContent = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

    // Per-day totals
    const dayTotals = {};
    state.meals.forEach(meal => {
      const d = new Date(meal.date + 'T00:00:00');
      if (d.getFullYear() === y && d.getMonth() === m) {
        dayTotals[meal.date] = (dayTotals[meal.date] || 0) + Math.round(mealMacros(meal).kcal);
      }
    });

    // Month stats
    let totalKcal = 0, daysLogged = 0, best = { date: null, val: 0 };
    Object.entries(dayTotals).forEach(([d, v]) => {
      totalKcal += v;
      daysLogged++;
      if (v > best.val) best = { date: d, val: v };
    });
    const monthlyMeals = state.meals.filter(meal => {
      const d = new Date(meal.date + 'T00:00:00');
      return d.getFullYear() === y && d.getMonth() === m;
    }).length;
    const dailyAvg = daysLogged ? Math.round(totalKcal / daysLogged) : 0;

    $('#monthTotal').textContent = totalKcal.toLocaleString();
    $('#monthLogged').textContent = daysLogged;
    $('#monthMeals').textContent = monthlyMeals;
    $('#monthBest').textContent = best.date
      ? `${best.val.toLocaleString()} on ${fmtDate(best.date, { month: 'short', day: 'numeric' })}`
      : '—';

    // Build grid
    const cal = $('#monthCalendar');
    cal.innerHTML = '';
    ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].forEach(d => {
      cal.appendChild(htmlEl('div', { class: 'cal-head' }, d));
    });
    for (let i = 0; i < startWeekday; i++) {
      cal.appendChild(htmlEl('div', { class: 'cal-day empty' }));
    }
    const goal = calorieTarget();
    const todayK = todayISO();
    for (let day = 1; day <= totalDays; day++) {
      const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const val = dayTotals[iso] || 0;
      const isToday = iso === todayK;
      const tile = htmlEl('button', { class: 'cal-day' + (val > 0 ? ' has' : '') + (isToday ? ' today' : ''), 'data-date': iso }, '');
      // intensity tier
      let intensity = '';
      if (val > 0) {
        const pct = val / goal;
        if (pct >= 0.95 && pct <= 1.05) intensity = 'on';
        else if (pct > 1.05) intensity = 'over';
        else if (pct >= 0.6) intensity = 'high';
        else intensity = 'low';
        tile.classList.add('tier-' + intensity);
      }
      tile.innerHTML = `<span class="cal-day__num">${day}</span>${val > 0 ? `<span class="cal-day__kcal">${val}</span><span class="cal-day__avo">🥑</span>` : ''}`;
      tile.addEventListener('click', () => openDayModal(iso));
      cal.appendChild(tile);
    }
  }

  function openDayModal(iso) {
    $('#dayModalTitle').textContent = fmtDate(iso);
    const meals = state.meals
      .filter(m => m.date === iso)
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    const total = meals.reduce((s, m) => s + mealMacros(m).kcal, 0);
    $('#dayModalTotal').innerHTML = `<strong>${Math.round(total).toLocaleString()}</strong> kcal`;
    const list = $('#dayModalList');
    if (!meals.length) {
      list.innerHTML = `<div class="empty"><div class="empty__icon">🥑</div><div class="empty__title">no meals this day</div></div>`;
    } else {
      list.innerHTML = meals.map(mealCard).join('');
      bindMealActions('#dayModalList');
    }
    $('#dayModal').classList.add('is-open');
    $('#dayModal').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeDayModal() {
    $('#dayModal').classList.remove('is-open');
    $('#dayModal').setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Tiny DOM helper (since we're not using JSX)
  function htmlEl(tag, attrs, content) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === 'class') n.className = v;
      else if (k.startsWith('data-')) n.setAttribute(k, v);
      else n.setAttribute(k, v);
    });
    if (content != null) n.innerHTML = content;
    return n;
  }

  // ========== Views: Settings ==========
  function renderSettings() {
    const s = state.settings;
    $('#sName').value = s.name || '';
    $('#sAge').value = s.age;
    $('#sSex').value = s.sex;
    $('#sHeight').value = s.height;
    $('#sWeight').value = s.weight;
    $('#sActivity').value = s.activity;
    $('#sGoal').value = s.goal;
    $('#sCalOverride').value = s.calOverride || '';
    $('#sApiKey').value = s.apiKey || '';
    $('#sModel').value = s.model;
  }

  function renderAll() { renderToday(); renderLog(); renderInsights(); renderMonthly(); }

  // ========== Modal ==========
  function openMealModal(id) {
    state.editingId = id || null;
    state.currentPhoto = null;
    state.currentType = 'breakfast';
    state.selectedItems = [];

    if (id) {
      const m = state.meals.find(x => x.id === id);
      if (!m) return;
      state.editingId = id;
      state.currentType = m.type;
      state.currentPhoto = m.photo || null;
      state.selectedItems = (m.items || []).map(it => ({
        food: FOODS.find(f => f.id === it.foodId),
        grams: it.grams,
      })).filter(it => it.food);
      $('#mealNotes').value = m.notes || '';
      $('#modalTitle').textContent = 'edit meal 🥑';
    } else {
      $('#mealNotes').value = '';
      $('#modalTitle').textContent = 'snap your meal 🥑';
    }

    $$('.seg__btn').forEach(b => b.classList.toggle('is-active', b.dataset.type === state.currentType));
    $('#foodSearch').value = '';
    $('#suggest').hidden = true;
    $('#aiOutput').hidden = true;
    $('#aiOutput').innerHTML = '';
    $('#clearPhoto').hidden = !state.currentPhoto;
    $('#analyzeBtn').disabled = !state.currentPhoto || !state.settings.apiKey;
    renderPhotoPreview();
    renderSelected();
    recalcModalTotals();

    $('#mealModal').classList.add('is-open');
    $('#mealModal').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeMealModal() {
    $('#mealModal').classList.remove('is-open');
    $('#mealModal').setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function renderPhotoPreview() {
    const p = $('#photoPreview');
    if (state.currentPhoto) {
      p.innerHTML = `<img src="${state.currentPhoto}" alt="meal" />`;
      $('#clearPhoto').hidden = false;
    } else {
      p.innerHTML = `<span class="muted">📷 snap a photo or upload one 🥑</span>`;
      $('#clearPhoto').hidden = true;
    }
  }

  function renderSelected() {
    const c = $('#selected');
    if (!state.selectedItems.length) {
      c.innerHTML = '<div class="muted small" style="padding:10px 4px;">no foods yet — search above and tap to add 🥑</div>';
    } else {
      c.innerHTML = state.selectedItems.map((it, i) => {
        const f = it.food;
        const m = itemMacros({ foodId: f.id, grams: it.grams });
        return `
          <div class="sel-item" data-idx="${i}">
            <div>
              <div class="sel-item__name">${f.emoji || ''} ${escapeHtml(f.name)}</div>
              <div class="sel-item__kcal">${Math.round(m.kcal)} kcal · P ${m.p.toFixed(1)} · C ${m.c.toFixed(1)} · F ${m.f.toFixed(1)}</div>
            </div>
            <div class="qty">
              <button data-qty="-">−</button>
              <input type="number" value="${Math.round(it.grams)}" data-qty-input min="1" />
              <button data-qty="+">+</button>
            </div>
            <span class="muted small">g</span>
            <button class="icon-btn danger" data-remove="${i}">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          </div>`;
      }).join('');
    }
    bindSelectedActions();
    recalcModalTotals();
  }
  function bindSelectedActions() {
    $$('.sel-item').forEach(row => {
      const idx = Number(row.dataset.idx);
      row.querySelectorAll('[data-qty]').forEach(btn => {
        btn.addEventListener('click', () => {
          const delta = btn.dataset.qty === '+' ? 25 : -25;
          state.selectedItems[idx].grams = Math.max(1, state.selectedItems[idx].grams + delta);
          renderSelected();
        });
      });
      row.querySelector('[data-qty-input]').addEventListener('input', e => {
        const v = Math.max(1, Number(e.target.value) || 0);
        state.selectedItems[idx].grams = v;
        recalcModalTotals();
        const f = state.selectedItems[idx].food;
        const m = itemMacros({ foodId: f.id, grams: v });
        row.querySelector('.sel-item__kcal').textContent = `${Math.round(m.kcal)} kcal · P ${m.p.toFixed(1)} · C ${m.c.toFixed(1)} · F ${m.f.toFixed(1)}`;
      });
      row.querySelector('[data-remove]').addEventListener('click', () => {
        state.selectedItems.splice(idx, 1);
        renderSelected();
      });
    });
  }
  function recalcModalTotals() {
    const tot = state.selectedItems.reduce((acc, it) => {
      const m = itemMacros({ foodId: it.food.id, grams: it.grams });
      acc.kcal += m.kcal; acc.p += m.p; acc.c += m.c; acc.f += m.f;
      return acc;
    }, { kcal: 0, p: 0, c: 0, f: 0 });
    $('#modalKcal').textContent = Math.round(tot.kcal);
    $('#modalMacros').textContent = `P ${tot.p.toFixed(0)} · C ${tot.c.toFixed(0)} · F ${tot.f.toFixed(0)}`;
  }

  // ========== Search ==========
  function setupSearch() {
    const inp = $('#foodSearch');
    const sug = $('#suggest');
    inp.addEventListener('input', () => {
      const q = inp.value.trim().toLowerCase();
      if (!q) { sug.hidden = true; sug.innerHTML = ''; return; }
      const matches = FOODS.map(f => ({ f, score: scoreMatch(f, q) }))
        .filter(x => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 12);
      if (!matches.length) { sug.hidden = true; return; }
      sug.innerHTML = matches.map(({ f }) => `
        <div class="suggest__item" data-id="${f.id}">
          <div>
            <div class="suggest__name">${f.emoji || ''} ${escapeHtml(f.name)}</div>
            <div class="suggest__cat">${escapeHtml(f.cat)}</div>
          </div>
          <div class="suggest__kcal">${Math.round(f.kcal * (f.serving || 100) / 100)} kcal</div>
        </div>`).join('');
      sug.hidden = false;
      $$('.suggest__item', sug).forEach(el => {
        el.addEventListener('click', () => {
          const f = FOODS.find(x => x.id === el.dataset.id);
          const grams = f.serving || 100;
          const existing = state.selectedItems.find(it => it.food.id === f.id);
          if (existing) existing.grams += grams;
          else state.selectedItems.push({ food: f, grams });
          inp.value = ''; sug.hidden = true;
          renderSelected();
        });
      });
    });
    document.addEventListener('click', e => {
      if (!e.target.closest('.search') && !e.target.closest('#suggest')) sug.hidden = true;
    });
  }
  function scoreMatch(f, q) {
    const n = f.name.toLowerCase();
    if (n === q) return 100;
    if (n.startsWith(q)) return 80;
    if (n.includes(q)) return 60;
    if (f.cat.toLowerCase().includes(q)) return 30;
    if (n.split(/\s+/).some(w => w.startsWith(q))) return 50;
    return 0;
  }

  // ========== Photo ==========
  function setupPhoto() {
    $('#photoInput').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 8 * 1024 * 1024) { toast('photo is too large (max 8 MB) 🥑'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        downscaleImage(reader.result, 1200).then(small => {
          state.currentPhoto = small;
          renderPhotoPreview();
          $('#analyzeBtn').disabled = !state.settings.apiKey;
          if (!state.settings.apiKey) {
            toast('add an API key in Settings to analyze photos 🥑');
          }
        });
      };
      reader.readAsDataURL(file);
    });
    $('#clearPhoto').addEventListener('click', () => {
      state.currentPhoto = null;
      renderPhotoPreview();
      $('#analyzeBtn').disabled = true;
      $('#aiOutput').hidden = true;
    });
  }
  function downscaleImage(dataUrl, maxDim) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (Math.max(width, height) > maxDim) {
          if (width > height) { height = height * (maxDim / width); width = maxDim; }
          else { width = width * (maxDim / height); height = maxDim; }
        }
        const c = document.createElement('canvas');
        c.width = width; c.height = height;
        c.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  // ========== AI (Anthropic) ==========
  async function analyzePhoto() {
    if (!state.settings.apiKey) { toast('add an API key in Settings to use AI 🥑'); return; }
    if (!state.currentPhoto) return;

    const out = $('#aiOutput');
    out.hidden = false;
    out.innerHTML = '🧠 asking Claude to look at your meal…';

    const b64 = state.currentPhoto.split(',')[1];
    const model = state.settings.model || 'claude-sonnet-5';

    const prompt = `You are a nutrition assistant. Look at the meal photo and identify the foods and approximate portions in grams. Respond with strict JSON only (no prose, no markdown):
{
  "items": [{"name": string, "grams": number, "kcal": number}],
  "notes": "short observation (optional)"
}
Be realistic with portions. If unsure, give a best guess. Include calorie estimates per item.`;

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': state.settings.apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model,
          max_tokens: 800,
          system: prompt,
          messages: [{
            role: 'user',
            content: [
              { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: b64 } },
              { type: 'text', text: 'identify foods and approximate portions as strict JSON.' },
            ],
          }],
        }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`API ${res.status}: ${t.slice(0, 200)}`);
      }
      const data = await res.json();
      const text = data.content?.[0]?.text || '';
      const json = extractJson(text);

      if (!json?.items?.length) {
        out.innerHTML = `couldn't read foods from that photo. try again or add foods manually 🥑`;
        return;
      }

      const added = [];
      const missing = [];
      let totalKcal = 0;
      json.items.forEach(it => {
        const match = findBestFoodMatch(it.name);
        const grams = it.grams || 100;
        if (match) {
          state.selectedItems.push({ food: match, grams });
          added.push(`${grams}g ${match.name}`);
          totalKcal += (match.kcal * grams / 100);
        } else {
          missing.push(it.name);
          totalKcal += (it.kcal || 0);
        }
      });
      renderSelected();
      out.innerHTML = `<strong>🥑 detected:</strong> ${escapeHtml(added.join(', '))} (~${Math.round(totalKcal)} kcal)` +
        (missing.length ? `<br><span class="muted small">not in database: ${escapeHtml(missing.join(', '))}</span>` : '') +
        (json.notes ? `<br><span class="muted small">${escapeHtml(json.notes)}</span>` : '');
      toast('AI analysis added 🥑');
    } catch (e) {
      out.innerHTML = `<strong style="color:#b85c5c;">error:</strong> ${escapeHtml(e.message)}`;
      toast('AI analysis failed 🥑');
    }
  }
  function extractJson(text) {
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try { return JSON.parse(m[0]); } catch { return null; }
  }
  function findBestFoodMatch(name) {
    if (!name) return null;
    const q = name.toLowerCase();
    let best = null, bestScore = 0;
    FOODS.forEach(f => {
      const n = f.name.toLowerCase();
      let s = 0;
      if (n === q) s = 100;
      else if (n.includes(q) || q.includes(n)) s = 80;
      else {
        const a = new Set(n.split(/\s+/));
        const b = new Set(q.split(/\s+/));
        const inter = [...a].filter(x => b.has(x)).length;
        s = inter * 25;
      }
      if (s > bestScore) { bestScore = s; best = f; }
    });
    return bestScore >= 50 ? best : null;
  }

  async function testApiKey() {
    const key = $('#sApiKey').value.trim();
    if (!key) { toast('paste a key first 🥑'); return; }
    const status = $('#keyStatus');
    status.textContent = 'testing…';
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: $('#sModel').value,
          max_tokens: 20,
          messages: [{ role: 'user', content: 'ping' }],
        }),
      });
      if (res.ok) { status.textContent = '✓ key works'; }
      else { const t = await res.text(); status.textContent = `✗ ${res.status}: ${t.slice(0, 80)}`; }
    } catch (e) { status.textContent = '✗ ' + e.message; }
  }

  // ========== Tabs ==========
  function setupTabs() {
    $$('.tab').forEach(t => {
      t.addEventListener('click', () => {
        $$('.tab').forEach(x => x.classList.remove('is-active'));
        t.classList.add('is-active');
        const v = t.dataset.tab;
        $$('.view').forEach(x => x.classList.toggle('is-active', x.dataset.view === v));
        if (v === 'today') renderToday();
        if (v === 'log') renderLog();
        if (v === 'insights') { renderInsights(); }
        if (v === 'monthly') renderMonthly();
      });
    });
  }

  // ========== Save handlers ==========
  function saveMeal() {
    if (!state.selectedItems.length) { toast('add at least one food 🥑'); return; }
    const items = state.selectedItems.map(it => ({ foodId: it.food.id, grams: Math.round(it.grams) }));
    const notes = $('#mealNotes').value.trim();
    if (state.editingId) {
      const m = state.meals.find(x => x.id === state.editingId);
      Object.assign(m, { type: state.currentType, items, photo: state.currentPhoto, notes });
    } else {
      state.meals.push({
        id: uid(),
        date: todayISO(),
        time: new Date().toTimeString().slice(0, 5),
        type: state.currentType,
        items,
        photo: state.currentPhoto,
        notes,
        createdAt: Date.now(),
        icon: state.selectedItems[0]?.food?.emoji || '🥑',
      });
    }
    saveState();
    closeMealModal();
    renderAll();
    toast('saved 🥑');
  }
  function saveSettings() {
    const s = state.settings;
    s.name = $('#sName').value.trim();
    s.age = Number($('#sAge').value) || 28;
    s.sex = $('#sSex').value;
    s.height = Number($('#sHeight').value) || 170;
    s.weight = Number($('#sWeight').value) || 65;
    s.activity = Number($('#sActivity').value);
    s.goal = $('#sGoal').value;
    s.calOverride = $('#sCalOverride').value ? Number($('#sCalOverride').value) : '';
    s.apiKey = $('#sApiKey').value.trim();
    s.model = $('#sModel').value;
    saveState();
    renderAll();
    toast('settings saved 🥑');
  }

  // ========== Wire-up ==========
  function setupFilters() {
    $$('.filter-bar .chip').forEach(c => {
      c.addEventListener('click', () => {
        $$('.filter-bar .chip').forEach(x => x.classList.remove('is-active'));
        c.classList.add('is-active');
        state.logRange = c.dataset.range === 'all' ? 'all' : Number(c.dataset.range);
        renderLog();
      });
    });
  }
  function setupMealType() {
    $$('.seg__btn').forEach(b => {
      b.addEventListener('click', () => {
        $$('.seg__btn').forEach(x => x.classList.remove('is-active'));
        b.classList.add('is-active');
        state.currentType = b.dataset.type;
      });
    });
  }

  function setupMisc() {
    $('#openCamera').addEventListener('click', () => openMealModal());
    $('#saveMeal').addEventListener('click', saveMeal);
    $$('[data-close]').forEach(el => el.addEventListener('click', e => {
      const modal = e.target.closest('.modal');
      if (modal) {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }
    }));
    $('#analyzeBtn').addEventListener('click', analyzePhoto);
    $('#saveSettings').addEventListener('click', saveSettings);
    $('#testKey').addEventListener('click', testApiKey);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal.is-open').forEach(m => {
          m.classList.remove('is-open');
          m.setAttribute('aria-hidden', 'true');
          document.body.style.overflow = '';
        });
      }
    });

    // Export / Import / Reset
    $('#exportData').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ meals: state.meals, settings: state.settings }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `avofuel-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast('exported 🥑');
    });
    $('#importFile').addEventListener('change', e => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const data = JSON.parse(r.result);
          if (Array.isArray(data.meals)) state.meals = data.meals;
          if (data.settings) state.settings = { ...state.settings, ...data.settings };
          saveState(); renderAll(); renderSettings();
          toast('imported 🥑');
        } catch { toast('invalid JSON 🥑'); }
      };
      r.readAsText(f);
    });
    $('#resetDay').addEventListener('click', () => {
      const iso = todayISO();
      const n = state.meals.filter(m => m.date === iso).length;
      if (!n) { toast('nothing to clear today 🥑'); return; }
      if (confirm(`delete all ${n} meal(s) from today?`)) {
        state.meals = state.meals.filter(m => m.date !== iso);
        saveState(); renderAll();
        toast('today cleared 🥑');
      }
    });
    $('#resetAll').addEventListener('click', () => {
      if (!confirm('this deletes ALL meals and resets settings. continue?')) return;
      state.meals = [];
      state.settings = { name: '', age: 28, sex: 'female', height: 170, weight: 65, activity: 1.4, goal: 'maintain', calOverride: '', apiKey: '', model: 'claude-sonnet-5' };
      saveState(); renderAll(); renderSettings();
      toast('all cleared 🥑');
    });

    // Monthly view nav
    const prev = $('#prevMonth');
    const next = $('#nextMonth');
    if (prev) prev.addEventListener('click', () => { monthlyCursor = new Date(monthlyCursor.getFullYear(), monthlyCursor.getMonth() - 1, 1); renderMonthly(); });
    if (next) next.addEventListener('click', () => { monthlyCursor = new Date(monthlyCursor.getFullYear(), monthlyCursor.getMonth() + 1, 1); renderMonthly(); });
  }

  function init() {
    loadState();
    setupTabs();
    setupFilters();
    setupMealType();
    setupSearch();
    setupPhoto();
    setupMisc();
    renderSettings();
    renderAll();
    monthlyCursor = new Date();
    window.addEventListener('resize', () => {
      if ($('.view[data-view="insights"]')?.classList.contains('is-active')) renderChart();
    });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
