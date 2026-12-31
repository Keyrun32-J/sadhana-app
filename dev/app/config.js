// What can be changed without touching the rest of the app: free period, prices, and the address of the account server.
const CONFIG = {
  // Empty = test version: accounts and payments are played out on this phone only. The web and Android builds set SADHANA_LIVE (web-build/build_web.py) and use KJ's Supabase project.
  // The publishable key is meant to be seen by everyone; what it may do is decided in server/setup.sql. Never put a secret key here
  server: window.SADHANA_LIVE ? { url: 'https://tcgehsdhuhgomshfefrs.supabase.co', key: 'sb_publishable_NDvlEfMYOzlWI5BQB5slJg_86ctQaVw' } : { url: '', key: '' },
  // Launch: everybody uses everything free. until: null = no end date yet. The live server can change this for all phones without an app update
  launch: { on: true, until: null }, // until: '2027-06-30'
  trialDays: 14, // free days for each new person once the launch is over. They start on the day the app is first opened
  freeDays: 7, // days of the course that stay free for ever: lesson 1
  plans: { // sample prices. In the shops the real price comes from Google or Apple
    year: { t: 'Yearly', price: '₹999', per: 'a year', every: 'every year', days: 365, note: 'About ₹83 a month' }, month: { t: 'Monthly', price: '₹200', per: 'a month', every: 'every month', days: 30, note: 'Leave any month' },
  },
  accounts: false, // only until the live server has answered once (settings.accounts_on): without it nobody is held up by an ask to sign up that cannot work
  mustJoin: window.TEST_V !== 'a', // KJ, 2026-12-31, after comparing two versions with the team: everything after lesson 1 needs a free account. false: everything open, people are only invited to save their progress. The live server decides for all phones: settings.must_join
  site: 'https://sadhanaapp.in/', // where the Android app is downloaded, and where a newer one is found
  contact: 'support@sadhanaapp.in', // support address, needed before launch
  manage: 'https://play.google.com/store/account/subscriptions', // where a real membership is cancelled
};
