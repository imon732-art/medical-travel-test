// CareBridge admin panel. Builds its forms from SCHEMA, so adding a field means editing one line.
(() => {
  'use strict';

  const TOKEN_KEY = 'cb_admin_token';
  let token = sessionStorage.getItem(TOKEN_KEY) || '';
  let state = null; // { config, content, requests, statuses }
  let current = 'requests';
  let editing = null; // { index } or { index: -1 } for a new item

  // ---------- tiny DOM helpers (text is always set as text, never as HTML) ----------
  function el(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'on') for (const [ev, fn] of Object.entries(v)) n.addEventListener(ev, fn);
      else if (k === 'value') n.value = v;
      else if (v === true) n.setAttribute(k, '');
      else n.setAttribute(k, String(v));
    }
    for (const kid of kids.flat()) {
      if (kid === undefined || kid === null || kid === false) continue;
      n.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    }
    return n;
  }
  const $ = (s) => document.querySelector(s);
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // ---------- API ----------
  async function api(path, { method = 'GET', body } = {}) {
    const res = await fetch(path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    let data = {};
    try { data = await res.json(); } catch { /* empty body */ }
    if (res.status === 401 && path !== '/api/admin/login') { logout(true); throw new Error('Please log in again.'); }
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  async function reload() {
    state = await api('/api/admin/store');
  }

  // ---------- schema ----------
  const cityOpts = () => (state?.content.CITIES || []).map((c) => ({ value: c.id, label: c.en }));
  const hospOpts = () => (state?.content.HOSPITALS || []).map((h) => ({ value: h.id, label: h.name }));

  const SECTIONS = {
    requests: { label: 'Requests' },
    doctors: { label: 'Doctors', key: 'DOCTORS', name: 'doctor', fields: [
      { k: 'id', t: 'id', label: 'ID (auto)' }, { k: 'name', t: 'text', label: 'Name' },
      { k: 'city', t: 'select', label: 'City', options: cityOpts },
      { k: 'hospital', t: 'select', label: 'Hospital', options: hospOpts },
      { k: 'specialty', t: 'text', label: 'Specialty' }, { k: 'qual', t: 'text', label: 'Qualifications' },
      { k: 'exp', t: 'num', label: 'Years of experience' }, { k: 'fee', t: 'num', label: 'Consultation fee (INR)' },
      { k: 'langs', t: 'list', label: 'Languages (comma separated)' }, { k: 'slots', t: 'list', label: 'Sample time slots (comma separated)' },
      { k: 'gender', t: 'select', label: 'Gender', options: () => [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
      { k: 'photo', t: 'text', label: 'Photo initials (placeholder)' },
    ] },
    hospitals: { label: 'Hospitals', key: 'HOSPITALS', name: 'hospital', fields: [
      { k: 'id', t: 'id', label: 'ID (auto)' }, { k: 'name', t: 'text', label: 'Name' },
      { k: 'city', t: 'select', label: 'City', options: cityOpts },
      { k: 'dept', t: 'list', label: 'Departments (comma separated)' }, { k: 'beds', t: 'num', label: 'Beds' },
      { k: 'distanceKm', t: 'num', label: 'Distance from stay area (km)' },
      { k: 'cost', t: 'i18n', label: 'Estimated cost note' }, { k: 'photo', t: 'text', label: 'Photo initials (placeholder)' },
    ] },
    cities: { label: 'Cities', key: 'CITIES', name: 'city', fields: [
      { k: 'id', t: 'id', label: 'ID (lowercase, no spaces)' }, { k: 'en', t: 'text', label: 'Name (English)' },
      { k: 'bn', t: 'text', label: 'Name (বাংলা)' }, { k: 'live', t: 'bool', label: 'Live (not "coming soon")' },
    ] },
    ivf: { label: 'IVF & fertility', key: 'IVF', name: 'centre', fields: [
      { k: 'id', t: 'id', label: 'ID (auto)' }, { k: 'name', t: 'text', label: 'Name' },
      { k: 'city', t: 'select', label: 'City', options: cityOpts },
      { k: 'note', t: 'text', label: 'Services note' }, { k: 'cost', t: 'i18n', label: 'Cost note' },
      { k: 'photo', t: 'text', label: 'Photo initials (placeholder)' },
    ] },
    stays: { label: 'Stays', key: 'STAYS', name: 'stay', fields: [
      { k: 'id', t: 'id', label: 'ID (auto)' }, { k: 'name', t: 'text', label: 'Name' },
      { k: 'city', t: 'select', label: 'City', options: cityOpts },
      { k: 'type', t: 'text', label: 'Type (apartment, guesthouse, hotel)' },
      { k: 'bedrooms', t: 'num', label: 'Bedrooms' }, { k: 'guests', t: 'num', label: 'Max guests' },
      { k: 'distanceKm', t: 'num', label: 'Distance from hospital (km)' },
      { k: 'amenities', t: 'list', label: 'Amenities (comma separated)' },
      { k: 'daily', t: 'num', label: 'Daily price (INR)' }, { k: 'weekly', t: 'num', label: 'Weekly price (INR)' },
      { k: 'monthly', t: 'num', label: 'Monthly price (INR)' }, { k: 'photo', t: 'text', label: 'Photo initials (placeholder)' },
    ] },
    care: { label: 'Care staff', key: 'CARE', name: 'profile', fields: [
      { k: 'id', t: 'id', label: 'ID (auto)' }, { k: 'name', t: 'text', label: 'Name' },
      { k: 'city', t: 'select', label: 'City', options: cityOpts },
      { k: 'role', t: 'text', label: 'Role (caretaker, registered nurse)' },
      { k: 'gender', t: 'select', label: 'Gender', options: () => [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
      { k: 'exp', t: 'num', label: 'Years of experience' }, { k: 'langs', t: 'list', label: 'Languages (comma separated)' },
      { k: 'hourly', t: 'num', label: 'Hourly (INR)' }, { k: 'daily', t: 'num', label: 'Daily (INR)' },
      { k: 'monthly', t: 'num', label: 'Monthly (INR)' }, { k: 'photo', t: 'text', label: 'Photo initials (placeholder)' },
    ] },
    vehicles: { label: 'Vehicles', key: 'VEHICLES', name: 'vehicle', fields: [
      { k: 'id', t: 'id', label: 'ID (auto)' }, { k: 'name', t: 'text', label: 'Name' },
      { k: 'city', t: 'select', label: 'City', options: cityOpts },
      { k: 'type', t: 'text', label: 'Type (Sedan, SUV, MPV, Ambulance, Wheelchair-accessible)' },
      { k: 'seats', t: 'num', label: 'Seats' }, { k: 'facilities', t: 'list', label: 'Facilities (comma separated)' },
      { k: 'hourly', t: 'num', label: 'Hourly (INR)' }, { k: 'daily', t: 'num', label: 'Daily (INR)' },
      { k: 'photo', t: 'text', label: 'Photo initials (placeholder)' },
    ] },
    checkups: { label: 'Checkups', key: 'CHECKUPS', name: 'package', fields: [
      { k: 'id', t: 'id', label: 'ID (auto)' }, { k: 'name', t: 'text', label: 'Package name' },
      { k: 'city', t: 'select', label: 'City', options: cityOpts },
      { k: 'items', t: 'list', label: 'Included items (comma separated)' }, { k: 'price', t: 'num', label: 'Price (INR)' },
    ] },
    sight: { label: 'Sightseeing', key: 'SIGHTSEEING', name: 'trip', fields: [
      { k: 'id', t: 'id', label: 'ID (auto)' }, { k: 'name', t: 'text', label: 'Name' },
      { k: 'city', t: 'select', label: 'City', options: cityOpts },
      { k: 'duration', t: 'text', label: 'Duration' }, { k: 'price', t: 'num', label: 'Price (INR)' },
      { k: 'note', t: 'i18n', label: 'Note' },
    ] },
    faq: { label: 'FAQ', key: 'FAQ', name: 'question', fields: [
      { k: 'q', t: 'i18n', label: 'Question' }, { k: 'a', t: 'i18n', label: 'Answer' },
    ] },
    prices: { label: 'Prices' },
    visa: { label: 'Visa checklist' },
    settings: { label: 'Settings' },
  };

  const itemTitle = (sec, x) => {
    if (sec.key === 'FAQ') return x.q?.en || '(no question)';
    if (sec.key === 'CITIES') return x.en || x.id;
    return x.name || x.id || '(new)';
  };

  // ---------- auth ----------
  function showLogin() {
    $('#login').hidden = false;
    $('#console').hidden = true;
    $('#top-actions').hidden = true;
  }
  function showConsole() {
    $('#login').hidden = true;
    $('#console').hidden = false;
    $('#top-actions').hidden = false;
  }
  function logout(silent) {
    token = '';
    sessionStorage.removeItem(TOKEN_KEY);
    if (!silent) api('/api/admin/logout', { method: 'POST' }).catch(() => {});
    showLogin();
  }

  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget; // keep a reference: currentTarget is cleared after await
    const pw = form.password.value;
    $('#login-err').textContent = '';
    try {
      const r = await api('/api/admin/login', { method: 'POST', body: { password: pw } });
      token = r.token;
      sessionStorage.setItem(TOKEN_KEY, token);
      form.reset();
      await start();
    } catch (err) {
      $('#login-err').textContent = err.message;
    }
  });
  $('#logout').addEventListener('click', () => logout(false));

  // ---------- tabs ----------
  function drawTabs() {
    const tabs = $('#tabs');
    tabs.replaceChildren(...Object.entries(SECTIONS).map(([k, s]) =>
      el('button', { class: 'tab', type: 'button', role: 'tab', 'aria-selected': k === current ? 'true' : 'false',
        on: { click: () => { current = k; editing = null; drawTabs(); drawPanel(); } } }, s.label)));
  }

  function drawPanel() {
    const panel = $('#panel');
    panel.replaceChildren();
    if (current === 'requests') return drawRequests(panel);
    if (current === 'prices') return drawPrices(panel);
    if (current === 'visa') return drawVisa(panel);
    if (current === 'settings') return drawSettings(panel);
    return drawList(panel, current);
  }

  // ---------- generic list editor ----------
  function drawList(panel, sectionKey) {
    const sec = SECTIONS[sectionKey];
    const items = state.content[sec.key];
    panel.append(
      el('div', { class: 'toolbar' },
        el('h2', {}, sec.label + ' (' + items.length + ')'),
        el('button', { class: 'btn', type: 'button', on: { click: () => { editing = { index: -1 }; drawPanel(); } } }, 'Add ' + sec.name)),
    );
    if (editing) panel.append(itemForm(sec, editing.index));
    const rows = items.map((x, i) => el('tr', {},
      el('td', {}, itemTitle(sec, x)),
      el('td', { class: 'small-muted' }, summary(sec, x)),
      el('td', { class: 'cell-actions' },
        el('button', { class: 'btn small', type: 'button', on: { click: () => { editing = { index: i }; drawPanel(); } } }, 'Edit'),
        el('button', { class: 'btn small danger', type: 'button', on: { click: () => removeItem(sec, i) } }, 'Delete'))));
    panel.append(el('div', { class: 'table-wrap' },
      el('table', { class: 'list' },
        el('thead', {}, el('tr', {}, el('th', {}, 'Name'), el('th', {}, 'Details'), el('th', {}, ''))),
        el('tbody', {}, rows.length ? rows : el('tr', {}, el('td', { colspan: 3, class: 'muted' }, 'Nothing here yet.'))))));
  }

  function summary(sec, x) {
    const city = (state.content.CITIES.find((c) => c.id === x.city) || {}).en || x.city || '';
    if (sec.key === 'FAQ') return x.a?.en?.slice(0, 80) || '';
    if (sec.key === 'CITIES') return x.live ? 'Live' : 'Coming soon';
    return [city, x.specialty || x.type || x.role || x.note || x.duration || '', x.daily ? '₹' + x.daily + '/day' : '', x.hourly ? '₹' + x.hourly + '/hr' : '', x.fee ? '₹' + x.fee + ' fee' : '', x.price ? '₹' + x.price : ''].filter(Boolean).join(' · ');
  }

  function itemForm(sec, index) {
    const isNew = index < 0;
    const item = isNew ? {} : JSON.parse(JSON.stringify(state.content[sec.key][index]));
    const inputs = {};
    const fields = sec.fields.map((f) => {
      const id = 'f-' + f.k;
      const val = item[f.k];
      let control;
      if (f.t === 'id') {
        control = el('input', { id, value: isNew ? '' : val, readonly: !isNew && sec.key !== 'CITIES' ? true : undefined, placeholder: 'Leave blank to auto-create' });
      } else if (f.t === 'text' || f.t === 'num') {
        control = el('input', { id, type: f.t === 'num' ? 'number' : 'text', value: val ?? '', step: f.t === 'num' ? 'any' : undefined });
      } else if (f.t === 'list') {
        control = el('input', { id, type: 'text', value: Array.isArray(val) ? val.join(', ') : '' });
      } else if (f.t === 'bool') {
        control = el('input', { id, type: 'checkbox', checked: !!val, style: 'width:auto' });
      } else if (f.t === 'select') {
        const opts = f.options ? f.options() : [];
        control = el('select', { id }, opts.map((o) => el('option', { value: o.value, selected: o.value === val }, o.label)));
      } else if (f.t === 'i18n') {
        const en = el('input', { id: id + '-en', type: 'text', value: val?.en ?? '' });
        const bn = el('input', { id: id + '-bn', type: 'text', value: val?.bn ?? '' });
        inputs[f.k] = { t: 'i18n', en, bn };
        return el('div', { class: 'full' }, el('label', {}, f.label + ' (English)', en), el('label', { style: 'margin-top:6px' }, f.label + ' (বাংলা)', bn));
      }
      inputs[f.k] = { t: f.t, el: control };
      const wrap = f.t === 'bool' ? el('label', { class: 'inline' }, control, f.label) : el('label', {}, f.label, control);
      return wrap;
    });
    const save = el('button', { class: 'btn', type: 'button', on: { click: () => saveItem(sec, index, inputs) } }, isNew ? 'Add' : 'Save changes');
    const cancel = el('button', { class: 'btn ghost', type: 'button', on: { click: () => { editing = null; drawPanel(); } } }, 'Cancel');
    return el('div', { class: 'form' }, ...fields, el('div', { class: 'full inline' }, save, cancel));
  }

  function readField(v) {
    if (v.t === 'i18n') return { en: v.en.value.trim(), bn: v.bn.value.trim() };
    if (v.t === 'bool') return v.el.checked;
    if (v.t === 'num') return v.el.value === '' ? 0 : Number(v.el.value);
    if (v.t === 'list') return v.el.value.split(',').map((s) => s.trim()).filter(Boolean);
    return v.el.value.trim();
  }

  async function saveItem(sec, index, inputs) {
    const list = JSON.parse(JSON.stringify(state.content[sec.key]));
    const out = index < 0 ? {} : { ...list[index] };
    for (const [k, v] of Object.entries(inputs)) out[k] = readField(v);
    if (!out.id) out.id = newIdFor(sec);
    if (sec.key === 'CITIES') out.id = out.id.toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!out.id) return toast('ID is needed');
    if (sec.key !== 'FAQ' && !(out.name || out.en)) return toast('Name is needed');
    if (index < 0) list.push(out); else list[index] = out;
    try {
      await api('/api/admin/content/' + sec.key, { method: 'PUT', body: list });
      await reload();
      editing = null;
      drawPanel();
      toast('Saved');
    } catch (err) { toast(err.message); }
  }

  function newIdFor(sec) {
    const base = (sec.name || 'item').replace(/\s+/g, '-');
    return `${base}-${Math.random().toString(36).slice(2, 7)}`;
  }

  async function removeItem(sec, index) {
    if (!confirm('Delete this item? This cannot be undone.')) return;
    const list = state.content[sec.key].filter((_, i) => i !== index);
    try {
      await api('/api/admin/content/' + sec.key, { method: 'PUT', body: list });
      await reload();
      editing = null;
      drawPanel();
      toast('Deleted');
    } catch (err) { toast(err.message); }
  }

  // ---------- requests ----------
  function drawRequests(panel) {
    const items = [...state.requests].sort((a, b) => (a.created < b.created ? 1 : -1));
    panel.append(el('div', { class: 'toolbar' }, el('h2', {}, `Requests (${items.length})`),
      el('button', { class: 'btn ghost small', type: 'button', on: { click: async () => { await reload(); drawPanel(); } } }, 'Refresh')));
    if (!items.length) { panel.append(el('p', { class: 'muted' }, 'No requests yet. They appear here when someone submits the public form.')); return; }
    panel.append(el('div', { class: 'table-wrap' }, el('table', { class: 'list' },
      el('thead', {}, el('tr', {}, ...['Case', 'Received', 'Name / phone', 'Service', 'City / date', 'Status', 'Note', ''].map((h) => el('th', {}, h)))),
      el('tbody', {}, items.map((r) => requestRow(r))))));
  }

  function requestRow(r) {
    const status = el('select', {}, state.statuses.map((s) => el('option', { value: s, selected: s === r.status }, s)));
    const note = el('input', { type: 'text', value: r.note || '', maxlength: 500 });
    const save = el('button', { class: 'btn small', type: 'button', on: { click: async () => {
      try {
        await api('/api/admin/requests/' + encodeURIComponent(r.id), { method: 'PATCH', body: { status: status.value, note: note.value } });
        await reload();
        drawPanel();
        toast('Updated');
      } catch (err) { toast(err.message); }
    } } }, 'Save');
    return el('tr', {},
      el('td', {}, el('strong', {}, r.id)),
      el('td', { class: 'small-muted' }, new Date(r.created).toLocaleString()),
      el('td', {}, r.name, el('br'), el('span', { class: 'small-muted' }, r.phone)),
      el('td', {}, r.serviceName || r.type),
      el('td', { class: 'small-muted' }, [r.city, r.date, r.slot, r.plan, r.guests ? r.guests + ' guest(s)' : ''].filter(Boolean).join(' · ')),
      el('td', {}, status),
      el('td', {}, note),
      el('td', {}, save));
  }

  // ---------- prices ----------
  function drawPrices(panel) {
    const cities = state.content.CITIES;
    const p = state.content.PRICES;
    const inputs = {};
    const rows = cities.map((c) => {
      const row = p[c.id] || { transfer: 0, guide: 0, sim: 0 };
      const mk = (k) => { const i = el('input', { type: 'number', step: 'any', value: row[k] ?? 0 }); inputs[c.id + '.' + k] = i; return i; };
      return el('tr', {}, el('td', {}, c.en), el('td', {}, mk('transfer')), el('td', {}, mk('guide')), el('td', {}, mk('sim')));
    });
    panel.append(
      el('div', { class: 'toolbar' }, el('h2', {}, 'Base charges by city (INR)')),
      el('p', { class: 'small-muted' }, 'These feed the public Prices page and the cost calculator. Amounts are in INR; the site shows BDT using the rate in Settings.'),
      el('div', { class: 'table-wrap' }, el('table', { class: 'list' },
        el('thead', {}, el('tr', {}, el('th', {}, 'City'), el('th', {}, 'Airport transfer'), el('th', {}, 'Guide per day'), el('th', {}, 'SIM card'))),
        el('tbody', {}, rows))),
      el('p', {}, el('button', { class: 'btn', type: 'button', on: { click: async () => {
        const out = {};
        for (const c of cities) out[c.id] = { transfer: Number(inputs[c.id + '.transfer'].value), guide: Number(inputs[c.id + '.guide'].value), sim: Number(inputs[c.id + '.sim'].value) };
        try { await api('/api/admin/content/PRICES', { method: 'PUT', body: out }); await reload(); toast('Prices saved'); }
        catch (err) { toast(err.message); }
      } } }, 'Save prices')));
  }

  // ---------- visa ----------
  function drawVisa(panel) {
    const v = state.content.VISA;
    const med = el('textarea', { rows: 6 }, (v.medical || []).join('\n'));
    const att = el('textarea', { rows: 6 }, (v.attendant || []).join('\n'));
    panel.append(
      el('h2', {}, 'Visa document checklists'),
      el('p', { class: 'small-muted' }, 'One item per line. Keep the wording factual; the embassy makes the decision.'),
      el('div', { class: 'form' },
        el('label', { class: 'full' }, 'Medical visa checklist', med),
        el('label', { class: 'full' }, 'Attendant visa checklist', att),
        el('div', { class: 'full inline' }, el('button', { class: 'btn', type: 'button', on: { click: async () => {
          const body = { medical: med.value.split('\n').map((s) => s.trim()).filter(Boolean), attendant: att.value.split('\n').map((s) => s.trim()).filter(Boolean) };
          try { await api('/api/admin/content/VISA', { method: 'PUT', body }); await reload(); toast('Checklists saved'); }
          catch (err) { toast(err.message); }
        } } }, 'Save checklists'))));
  }

  // ---------- settings ----------
  function drawSettings(panel) {
    const c = state.config;
    const f = {
      name: el('input', { type: 'text', value: c.brand.name, maxlength: 60 }),
      short: el('input', { type: 'text', value: c.brand.short, maxlength: 4 }),
      rate: el('input', { type: 'number', step: 'any', value: c.rateBdtPerInr }),
      rateEn: el('input', { type: 'text', value: c.rateNote.en }),
      rateBn: el('input', { type: 'text', value: c.rateNote.bn }),
      banEn: el('input', { type: 'text', value: c.testBanner.en }),
      banBn: el('input', { type: 'text', value: c.testBanner.bn }),
      splash: el('input', { type: 'checkbox', checked: !!c.splash.enabled, style: 'width:auto' }),
    };
    panel.append(
      el('h2', {}, 'Brand and settings'),
      el('div', { class: 'form' },
        el('label', {}, 'Brand name', f.name), el('label', {}, 'Logo letters (up to 4)', f.short),
        el('label', {}, 'Exchange rate: BDT per 1 INR', f.rate),
        el('label', { class: 'inline' }, f.splash, 'Show logo splash on first visit'),
        el('label', {}, 'Rate note (English)', f.rateEn), el('label', {}, 'Rate note (বাংলা)', f.rateBn),
        el('label', {}, 'Test banner (English)', f.banEn), el('label', {}, 'Test banner (বাংলা)', f.banBn),
        el('div', { class: 'full inline' }, el('button', { class: 'btn', type: 'button', on: { click: async () => {
          try {
            await api('/api/admin/config', { method: 'PUT', body: {
              brand: { name: f.name.value.trim(), short: f.short.value.trim() },
              rateBdtPerInr: Number(f.rate.value),
              rateNote: { en: f.rateEn.value.trim(), bn: f.rateBn.value.trim() },
              testBanner: { en: f.banEn.value.trim(), bn: f.banBn.value.trim() },
              splash: { enabled: f.splash.checked },
            } });
            await reload();
            toast('Settings saved');
          } catch (err) { toast(err.message); }
        } } }, 'Save settings'))),
      el('p', { class: 'small-muted' }, 'Brand changes show on the public site after it reloads.'));
  }

  // ---------- start ----------
  async function start() {
    try {
      await reload();
      showConsole();
      drawTabs();
      drawPanel();
    } catch (err) {
      if (err.message !== 'Please log in again.') toast(err.message);
    }
  }

  if (token) start(); else showLogin();
})();
