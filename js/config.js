// ============================================================
// BRAND & SETTINGS. Change name, logo, colours and rates here.
// Everything else in the site reads from this file.
// ============================================================
window.SITE_CONFIG = {
  brand: {
    name: 'CareBridge',            // working name, to be replaced
    short: 'CB',                   // used inside the logo mark
    tagline: { en: 'Medical travel, arranged with care', bn: 'চিকিৎসা ভ্রমণ, যত্নের সাথে আয়োজন' },
    colors: { primary: '#0f766e', dark: '#0b2545', accent: '#f59e0b' },
  },

  // Test-build banner shown on every page until the real content is supplied.
  testBanner: { en: 'TEST BUILD · all names, prices and profiles are sample data', bn: 'টেস্ট বিল্ড · সব নাম, দাম ও প্রোফাইল নমুনা তথ্য' },

  // Exchange rate: how many BDT for 1 INR. Placeholder, admin must set the real rate.
  rateBdtPerInr: 1.4,
  rateNote: { en: 'Placeholder rate. Final rate to be set by the admin.', bn: 'নমুনা রেট। চূড়ান্ত রেট অ্যাডমিন ঠিক করবেন।' },

  // Splash logo shown once per browser session.
  splash: { enabled: true, durationMs: 1800 },
};
