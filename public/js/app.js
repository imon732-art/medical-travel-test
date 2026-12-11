// CareBridge test site. Reads brand from config.js and sample content from data.js.
// Requests and tracking go to the test server API (/api/requests, /api/track).
(() => {
  'use strict';

  const CFG = window.SITE_CONFIG;
  const D = window.SITE_DATA;
  const KEY = { lang: 'ct_lang', cur: 'ct_cur' };

  let lang = localStorage.getItem(KEY.lang) === 'bn' ? 'bn' : 'en';
  let cur = localStorage.getItem(KEY.cur) === 'INR' ? 'INR' : 'BDT';

  // ---------- helpers ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? (o[lang] ?? o.en) : o);
  const fmt = (n) => Math.round(n).toLocaleString('en-IN');
  const money = (inr) => (cur === 'INR' ? `₹${fmt(inr)}` : `৳${fmt(inr * CFG.rateBdtPerInr)}`);
  const cityName = (id) => L(D.CITIES.find((c) => c.id === id)) || id;
  const cityLive = (id) => !!(D.CITIES.find((c) => c.id === id) || {}).live;
  const byId = (list, id) => list.find((x) => x.id === id);
  const q = (sel, root = document) => root.querySelector(sel);

  const T = {
    en: {
      home: 'Home', doctors: 'Doctors', hospitals: 'Hospitals', ivf: 'IVF & fertility', stays: 'Stays', care: 'Care staff',
      vehicles: 'Vehicles', consult: 'Consult & checkups', sight: 'Sightseeing', visa: 'Visa help', medicine: 'Medicine',
      cities: 'Cities', prices: 'Prices', how: 'How it works', faq: 'FAQ', track: 'Track case', contact: 'Contact',
      city: 'City', all: 'All', specialty: 'Specialty', type: 'Type', request: 'Request', details: 'View details',
      book: 'Request booking', back: 'Back', from: 'from', perDay: '/ day', perHour: '/ hour', perMonth: '/ month', perWeek: '/ week',
      sendReq: 'Send request', caseId: 'Your case ID', savedNote: 'Test build: your request is sent to the admin team. Sample data only.',
      legal: 'Legal', ratesNote: 'Sample rates. Final prices are confirmed in a quote.',
      heroTitle: 'Medical care in India, arranged from Bangladesh',
      heroLead: 'Find doctors and hospitals, book stays, caretakers and transport, and follow your request as one case.',
      searchCity: 'Choose city', searchGo: 'Search', findDoctor: 'Find a doctor',
    },
    bn: {
      home: 'হোম', doctors: 'ডাক্তার', hospitals: 'হাসপাতাল', ivf: 'IVF ও প্রজনন', stays: 'থাকার ব্যবস্থা', care: 'কেয়ারগিভার',
      vehicles: 'গাড়ি', consult: 'পরামর্শ ও চেকআপ', sight: 'দর্শনীয় স্থান', visa: 'ভিসা সহায়তা', medicine: 'ওষুধ',
      cities: 'শহর', prices: 'দাম', how: 'কীভাবে কাজ করে', faq: 'সাধারণ প্রশ্ন', track: 'কেস ট্র্যাক', contact: 'যোগাযোগ',
      city: 'শহর', all: 'সব', specialty: 'বিভাগ', type: 'ধরন', request: 'অনুরোধ', details: 'বিস্তারিত',
      book: 'বুকিংয়ের অনুরোধ', back: 'ফিরে যান', from: 'শুরু', perDay: '/ দিন', perHour: '/ ঘণ্টা', perMonth: '/ মাস', perWeek: '/ সপ্তাহ',
      sendReq: 'অনুরোধ পাঠান', caseId: 'আপনার কেস আইডি', savedNote: 'টেস্ট বিল্ড: আপনার অনুরোধ অ্যাডমিন টিমের কাছে যাবে। নমুনা তথ্য।',
      legal: 'আইনি', ratesNote: 'নমুনা রেট। চূড়ান্ত দাম কোটেশনে নিশ্চিত হবে।',
      heroTitle: 'ভারতে চিকিৎসা, বাংলাদেশ থেকেই আয়োজন',
      heroLead: 'ডাক্তার ও হাসপাতাল খুঁজুন, থাকা, কেয়ারগিভার ও গাড়ির বুকিং করুন, আর সব অনুরোধ এক কেসে ট্র্যাক করুন।',
      searchCity: 'শহর বাছুন', searchGo: 'খুঁজুন', findDoctor: 'ডাক্তার খুঁজুন',
    },
  };
  const t = (k) => T[lang][k] ?? T.en[k] ?? k;

  // ---------- chrome (brand, nav, footer, banner) ----------
  function logoHtml(small) {
    return `<div class="logo-mark ${small ? 'small' : ''}">${esc(CFG.brand.short)}</div>`;
  }

  function renderChrome() {
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
    document.body.classList.toggle('bn', lang === 'bn');
    q('#brand-link').innerHTML = `${logoHtml(true)}<span>${esc(CFG.brand.name)}</span>`;
    q('#test-banner').textContent = L(CFG.testBanner);
    q('#lang').textContent = lang === 'bn' ? 'English' : 'বাংলা';
    q('#cur').textContent = cur === 'INR' ? '₹ INR' : '৳ BDT';
    const links = [['', 'home'], ['doctors', 'doctors'], ['hospitals', 'hospitals'], ['ivf', 'ivf'], ['stays', 'stays'], ['care', 'care'], ['vehicles', 'vehicles'], ['consult', 'consult'], ['sight', 'sight'], ['visa', 'visa'], ['medicine', 'medicine'], ['cities', 'cities'], ['prices', 'prices'], ['how', 'how'], ['faq', 'faq'], ['track', 'track'], ['contact', 'contact']];
    q('#nav').innerHTML = links.map(([r, k]) => `<a href="#/${r}" data-r="${r}">${esc(t(k))}</a>`).join('');
    q('#foot-brand').textContent = CFG.brand.name;
    q('#foot-note').textContent = `© ${new Date().getFullYear()} ${CFG.brand.name}. ${L(CFG.testBanner)}`;
    q('#foot-nav').innerHTML = [['legal', t('legal')], ['contact', t('contact')]].map(([r, l]) => `<a href="#/${r}">${esc(l)}</a>`).join('');
    const splashName = q('#splash-name');
    if (splashName) splashName.innerHTML = `${esc(CFG.brand.name)}`;
  }

  // ---------- small UI pieces ----------
  const card = (html) => `<div class="card">${html}</div>`;
  const photo = (letters, big) => `<div class="photo ${big ? 'big' : ''}" aria-hidden="true">${esc(letters)}</div>`;
  const cityTag = (id) => `<span class="tag">${esc(cityName(id))}${cityLive(id) ? '' : ' · ' + (lang === 'bn' ? 'শীঘ্রই' : 'coming soon')}</span>`;
  const reqLink = (type, id, label) => `<a class="btn small" href="#/request?type=${type}&id=${encodeURIComponent(id)}">${esc(label || t('request'))}</a>`;
  const detailLink = (route, id) => `<a class="btn ghost small" href="#/${route}/${encodeURIComponent(id)}">${esc(t('details'))}</a>`;

  function cityFilter(selected, withAll = true) {
    const opts = (withAll ? [`<option value="all">${esc(t('all'))}</option>`] : []).concat(D.CITIES.map((c) => `<option value="${c.id}" ${selected === c.id ? 'selected' : ''}>${esc(L(c))}</option>`));
    return `<label>${esc(t('city'))}<select data-filter="city">${opts.join('')}</select></label>`;
  }

  // Filtering helper shared by list pages: re-renders the list when a filter changes.
  function bindFilters(rerender) {
    document.querySelectorAll('[data-filter]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const values = {};
        document.querySelectorAll('[data-filter]').forEach((s) => (values[s.dataset.filter] = s.value));
        rerender(values);
      });
    });
  }

  // ---------- pages ----------
  const PAGES = {};

  PAGES[''] = () => {
    const doctorCount = D.DOCTORS.length;
    return {
      title: CFG.brand.name,
      html: `
        <section class="hero">
          <h1>${esc(t('heroTitle'))}</h1>
          <p class="lead">${esc(t('heroLead'))}</p>
          <form class="search" id="home-search">
            <label>${esc(t('searchCity'))}<select name="city">${D.CITIES.map((c) => `<option value="${c.id}">${esc(L(c))}</option>`).join('')}</select></label>
            <label>${esc(t('specialty'))}<select name="spec"><option value="">${esc(t('all'))}</option>${[...new Set(D.DOCTORS.map((d) => d.specialty))].map((s) => `<option>${esc(s)}</option>`).join('')}</select></label>
            <button class="btn accent" type="submit">${esc(t('searchGo'))}</button>
          </form>
        </section>
        <h2>${lang === 'bn' ? 'সেবাসমূহ' : 'Services'}</h2>
        <div class="grid four">
          ${serviceTile('doctors', lang === 'bn' ? 'ডাক্তার অ্যাপয়েন্টমেন্ট' : 'Doctor appointments', doctorCount + ' ' + (lang === 'bn' ? 'জন নমুনা ডাক্তার' : 'sample doctors'))}
          ${serviceTile('hospitals', lang === 'bn' ? 'হাসপাতাল' : 'Hospitals', lang === 'bn' ? 'বিভাগ ও খরচের আনুমানিক তথ্য' : 'Departments and estimated costs')}
          ${serviceTile('ivf', 'IVF & fertility', lang === 'bn' ? 'প্রজনন কেন্দ্র ও বিশেষজ্ঞ' : 'Centres and specialists')}
          ${serviceTile('stays', lang === 'bn' ? 'থাকার ব্যবস্থা' : 'Stays', lang === 'bn' ? 'হোটেল, গেস্ট হাউস, অ্যাপার্টমেন্ট' : 'Hotels, guesthouses, apartments')}
          ${serviceTile('care', lang === 'bn' ? 'কেয়ারগিভার ও নার্স' : 'Caretakers & nurses', lang === 'bn' ? 'পুরুষ ও মহিলা বিকল্প' : 'Male and female options')}
          ${serviceTile('vehicles', lang === 'bn' ? 'গাড়ি ও অ্যাম্বুলেন্স' : 'Vehicles & ambulance', lang === 'bn' ? 'বিমানবন্দর ও হাসপাতাল যাতায়াত' : 'Airport and hospital transfers')}
          ${serviceTile('consult', lang === 'bn' ? 'পরামর্শ ও চেকআপ' : 'Consult & checkups', lang === 'bn' ? 'অনলাইন পরামর্শ ও প্যাকেজ' : 'Online consultation and packages')}
          ${serviceTile('visa', lang === 'bn' ? 'মেডিকেল ভিসা' : 'Medical visa', lang === 'bn' ? 'চেকলিস্ট ও আবেদনের সহায়তা' : 'Checklist and application help')}
        </div>
        <h2>${lang === 'bn' ? 'কীভাবে কাজ করে' : 'How it works'}</h2>
        <ol class="steps">
          <li>${lang === 'bn' ? 'অনুসন্ধান: প্রয়োজন ও তারিখ জানান, একটি কেস আইডি পাবেন।' : 'Enquiry: tell us what you need. You get a case ID.'}</li>
          <li>${lang === 'bn' ? 'সমন্বয়: একজন কোঅর্ডিনেটর প্রাপ্যতা দেখে পরিকল্পনা দেন।' : 'Coordination: a coordinator checks availability and prepares a plan.'}</li>
          <li>${lang === 'bn' ? 'নিশ্চিতকরণ: আপনি অনুমোদন দেন, প্রদানকারী লিখিতভাবে নিশ্চিত করে।' : 'Confirmation: you approve, and the provider confirms in writing.'}</li>
          <li>${lang === 'bn' ? 'সেবা ও ফলো-আপ: যাত্রা, থাকা ও সেবা শেষে ফলো-আপ।' : 'Service and follow-up: travel, stay, care, then follow-up.'}</li>
        </ol>
        <div class="note">${lang === 'bn' ? 'অনুরোধ জমা দেওয়া মানে বুকিং নিশ্চিত নয়। প্রদানকারী লিখিতভাবে নিশ্চিত করলেই নিশ্চিত হয়।' : 'Sending a request does not confirm a booking. It is confirmed only when the provider confirms in writing.'}</div>
        <h2>${lang === 'bn' ? 'প্রশ্ন ও উত্তর' : 'Common questions'}</h2>
        ${D.FAQ.slice(0, 2).map(faqItem).join('')}
        <p><a href="#/faq">${lang === 'bn' ? 'আরও প্রশ্ন' : 'More questions'} →</a></p>`,
      after: () => {
        q('#home-search').addEventListener('submit', (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          location.hash = `#/doctors?city=${f.city.value}&spec=${encodeURIComponent(f.spec.value)}`;
        });
      },
    };
  };

  function serviceTile(route, title, desc) {
    return `<a class="card" href="#/${route}" style="text-decoration:none;color:inherit"><h3>${esc(title)}</h3><p class="muted" style="margin:0">${esc(desc)}</p></a>`;
  }
  function faqItem(f) {
    return `<details class="faq"><summary>${esc(L(f.q))}</summary><p>${esc(L(f.a))}</p></details>`;
  }

  // Doctors list & detail
  PAGES.doctors = (params) => {
    const id = params.id;
    if (id) return doctorDetail(id);
    return listPage({
      title: t('doctors'),
      intro: lang === 'bn' ? 'শহর ও বিভাগ অনুযায়ী খুঁজুন। সব প্রোফাইল নমুনা।' : 'Filter by city and specialty. All profiles are sample data.',
      items: D.DOCTORS,
      initial: { city: params.city || 'all', spec: params.spec || '' },
      extraFilter: (items, v) => (v.spec ? items.filter((d) => d.specialty === v.spec) : items),
      extraSelect: (items, v) => `<label>${esc(t('specialty'))}<select data-filter="spec"><option value="">${esc(t('all'))}</option>${[...new Set(items.map((d) => d.specialty))].map((s) => `<option ${v.spec === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label>`,
      card: (d) => `${photo(d.photo)}<h3>${esc(d.name)}</h3>
        <div class="meta">${esc(d.specialty)} · ${esc(d.qual)} · ${d.exp} ${lang === 'bn' ? 'বছর' : 'yrs'}</div>
        <div class="meta">${esc(d.langs.join(', '))}</div>
        <div class="price">${esc(t('from'))} ${money(d.fee)}</div>
        <div class="actions">${detailLink('doctors', d.id)}${reqLink('doctor', d.id)}</div>`,
    });
  };

  function doctorDetail(id) {
    const d = byId(D.DOCTORS, id);
    if (!d) return notFound('doctors');
    const h = byId(D.HOSPITALS, d.hospital);
    return {
      title: d.name,
      html: `${crumb('doctors', t('doctors'))}
        <div class="grid two">
          <div>${photo(d.photo, true)}</div>
          <div>
            <h1>${esc(d.name)}</h1>
            <p class="lead">${esc(d.specialty)} · ${esc(d.qual)}</p>
            <p>${lang === 'bn' ? 'অভিজ্ঞতা' : 'Experience'}: ${d.exp} ${lang === 'bn' ? 'বছর' : 'years'}<br/>
            ${lang === 'bn' ? 'ভাষা' : 'Languages'}: ${esc(d.langs.join(', '))}<br/>
            ${lang === 'bn' ? 'হাসপাতাল' : 'Hospital'}: ${h ? `<a href="#/hospitals/${h.id}">${esc(h.name)}</a>` : '-'}<br/>
            ${esc(cityName(d.city))}</p>
            <p class="price">${esc(t('from'))} ${money(d.fee)} ${lang === 'bn' ? 'কনসাল্টেশন' : 'consultation'}</p>
            <h3>${lang === 'bn' ? 'আজকের খালি সময় (নমুনা)' : 'Available slots today (sample)'}</h3>
            <p>${d.slots.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</p>
            <div class="actions">${reqLink('doctor', d.id, t('book'))}</div>
          </div>
        </div>`,
    };
  }

  PAGES.hospitals = (params) => {
    if (params.id) {
      const h = byId(D.HOSPITALS, params.id);
      if (!h) return notFound('hospitals');
      return {
        title: h.name,
        html: `${crumb('hospitals', t('hospitals'))}
          <div class="grid two"><div>${photo(h.photo, true)}</div>
          <div><h1>${esc(h.name)}</h1>
            <p class="meta">${esc(cityName(h.city))} · ${h.beds} ${lang === 'bn' ? 'শয্যা' : 'beds'} · ${h.distanceKm} km ${lang === 'bn' ? 'দূরে' : 'from stay area (sample)'}</p>
            <h3>${lang === 'bn' ? 'বিভাগ' : 'Departments'}</h3>
            <p>${h.dept.map((x) => `<span class="tag">${esc(x)}</span>`).join('')}</p>
            <h3>${lang === 'bn' ? 'আনুমানিক খরচ' : 'Estimated cost'}</h3>
            <p>${esc(L(h.cost))}</p>
            <div class="note">${lang === 'bn' ? 'খরচ আনুমানিক। চূড়ান্ত খরচ হাসপাতাল নিশ্চিত করবে।' : 'Estimate only. The hospital confirms the final cost.'}</div>
            <div class="actions">${reqLink('hospital', h.id, t('book'))}</div>
          </div></div>
          <h2>${lang === 'bn' ? 'এই হাসপাতালের ডাক্তার' : 'Doctors at this hospital'}</h2>
          <div class="grid three">${D.DOCTORS.filter((d) => d.hospital === h.id).map((d) => card(`<h3>${esc(d.name)}</h3><div class="meta">${esc(d.specialty)}</div>${detailLink('doctors', d.id)}`)).join('') || `<p class="muted">${lang === 'bn' ? 'নমুনা তালিকায় ডাক্তার নেই।' : 'No sample doctors listed.'}</p>`}</div>`,
      };
    }
    return listPage({
      title: t('hospitals'),
      intro: lang === 'bn' ? 'হাসপাতালের বিভাগ ও আনুমানিক খরচ। সব তথ্য নমুনা।' : 'Departments and estimated costs. All information is sample data.',
      items: D.HOSPITALS,
      initial: { city: params.city || 'all' },
      card: (h) => `${photo(h.photo)}<h3>${esc(h.name)}</h3>
        <div class="meta">${esc(cityName(h.city))} · ${esc(h.dept.slice(0, 3).join(', '))}</div>
        <div class="meta">${esc(L(h.cost))}</div>
        <div class="actions">${detailLink('hospitals', h.id)}</div>`,
    });
  };

  PAGES.ivf = (params) => listPage({
    title: 'IVF & fertility',
    intro: lang === 'bn' ? 'প্রজনন কেন্দ্র ও বিশেষজ্ঞ। খরচ পরামর্শের পর আনুমানিক জানানো হয়।' : 'Fertility centres and specialists. Costs are estimated after consultation.',
    items: D.IVF,
    initial: { city: params.city || 'all' },
    card: (x) => `${photo(x.photo)}<h3>${esc(x.name)}</h3><div class="meta">${esc(x.note)}</div>
      <div class="meta">${esc(L(x.cost))}</div><div class="actions">${reqLink('ivf', x.id, t('book'))}</div>`,
  });

  PAGES.stays = (params) => {
    if (params.id) {
      const s = byId(D.STAYS, params.id);
      if (!s) return notFound('stays');
      return {
        title: s.name,
        html: `${crumb('stays', t('stays'))}
          <div class="grid two"><div>${photo(s.photo, true)}</div>
          <div><h1>${esc(s.name)}</h1><p class="meta">${esc(s.type)} · ${s.bedrooms} ${lang === 'bn' ? 'শয়নকক্ষ' : 'bedroom(s)'} · ${lang === 'bn' ? 'সর্বোচ্চ' : 'up to'} ${s.guests} ${lang === 'bn' ? 'জন' : 'guests'} · ${s.distanceKm} km ${lang === 'bn' ? 'হাসপাতাল থেকে (নমুনা)' : 'from hospital (sample)'}</p>
          <p>${s.amenities.map((a) => `<span class="tag">${esc(a)}</span>`).join('')}</p>
          <table class="prices"><tr><th>${lang === 'bn' ? 'সময়কাল' : 'Period'}</th><th>${lang === 'bn' ? 'দাম' : 'Price'}</th></tr>
            <tr><td>${lang === 'bn' ? 'দৈনিক' : 'Daily'}</td><td>${money(s.daily)}</td></tr>
            <tr><td>${lang === 'bn' ? 'সাপ্তাহিক' : 'Weekly'}</td><td>${money(s.weekly)}</td></tr>
            <tr><td>${lang === 'bn' ? 'মাসিক' : 'Monthly'}</td><td>${money(s.monthly)}</td></tr></table>
          <div class="actions">${reqLink('stay', s.id, t('book'))}</div></div></div>`,
      };
    }
    return listPage({
      title: t('stays'),
      intro: lang === 'bn' ? 'হোটেল, গেস্ট হাউস ও অ্যাপার্টমেন্ট। দাম দৈনিক, সাপ্তাহিক ও মাসিক।' : 'Hotels, guesthouses and apartments. Daily, weekly and monthly prices.',
      items: D.STAYS,
      initial: { city: params.city || 'all' },
      card: (s) => `${photo(s.photo)}<h3>${esc(s.name)}</h3><div class="meta">${esc(s.type)} · ${s.distanceKm} km</div>
        <div class="price">${esc(t('from'))} ${money(s.daily)} ${esc(t('perDay'))}</div>
        <div class="actions">${detailLink('stays', s.id)}${reqLink('stay', s.id)}</div>`,
    });
  };

  PAGES.care = (params) => {
    if (params.id) {
      const c = byId(D.CARE, params.id);
      if (!c) return notFound('care');
      return {
        title: c.name,
        html: `${crumb('care', t('care'))}
          <div class="grid two"><div>${photo(c.photo, true)}</div>
          <div><h1>${esc(c.name)}</h1><p class="meta">${esc(c.role)} · ${c.exp} ${lang === 'bn' ? 'বছর' : 'yrs'} · ${esc(c.gender)} · ${esc(cityName(c.city))}</p>
          <p>${lang === 'bn' ? 'ভাষা' : 'Languages'}: ${esc(c.langs.join(', '))}</p>
          <table class="prices"><tr><th>${lang === 'bn' ? 'সময়কাল' : 'Period'}</th><th>${lang === 'bn' ? 'দাম' : 'Price'}</th></tr>
            <tr><td>${lang === 'bn' ? 'ঘণ্টা' : 'Hourly'}</td><td>${money(c.hourly)}</td></tr>
            <tr><td>${lang === 'bn' ? 'দিন' : 'Daily'}</td><td>${money(c.daily)}</td></tr>
            <tr><td>${lang === 'bn' ? 'মাস' : 'Monthly'}</td><td>${money(c.monthly)}</td></tr></table>
          <div class="actions">${reqLink('care', c.id, t('book'))}</div></div></div>`,
      };
    }
    return listPage({
      title: t('care'),
      intro: lang === 'bn' ? 'রেজিস্টার্ড নার্স ও কেয়ারগিভার। পুরুষ ও মহিলা উভয় বিকল্প। সব প্রোফাইল নমুনা।' : 'Registered nurses and caretakers, male and female options. All profiles are sample data.',
      items: D.CARE,
      initial: { city: params.city || 'all', gender: params.gender || '' },
      extraFilter: (items, v) => (v.gender ? items.filter((c) => c.gender === v.gender) : items),
      extraSelect: (items, v) => `<label>${lang === 'bn' ? 'লিঙ্গ' : 'Gender'}<select data-filter="gender"><option value="">${esc(t('all'))}</option><option value="male" ${v.gender === 'male' ? 'selected' : ''}>${lang === 'bn' ? 'পুরুষ' : 'Male'}</option><option value="female" ${v.gender === 'female' ? 'selected' : ''}>${lang === 'bn' ? 'মহিলা' : 'Female'}</option></select></label>`,
      card: (c) => `${photo(c.photo)}<h3>${esc(c.name)}</h3><div class="meta">${esc(c.role)} · ${c.exp} ${lang === 'bn' ? 'বছর' : 'yrs'}</div>
        <div class="price">${esc(t('from'))} ${money(c.hourly)} ${esc(t('perHour'))}</div>
        <div class="actions">${detailLink('care', c.id)}${reqLink('care', c.id)}</div>`,
    });
  };

  PAGES.vehicles = (params) => {
    if (params.id) {
      const v = byId(D.VEHICLES, params.id);
      if (!v) return notFound('vehicles');
      return {
        title: v.name,
        html: `${crumb('vehicles', t('vehicles'))}
          <div class="grid two"><div>${photo(v.photo, true)}</div>
          <div><h1>${esc(v.name)}</h1><p class="meta">${esc(v.type)} · ${v.seats} ${lang === 'bn' ? 'আসন' : 'seats'}</p>
          <p>${v.facilities.map((f) => `<span class="tag">${esc(f)}</span>`).join('')}</p>
          <table class="prices"><tr><th>${lang === 'bn' ? 'সময়কাল' : 'Period'}</th><th>${lang === 'bn' ? 'দাম' : 'Price'}</th></tr>
            <tr><td>${lang === 'bn' ? 'ঘণ্টা' : 'Hourly'}</td><td>${money(v.hourly)}</td></tr>
            <tr><td>${lang === 'bn' ? 'দিন' : 'Daily'}</td><td>${money(v.daily)}</td></tr></table>
          <div class="actions">${reqLink('vehicle', v.id, t('book'))}</div></div></div>`,
      };
    }
    return listPage({
      title: t('vehicles'),
      intro: lang === 'bn' ? 'সেডান, SUV, MPV, অ্যাম্বুলেন্স ও হুইলচেয়ার-সুবিধার গাড়ি। বিমানবন্দর, হাসপাতাল ও শহরের যাতায়াত।' : 'Sedan, SUV, MPV, ambulance and wheelchair-accessible vehicles. Airport, hospital and city transfers.',
      items: D.VEHICLES,
      initial: { city: params.city || 'all' },
      card: (v) => `${photo(v.photo)}<h3>${esc(v.name)}</h3><div class="meta">${esc(v.type)} · ${v.seats} ${lang === 'bn' ? 'আসন' : 'seats'}</div>
        <div class="price">${esc(t('from'))} ${money(v.hourly)} ${esc(t('perHour'))}</div>
        <div class="actions">${detailLink('vehicles', v.id)}${reqLink('vehicle', v.id)}</div>`,
    });
  };

  PAGES.consult = () => ({
    title: t('consult'),
    html: `<h1>${esc(t('consult'))}</h1>
      <p class="lead">${lang === 'bn' ? 'অনলাইন ভিডিও পরামর্শ, ফলো-আপ বুকিং ও চেকআপ প্যাকেজ।' : 'Online video consultation, follow-up booking and checkup packages.'}</p>
      <div class="note">${lang === 'bn' ? 'সীমান্ত পেরিয়ে অনলাইন পরামর্শ চালুর আগে আইনি অনুমোদন প্রয়োজন। এই টেস্টে শুধু অনুরোধ নেওয়া হয়।' : 'Cross-border online consultation needs legal approval before launch. In this test, requests are only collected.'}</div>
      <h2>${lang === 'bn' ? 'চেকআপ প্যাকেজ' : 'Checkup packages'}</h2>
      <div class="grid two">${D.CHECKUPS.map((c) => card(`<h3>${esc(c.name)}</h3><p class="meta">${esc(c.items.join(' · '))}</p><div class="price">${money(c.price)}</div><div class="actions">${reqLink('checkup', c.id)}</div>`)).join('')}</div>
      <h2>${lang === 'bn' ? 'ফলো-আপ বা পরামর্শ' : 'Follow-up or consultation'}</h2>
      <div class="actions">${reqLink('followup', 'followup', lang === 'bn' ? 'ফলো-আপের অনুরোধ' : 'Request follow-up')}</div>`,
  });

  PAGES.sight = (params) => listPage({
    title: t('sight'),
    intro: lang === 'bn' ? 'পারিবারিক ভ্রমণ। ভিসার শর্ত ও শারীরিক অবস্থা সাপেক্ষে।' : 'Family travel options, subject to visa conditions and medical advice.',
    items: D.SIGHTSEEING,
    initial: { city: params.city || 'all' },
    card: (s) => `<h3>${esc(s.name)}</h3><div class="meta">${esc(s.duration)} · ${esc(L(s.note))}</div>
      <div class="price">${money(s.price)}</div><div class="actions">${reqLink('sight', s.id)}</div>`,
  });

  PAGES.visa = () => ({
    title: t('visa'),
    html: `<h1>${esc(t('visa'))}</h1>
      <p class="lead">${lang === 'bn' ? 'ভিসার আবেদনে সহায়তা। ভিসার সিদ্ধান্ত দূতাবাস নেয়, আমরা নই।' : 'Help with your application. The embassy makes the visa decision, not us.'}</p>
      <div class="note">${lang === 'bn' ? 'কোনো ভিসার অনুমোদন নিশ্চিত করা যায় না।' : 'We cannot guarantee visa approval.'}</div>
      <div class="grid two">
        ${card(`<h3>${lang === 'bn' ? 'মেডিকেল ভিসা চেকলিস্ট' : 'Medical visa checklist'}</h3><ul>${D.VISA.medical.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`)}
        ${card(`<h3>${lang === 'bn' ? 'অ্যাটেনডেন্ট ভিসা চেকলিস্ট' : 'Attendant visa checklist'}</h3><ul>${D.VISA.attendant.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`)}
      </div>
      <div class="actions"><a class="btn" href="#/request?type=visa&id=visa">${lang === 'bn' ? 'ভিসা সহায়তার অনুরোধ' : 'Request visa help'}</a></div>`,
  });

  PAGES.medicine = () => ({
    title: t('medicine'),
    html: `<h1>${esc(t('medicine'))}</h1>
      <p class="lead">${lang === 'bn' ? 'ভারত থেকে ওষুধ আনার সেবা বর্তমানে নিয়ন্ত্রক অনুমোদনের অপেক্ষায়। এখানে শুধু অনুসন্ধান নেওয়া হয়।' : 'Medicine supply from India is waiting for regulatory approval. Only enquiries are taken here.'}</p>
      <div class="note">${lang === 'bn' ? 'প্রেসক্রিপশন যাচাই ও আইনি অনুমোদনের পর অর্ডার চালু হবে। ওষুধের দাম ও ডেলিভারির সময় আলাদা করে জানানো হবে।' : 'Ordering opens after prescription checks and legal approval. Price and delivery time are quoted separately.'}</div>
      <div class="actions"><a class="btn" href="#/request?type=medicine&id=medicine">${lang === 'bn' ? 'ওষুধের অনুসন্ধান' : 'Medicine enquiry'}</a></div>`,
  });

  PAGES.cities = () => ({
    title: t('cities'),
    html: `<h1>${esc(t('cities'))}</h1>
      <p class="lead">${lang === 'bn' ? 'প্রতিটি শহরের নিজস্ব পেজ। কলকাতা প্রথম চালু শহর।' : 'Each city has its own page. Kolkata is the first live city.'}</p>
      <div class="grid three">${D.CITIES.map((c) => card(`<h3>${esc(L(c))}</h3>${cityTag(c.id)}<div class="actions"><a class="btn small" href="#/cities/${c.id}">${lang === 'bn' ? 'শহরের পেজ' : 'Open city page'}</a></div>`)).join('')}</div>`,
  });

  PAGES.cities = (params) => {
    if (params.id) {
      const c = D.CITIES.find((x) => x.id === params.id);
      if (!c) return notFound('cities');
      const sec = (title, list, render) => `<h2>${esc(title)}</h2><div class="grid three">${list.filter((x) => x.city === c.id).map(render).join('') || `<p class="muted">${lang === 'bn' ? 'এখনো কিছু নেই।' : 'Nothing listed yet.'}</p>`}</div>`;
      return {
        title: L(c),
        html: `${crumb('cities', t('cities'))}
          <h1>${esc(L(c))}</h1>${cityTag(c.id)}
          ${sec(lang === 'bn' ? 'হাসপাতাল' : 'Hospitals', D.HOSPITALS, (h) => card(`<h3>${esc(h.name)}</h3>${detailLink('hospitals', h.id)}`))}
          ${sec(lang === 'bn' ? 'ডাক্তার' : 'Doctors', D.DOCTORS, (d) => card(`<h3>${esc(d.name)}</h3><div class="meta">${esc(d.specialty)}</div>${detailLink('doctors', d.id)}`))}
          ${sec(lang === 'bn' ? 'থাকার ব্যবস্থা' : 'Stays', D.STAYS, (s) => card(`<h3>${esc(s.name)}</h3>${detailLink('stays', s.id)}`))}
          ${sec(lang === 'bn' ? 'কেয়ারগিভার ও নার্স' : 'Caretakers & nurses', D.CARE, (x) => card(`<h3>${esc(x.name)}</h3>${detailLink('care', x.id)}`))}
          ${sec(lang === 'bn' ? 'গাড়ি' : 'Vehicles', D.VEHICLES, (v) => card(`<h3>${esc(v.name)}</h3>${detailLink('vehicles', v.id)}`))}
          ${sec(lang === 'bn' ? 'দর্শনীয় স্থান' : 'Sightseeing', D.SIGHTSEEING, (s) => card(`<h3>${esc(s.name)}</h3><div class="price">${money(s.price)}</div>`))}`,
      };
    }
    return PAGES.cities.index();
  };
  PAGES.cities.index = () => ({
    title: t('cities'),
    html: `<h1>${esc(t('cities'))}</h1>
      <p class="lead">${lang === 'bn' ? 'প্রতিটি শহরের নিজস্ব পেজ। কলকাতা প্রথম চালু শহর।' : 'Each city has its own page. Kolkata is the first live city.'}</p>
      <div class="grid three">${D.CITIES.map((c) => card(`<h3>${esc(L(c))}</h3>${cityTag(c.id)}<div class="actions"><a class="btn small" href="#/cities/${c.id}">${lang === 'bn' ? 'শহরের পেজ' : 'Open city page'}</a></div>`)).join('')}</div>`,
  });

  PAGES.prices = () => {
    const rows = D.CITIES.map((c) => {
      const p = D.PRICES[c.id];
      return `<tr><td>${esc(L(c))}</td><td>${money(p.transfer)}</td><td>${money(p.guide)}</td><td>${money(p.sim)}</td></tr>`;
    }).join('');
    const stayOpts = D.STAYS.map((s) => `<option value="${s.id}">${esc(s.name)} (${money(s.daily)} ${esc(t('perDay'))})</option>`).join('');
    const vehOpts = D.VEHICLES.map((v) => `<option value="${v.id}">${esc(v.name)} (${money(v.daily)} ${esc(t('perDay'))})</option>`).join('');
    return {
      title: t('prices'),
      html: `<h1>${esc(t('prices'))}</h1>
        <p class="lead">${esc(L(CFG.rateNote))} ${lang === 'bn' ? 'রেট:' : 'Rate:'} 1 INR ≈ ${CFG.rateBdtPerInr} BDT.</p>
        <h2>${lang === 'bn' ? 'শহর অনুযায়ী মৌলিক চার্জ' : 'Base charges by city'}</h2>
        <table class="prices"><tr><th>${esc(t('city'))}</th><th>${lang === 'bn' ? 'বিমানবন্দর আনা-নেওয়া' : 'Airport transfer'}</th><th>${lang === 'bn' ? 'বাংলাভাষী গাইড (দিন)' : 'Guide (per day)'}</th><th>${lang === 'bn' ? 'সিম কার্ড' : 'SIM card'}</th></tr>${rows}</table>
        <h2>${lang === 'bn' ? 'খরচ হিসাব (নমুনা)' : 'Cost calculator (sample)'}</h2>
        <form class="calc" id="calc">
          <label>${lang === 'bn' ? 'থাকার ব্যবস্থা' : 'Stay'}<select name="stay">${stayOpts}</select></label>
          <label>${lang === 'bn' ? 'কত রাত' : 'Nights'}<input name="nights" type="number" min="1" max="365" value="7" /></label>
          <label>${lang === 'bn' ? 'গাড়ি' : 'Vehicle'}<select name="veh">${vehOpts}</select></label>
          <label>${lang === 'bn' ? 'কত দিন গাড়ি' : 'Vehicle days'}<input name="days" type="number" min="0" max="365" value="5" /></label>
          <label>${lang === 'bn' ? 'বিমানবন্দর আনা-নেওয়া (সংখ্যা)' : 'Airport transfers (count)'}<input name="transfers" type="number" min="0" max="10" value="2" /></label>
          <label>${esc(t('city'))}<select name="city">${D.CITIES.map((c) => `<option value="${c.id}">${esc(L(c))}</option>`).join('')}</select></label>
          <div class="out" id="calc-out" aria-live="polite"></div>
          <p class="muted">${lang === 'bn' ? 'এটি অনুমান। চূড়ান্ত কোটেশন অনুরোধের পর।' : 'An estimate only. A final quote follows your request.'}</p>
        </form>`,
      after: () => {
        const f = q('#calc');
        const update = () => {
          const stay = byId(D.STAYS, f.stay.value);
          const veh = byId(D.VEHICLES, f.veh.value);
          const nights = Math.max(0, Number(f.nights.value) || 0);
          const days = Math.max(0, Number(f.days.value) || 0);
          const tr = Math.max(0, Number(f.transfers.value) || 0);
          const base = D.PRICES[f.city.value].transfer;
          const stayTotal = stay.daily * nights;
          const vehTotal = veh.daily * days;
          const transferTotal = base * tr;
          const total = stayTotal + vehTotal + transferTotal;
          q('#calc-out').innerHTML = `${esc(lang === 'bn' ? 'মোট' : 'Total')}: ${money(total)}
            <div class="muted" style="font-size:.9rem;font-weight:400">${esc(lang === 'bn' ? 'থাকা' : 'Stay')} ${money(stayTotal)} · ${esc(lang === 'bn' ? 'গাড়ি' : 'Vehicle')} ${money(vehTotal)} · ${esc(lang === 'bn' ? 'যাতায়াত' : 'Transfers')} ${money(transferTotal)}</div>`;
        };
        f.addEventListener('input', update);
        f.addEventListener('change', update);
        update();
      },
    };
  };

  PAGES.how = () => ({
    title: t('how'),
    html: `<h1>${esc(t('how'))}</h1>
      <ol class="steps">
        <li>${lang === 'bn' ? 'অনুসন্ধান: আপনার প্রয়োজন, তারিখ ও অতিথির সংখ্যা জানান।' : 'Enquiry: share your needs, dates and guests.'}</li>
        <li>${lang === 'bn' ? 'সমন্বয়: কোঅর্ডিনেটর প্রাপ্যতা যাচাই করে কল ঠিক করেন।' : 'Coordination: a coordinator checks availability and sets a call.'}</li>
        <li>${lang === 'bn' ? 'পরিকল্পনা: আপনি পরিকল্পনা ও কোটেশন অনুমোদন করেন।' : 'Plan: you approve the plan and quote.'}</li>
        <li>${lang === 'bn' ? 'নিশ্চিতকরণ: প্রদানকারী লিখিতভাবে নিশ্চিত করে।' : 'Confirmation: the provider confirms in writing.'}</li>
        <li>${lang === 'bn' ? 'সেবা: যাত্রা, থাকা, কেয়ার ও সময়সূচি।' : 'Service: travel, stay, care and schedule.'}</li>
        <li>${lang === 'bn' ? 'ফলো-আপ: কেস বন্ধ ও প্রয়োজনে ফলো-আপ।' : 'Follow-up: case closed, with follow-up if needed.'}</li>
      </ol>
      <h2>${lang === 'bn' ? 'কেসের অবস্থা' : 'Case status'}</h2>
      <p>${['New', 'Contacted', 'Planning', 'Awaiting customer approval', 'Awaiting supplier confirmation', 'Confirmed', 'In progress', 'Completed'].map((s) => `<span class="status-pill">${esc(s)}</span>`).join(' → ')}</p>`,
  });

  PAGES.faq = () => ({
    title: t('faq'),
    html: `<h1>${esc(t('faq'))}</h1>${D.FAQ.map(faqItem).join('')}`,
  });

  PAGES.track = (params) => {
    const html = `<h1>${esc(t('track'))}</h1>
      <p class="lead">${lang === 'bn' ? 'কেস আইডি ও আপনার নম্বর দিয়ে অবস্থা দেখুন।' : 'Check status with your case ID and phone number.'}</p>
      <form class="req" id="track-form">
        <div class="two">
          <label>${lang === 'bn' ? 'কেস আইডি' : 'Case ID'}<input name="id" value="${esc(params.id || '')}" placeholder="CB-XXXXXX" maxlength="20" required /></label>
          <label>${lang === 'bn' ? 'মোবাইল' : 'Phone'}<input name="phone" type="tel" maxlength="20" required /></label>
        </div>
        <div><button class="btn" type="submit">${lang === 'bn' ? 'দেখুন' : 'Check'}</button></div>
        <div class="err" id="track-err"></div>
      </form>
      <div id="track-out"></div>`;
    return {
      title: t('track'),
      html,
      after: () => {
        q('#track-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const out = q('#track-out');
          q('#track-err').textContent = '';
          try {
            const c = await api('/api/track', { method: 'POST', body: { id: f.id.value.trim(), phone: f.phone.value.trim() } });
            out.innerHTML = `<div class="case-box"><strong>${esc(c.id)}</strong> · ${esc(c.serviceName)}
              <p><span class="status-pill">${esc(c.status)}</span></p>
              <p class="muted">${esc(lang === 'bn' ? 'জমা: ' : 'Submitted: ')}${esc(new Date(c.created).toLocaleString())}</p></div>`;
          } catch (ex) {
            out.innerHTML = '';
            q('#track-err').textContent = lang === 'bn' ? 'এই কেস আইডি ও নম্বরে কিছু পাওয়া যায়নি।' : ex.message;
          }
        });
      },
    };
  };

  PAGES.contact = () => ({
    title: t('contact'),
    html: `<h1>${esc(t('contact'))}</h1>
      <p class="lead">${lang === 'bn' ? 'টেস্ট বিল্ড। ফোন, হোয়াটসঅ্যাপ ও ইমেইল যোগ হবে যখন মালিক তথ্য দেবেন।' : 'Test build. Phone, WhatsApp and email will be added when the owner provides them.'}</p>
      <div class="actions"><a class="btn" href="#/request?type=general&id=general">${lang === 'bn' ? 'অনুরোধ পাঠান' : 'Send a request'}</a></div>`,
  });

  PAGES.legal = () => ({
    title: t('legal'),
    html: `<h1>${esc(t('legal'))}</h1>
      <h2>${lang === 'bn' ? 'গোপনীয়তা' : 'Privacy'}</h2><p>${lang === 'bn' ? 'আপনার অনুরোধ সাজাতে যতটুকু প্রয়োজন ততটুকুই তথ্য নেওয়া হয়। চিকিৎসা তথ্য শুধু আপনার সম্মতিতে প্রদানকারীর সাথে শেয়ার হয়।' : 'We collect only what is needed for your request. Medical information is shared with a provider only with your consent.'}</p>
      <h2>${lang === 'bn' ? 'সেবা সংক্রান্ত দাবিত্যাগ' : 'Service disclaimer'}</h2><p>${lang === 'bn' ? 'এই ওয়েবসাইট সেবার ব্যবস্থা ও সমন্বয় করে। এটি রোগ নির্ণয় বা চিকিৎসা দেয় না। জরুরি অবস্থায় স্থানীয় জরুরি নম্বরে যোগাযোগ করুন।' : 'This website arranges and coordinates services. It does not diagnose or treat. In an emergency, call your local emergency number.'}</p>
      <h2>${lang === 'bn' ? 'বাতিল' : 'Cancellation'}</h2><p>${lang === 'bn' ? '[বাতিলের শর্ত মালিক অনুমোদন করবেন।]' : '[Cancellation terms to be approved by the owner.]'}</p>
      <p class="muted">${lang === 'bn' ? 'এগুলো খসড়া, আইনি পরামর্শ নয়।' : 'Drafts only. Not legal advice.'}</p>`,
  });

  // ---------- generic request form (saves a case in this browser) ----------
  const SERVICE_NAMES = {
    doctor: { en: 'Doctor appointment', bn: 'ডাক্তার অ্যাপয়েন্টমেন্ট' },
    hospital: { en: 'Hospital enquiry', bn: 'হাসপাতাল অনুসন্ধান' },
    ivf: { en: 'IVF enquiry', bn: 'IVF অনুসন্ধান' },
    stay: { en: 'Accommodation', bn: 'থাকার ব্যবস্থা' },
    care: { en: 'Caretaker / nurse', bn: 'কেয়ারগিভার / নার্স' },
    vehicle: { en: 'Vehicle', bn: 'গাড়ি' },
    checkup: { en: 'Checkup package', bn: 'চেকআপ প্যাকেজ' },
    followup: { en: 'Follow-up', bn: 'ফলো-আপ' },
    sight: { en: 'Sightseeing', bn: 'দর্শনীয় স্থান' },
    visa: { en: 'Visa help', bn: 'ভিসা সহায়তা' },
    medicine: { en: 'Medicine enquiry', bn: 'ওষুধের অনুসন্ধান' },
    general: { en: 'General enquiry', bn: 'সাধারণ অনুসন্ধান' },
  };

  function itemFor(type, id) {
    const map = { doctor: D.DOCTORS, hospital: D.HOSPITALS, ivf: D.IVF, stay: D.STAYS, care: D.CARE, vehicle: D.VEHICLES, checkup: D.CHECKUPS, sight: D.SIGHTSEEING };
    return map[type] ? byId(map[type], id) : null;
  }

  PAGES.request = (params) => {
    const type = SERVICE_NAMES[params.type] ? params.type : 'general';
    const item = itemFor(type, params.id);
    const itemName = item ? (item.name || item.specialty || '') : '';
    const cityId = item?.city || params.city || 'kolkata';
    const slots = type === 'doctor' && item ? item.slots : null;
    const plan = planOptions(type, item);
    return {
      title: t('request'),
      html: `<h1>${esc(t('request'))}: ${esc(L(SERVICE_NAMES[type]))}</h1>
        ${itemName ? `<p class="lead">${esc(itemName)}</p>` : ''}
        <div class="note">${esc(t('savedNote'))}</div>
        <form class="req" id="req-form" novalidate>
          <input type="hidden" name="type" value="${type}" />
          <input type="hidden" name="itemId" value="${esc(params.id || '')}" />
          <input type="hidden" name="itemName" value="${esc(itemName)}" />
          <div class="two">
            <label>${lang === 'bn' ? 'পুরো নাম *' : 'Full name *'}<input name="name" maxlength="80" required /></label>
            <label>${lang === 'bn' ? 'মোবাইল / হোয়াটসঅ্যাপ *' : 'Phone / WhatsApp *'}<input name="phone" type="tel" maxlength="20" placeholder="+880 …" required /></label>
          </div>
          <div class="two">
            <label>${esc(t('city'))}<select name="city">${D.CITIES.map((c) => `<option value="${c.id}" ${c.id === cityId ? 'selected' : ''}>${esc(L(c))}</option>`).join('')}</select></label>
            <label>${lang === 'bn' ? 'তারিখ' : 'Date'}<input name="date" type="date" /></label>
          </div>
          <div class="two">
            <label>${lang === 'bn' ? 'অতিথির সংখ্যা' : 'Guests'}<input name="guests" type="number" min="1" max="20" value="1" /></label>
            ${slots ? `<label>${lang === 'bn' ? 'সময় (নমুনা)' : 'Time slot (sample)'}<select name="slot">${slots.map((s) => `<option>${esc(s)}</option>`).join('')}</select></label>` : plan ? `<label>${lang === 'bn' ? 'সময়কাল' : 'Period'}<select name="plan">${plan.map((p) => `<option>${esc(p)}</option>`).join('')}</select></label>` : '<span></span>'}
          </div>
          <label>${lang === 'bn' ? 'নোট (চিকিৎসা তথ্য লিখবেন না)' : 'Notes (do not add medical details)'}<textarea name="notes" maxlength="500"></textarea></label>
          <label class="checks"><input type="checkbox" name="consent" /> ${lang === 'bn' ? 'আমি যোগাযোগের জন্য সম্মতি দিচ্ছি। এটি নিশ্চিত বুকিং নয়।' : 'I agree to be contacted. This is a request, not a confirmed booking.'} *</label>
          <div class="err" id="req-err" role="alert"></div>
          <div><button class="btn accent" type="submit">${esc(t('sendReq'))}</button></div>
        </form>
        <div id="req-out"></div>`,
      after: () => {
        q('#req-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const err = q('#req-err');
          const name = f.name.value.trim();
          const phone = f.phone.value.trim();
          if (name.length < 2) return (err.textContent = lang === 'bn' ? 'নাম লিখুন।' : 'Please enter your name.');
          if (!/^\+?[0-9 ()-]{8,20}$/.test(phone)) return (err.textContent = lang === 'bn' ? 'সঠিক নম্বর লিখুন।' : 'Please enter a valid phone number.');
          if (!f.consent.checked) return (err.textContent = lang === 'bn' ? 'সম্মতি দিন।' : 'Please tick the consent box.');
          err.textContent = '';
          const submit = f.querySelector('button[type=submit]');
          submit.disabled = true;
          try {
            const body = {
              type: f.type.value,
              serviceName: L(SERVICE_NAMES[f.type.value]) + (f.itemName.value ? ' · ' + f.itemName.value : ''),
              name, phone,
              city: f.city.value,
              date: f.date.value,
              guests: f.guests.value,
              slot: f.slot ? f.slot.value : '',
              plan: f.plan ? f.plan.value : '',
              notes: f.notes.value.trim(),
              consent: f.consent.checked,
            };
            const r = await api('/api/requests', { method: 'POST', body });
            q('#req-out').innerHTML = `<div class="case-box"><h3>${esc(t('caseId'))}</h3><p><strong style="font-size:1.3rem">${esc(r.id)}</strong></p>
              <p class="muted">${esc(body.serviceName)} · ${esc(r.status)}</p>
              <p>${lang === 'bn' ? 'আমাদের টিম এই অনুরোধ পেয়েছে। কেস আইডি সংরক্ষণ করুন।' : 'Our team has received this request. Keep your case ID.'}</p>
              <p><a href="#/track?id=${esc(r.id)}">${lang === 'bn' ? 'অবস্থা দেখুন' : 'Track this case'}</a></p></div>`;
            f.reset();
            f.querySelector('[name=city]').value = body.city;
          } catch (ex) {
            err.textContent = ex.message;
          } finally {
            submit.disabled = false;
          }
        });
      },
    };
  };

  function planOptions(type, item) {
    if (!item) return null;
    if (type === 'stay') return [lang === 'bn' ? 'দৈনিক' : 'Daily', lang === 'bn' ? 'সাপ্তাহিক' : 'Weekly', lang === 'bn' ? 'মাসিক' : 'Monthly'];
    if (type === 'care') return [lang === 'bn' ? 'ঘণ্টা' : 'Hourly', lang === 'bn' ? 'দিন' : 'Daily', lang === 'bn' ? 'মাস' : 'Monthly'];
    if (type === 'vehicle') return [lang === 'bn' ? 'ঘণ্টা' : 'Hourly', lang === 'bn' ? 'দিন' : 'Daily'];
    return null;
  }

  // Calls the test server API. Throws an Error with the server's message on failure.
  async function api(path, opts = {}) {
    const res = await fetch(path, {
      method: opts.method || 'GET',
      headers: { 'Content-Type': 'application/json' },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    let data = {};
    try { data = await res.json(); } catch { /* no body */ }
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  // ---------- shared list page ----------
  function listPage(o) {
    const initial = { city: o.initial.city || 'all', ...o.initial };
    const draw = (v) => {
      let items = o.items.filter((x) => v.city === 'all' || x.city === v.city);
      if (o.extraFilter) items = o.extraFilter(items, v);
      const extra = o.extraSelect ? o.extraSelect(o.items.filter((x) => v.city === 'all' || x.city === v.city), v) : '';
      return `<h1>${esc(o.title)}</h1><p class="lead">${esc(o.intro)}</p>
        <div class="filters">${cityFilter(v.city)}${extra}</div>
        <div class="grid three" id="list">${items.length ? items.map((x) => card(o.card(x))).join('') : `<p class="muted">${lang === 'bn' ? 'এই ফিল্টারে কিছু নেই।' : 'Nothing matches this filter.'}</p>`}</div>`;
    };
    return {
      title: o.title,
      html: draw(initial),
      after: () => {
        const rerender = (values) => {
          const v = { ...initial, ...values };
          q('#main').innerHTML = draw(v);
          bindFilters(rerender);
        };
        bindFilters(rerender);
      },
    };
  }

  function crumb(route, label) {
    return `<p class="crumb"><a href="#/${route}">← ${esc(label)}</a></p>`;
  }
  function notFound(route) {
    return { title: '404', html: `<h1>${lang === 'bn' ? 'পাওয়া যায়নি' : 'Not found'}</h1>${crumb(route, t(route === 'cities' ? 'cities' : route))}` };
  }

  // ---------- router ----------
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, query = ''] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    const params = Object.fromEntries(new URLSearchParams(query));
    return { route: parts[0] || '', id: parts[1] || '', params: { ...params, id: parts[1] || params.id || '' } };
  }

  function render() {
    const { route, params } = parseHash();
    const main = q('#main');
    let page;
    if (route === '' ) page = PAGES[''](params);
    else if (route === 'cities') page = PAGES.cities(params);
    else if (PAGES[route]) page = PAGES[route](params);
    else page = notFound('');
    if (!page) page = notFound('');
    main.innerHTML = page.html;
    document.title = `${page.title} · ${CFG.brand.name}`;
    document.querySelectorAll('#nav a').forEach((a) => a.classList.toggle('active', a.dataset.r === route));
    if (page.after) page.after();
    renderChrome();
    q('#nav').classList.remove('open');
    q('#menu').setAttribute('aria-expanded', 'false');
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  // Main page event bindings (once)
  q('#lang').addEventListener('click', () => {
    lang = lang === 'bn' ? 'en' : 'bn';
    localStorage.setItem(KEY.lang, lang);
    render();
  });
  q('#cur').addEventListener('click', () => {
    cur = cur === 'INR' ? 'BDT' : 'INR';
    localStorage.setItem(KEY.cur, cur);
    render();
  });
  q('#menu').addEventListener('click', (e) => {
    const nav = q('#nav');
    nav.classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', String(nav.classList.contains('open')));
  });
  window.addEventListener('hashchange', render);

  // ---------- splash ----------
  function setupSplash() {
    const el = q('#splash');
    if (!CFG.splash.enabled || sessionStorage.getItem('ct_splash')) {
      el.remove();
      return;
    }
    q('#splash-mark').textContent = CFG.brand.short;
    q('#splash-name').innerHTML = `${esc(CFG.brand.name)}`;
    sessionStorage.setItem('ct_splash', '1');
    const hide = () => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 600);
    };
    el.addEventListener('click', hide);
    setTimeout(hide, CFG.splash.durationMs);
  }

  setupSplash();
  render();
})();
