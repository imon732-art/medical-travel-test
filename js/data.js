// SAMPLE DATA ONLY. No profile here is a real doctor, hospital or partner.
// Replace with real, verified content from the admin system later.
window.SITE_DATA = (() => {
  const CITIES = [
    { id: 'kolkata', en: 'Kolkata', bn: 'কলকাতা', live: true },
    { id: 'chennai', en: 'Chennai', bn: 'চেন্নাই', live: false },
    { id: 'bengaluru', en: 'Bengaluru', bn: 'বেঙ্গালুরু', live: false },
    { id: 'bhubaneswar', en: 'Bhubaneswar', bn: 'ভুবনেশ্বর', live: false },
    { id: 'cuttack', en: 'Cuttack', bn: 'কটক', live: false },
  ];

  const HOSPITALS = [
    { id: 'sample-hosp-kol-1', city: 'kolkata', name: 'Sample Hospital A', dept: ['Cardiology', 'Oncology', 'Orthopaedics'], beds: 300, cost: { en: 'Cardiac bypass: ₹2,50,000–4,00,000 (estimate)', bn: 'হার্ট বাইপাস: ₹২,৫০,০০০–৪,০০,০০০ (আনুমানিক)' }, distanceKm: 4, photo: 'A' },
    { id: 'sample-hosp-kol-2', city: 'kolkata', name: 'Sample Hospital B', dept: ['Neurology', 'Gastroenterology', 'IVF & Fertility'], beds: 180, cost: { en: 'Knee replacement: ₹1,20,000–1,80,000 (estimate)', bn: 'হাঁটু প্রতিস্থাপন: ₹১,২০,০০০–১,৮০,০০০ (আনুমানিক)' }, distanceKm: 7, photo: 'B' },
    { id: 'sample-hosp-che-1', city: 'chennai', name: 'Sample Hospital C', dept: ['Oncology', 'Nephrology'], beds: 400, cost: { en: 'Estimate on request', bn: 'অনুরোধে আনুমানিক খরচ' }, distanceKm: 3, photo: 'C' },
  ];

  const DOCTORS = [
    { id: 'sample-doc-1', city: 'kolkata', name: 'Dr. Sample One', specialty: 'Cardiology', qual: 'MD, DM (sample)', exp: 15, langs: ['English', 'Bangla', 'Hindi'], gender: 'male', hospital: 'sample-hosp-kol-1', fee: 1200, slots: ['10:00', '11:30', '15:00'], photo: 'S1' },
    { id: 'sample-doc-2', city: 'kolkata', name: 'Dr. Sample Two', specialty: 'Gastroenterology', qual: 'MD, DM (sample)', exp: 11, langs: ['English', 'Hindi'], gender: 'female', hospital: 'sample-hosp-kol-2', fee: 900, slots: ['09:30', '12:00', '16:00'], photo: 'S2' },
    { id: 'sample-doc-3', city: 'kolkata', name: 'Dr. Sample Three', specialty: 'IVF & Fertility', qual: 'MS, DNB (sample)', exp: 18, langs: ['English', 'Bangla'], gender: 'female', hospital: 'sample-hosp-kol-2', fee: 1500, slots: ['11:00', '14:00'], photo: 'S3' },
    { id: 'sample-doc-4', city: 'chennai', name: 'Dr. Sample Four', specialty: 'Oncology', qual: 'MD (sample)', exp: 20, langs: ['English'], gender: 'male', hospital: 'sample-hosp-che-1', fee: 2000, slots: ['10:30', '15:30'], photo: 'S4' },
  ];

  const IVF = [
    { id: 'sample-ivf-1', city: 'kolkata', name: 'Sample Fertility Centre', note: 'IVF, IUI, egg freezing (sample)', cost: { en: 'IVF cycle: estimate on consultation', bn: 'IVF চক্র: পরামর্শের পর আনুমানিক খরচ' }, photo: 'F' },
  ];

  const STAYS = [
    { id: 'sample-stay-1', city: 'kolkata', name: 'Sample Serviced Apartment', type: 'Furnished apartment', bedrooms: 2, guests: 4, distanceKm: 2, amenities: ['Kitchenette', 'Wi-Fi', 'Laundry'], daily: 2500, weekly: 15000, monthly: 45000, photo: 'P1' },
    { id: 'sample-stay-2', city: 'kolkata', name: 'Sample Guest House', type: 'Guesthouse', bedrooms: 1, guests: 2, distanceKm: 3, amenities: ['Breakfast', 'Wi-Fi'], daily: 1500, weekly: 9000, monthly: 26000, photo: 'P2' },
    { id: 'sample-stay-3', city: 'chennai', name: 'Sample Hotel', type: 'Hotel', bedrooms: 1, guests: 2, distanceKm: 1, amenities: ['Wi-Fi', 'Airport pickup'], daily: 2200, weekly: 13000, monthly: 40000, photo: 'P3' },
  ];

  const CARE = [
    { id: 'sample-care-1', city: 'kolkata', name: 'Sample Caretaker (male)', role: 'Caretaker', gender: 'male', exp: 6, langs: ['Bangla', 'Hindi'], hourly: 150, daily: 1000, monthly: 25000, photo: 'C1' },
    { id: 'sample-care-2', city: 'kolkata', name: 'Sample Registered Nurse (female)', role: 'Registered nurse', gender: 'female', exp: 9, langs: ['English', 'Bangla'], hourly: 300, daily: 2200, monthly: 55000, photo: 'N1' },
    { id: 'sample-care-3', city: 'chennai', name: 'Sample Cook & Caretaker (female)', role: 'Cook & caretaker', gender: 'female', exp: 4, langs: ['Bangla', 'Tamil'], hourly: 120, daily: 900, monthly: 20000, photo: 'C2' },
  ];

  const VEHICLES = [
    { id: 'sample-veh-1', city: 'kolkata', name: 'Sample Sedan', type: 'Sedan', seats: 4, facilities: ['AC', 'Wi-Fi'], hourly: 400, daily: 3000, photo: 'V1' },
    { id: 'sample-veh-2', city: 'kolkata', name: 'Sample SUV', type: 'SUV', seats: 6, facilities: ['AC', 'Luggage space'], hourly: 550, daily: 4000, photo: 'V2' },
    { id: 'sample-veh-3', city: 'kolkata', name: 'Sample Ambulance', type: 'Ambulance', seats: 3, facilities: ['Stretcher', 'Oxygen'], hourly: 900, daily: 7000, photo: 'V3' },
    { id: 'sample-veh-4', city: 'kolkata', name: 'Sample Wheelchair-accessible van', type: 'Wheelchair-accessible', seats: 5, facilities: ['Ramp', 'AC'], hourly: 600, daily: 4500, photo: 'V4' },
  ];

  const CHECKUPS = [
    { id: 'sample-chk-1', city: 'kolkata', name: 'Sample Basic Checkup', items: ['Blood tests', 'ECG', 'Doctor review'], price: 6000 },
    { id: 'sample-chk-2', city: 'kolkata', name: 'Sample Full Heart Checkup', items: ['ECG', 'Echo', 'Stress test', 'Cardiologist review'], price: 18000 },
  ];

  const SIGHTSEEING = [
    { id: 'sample-sight-1', city: 'kolkata', name: 'Sample Half-day city tour', duration: '4 hours', price: 4000, note: 'Subject to medical advice and visa conditions' },
    { id: 'sample-sight-2', city: 'kolkata', name: 'Sample Family day trip', duration: 'Full day', price: 9000, note: 'Subject to medical advice and visa conditions' },
  ];

  // Base service charges in INR per unit, by city. Admin will manage these.
  const PRICES = {
    kolkata: { transfer: 1200, guide: 1500, sim: 500 },
    chennai: { transfer: 1400, guide: 1700, sim: 600 },
    bengaluru: { transfer: 1500, guide: 1800, sim: 600 },
    bhubaneswar: { transfer: 1000, guide: 1300, sim: 500 },
    cuttack: { transfer: 900, guide: 1200, sim: 450 },
  };

  const VISA = {
    medical: ['Valid passport (at least 6 months validity)', 'Passport-size photos', 'Medical reports and prescriptions', 'Hospital invitation / appointment letter', 'Bank statement', 'Completed application form'],
    attendant: ['Valid passport', 'Passport-size photos', "Patient's medical visa reference", 'Relationship proof', 'Bank statement', 'Completed application form'],
  };

  const FAQ = [
    { q: { en: 'Do I need an account to ask for help?', bn: 'সাহায্য চাইতে কি অ্যাকাউন্ট লাগে?' }, a: { en: 'No. You can send a request without an account and get a case ID.', bn: 'না। অ্যাকাউন্ট ছাড়াই অনুরোধ পাঠানো যায় এবং একটি কেস আইডি পাওয়া যায়।' } },
    { q: { en: 'Is my request a confirmed booking?', bn: 'আমার অনুরোধ কি নিশ্চিত বুকিং?' }, a: { en: 'No. A request is confirmed only after the provider confirms it in writing.', bn: 'না। প্রদানকারী লিখিতভাবে নিশ্চিত করলেই বুকিং নিশ্চিত।' } },
    { q: { en: 'Do you give medical advice?', bn: 'আপনারা কি চিকিৎসা পরামর্শ দেন?' }, a: { en: 'No. We arrange and coordinate services. Medical decisions are made with your doctor.', bn: 'না। আমরা সেবার ব্যবস্থা ও সমন্বয় করি। চিকিৎসার সিদ্ধান্ত আপনার ডাক্তারের সাথে।' } },
    { q: { en: 'How do I see the cost?', bn: 'খরচ কীভাবে দেখব?' }, a: { en: 'Use the Prices page for sample rates in INR and BDT. A quote is prepared after your request.', bn: 'নমুনা রেট INR ও BDT-তে Prices পেজে দেখুন। অনুরোধের পর আলাদা কোটেশন দেওয়া হয়।' } },
  ];

  return { CITIES, HOSPITALS, DOCTORS, IVF, STAYS, CARE, VEHICLES, CHECKUPS, SIGHTSEEING, PRICES, VISA, FAQ };
})();
