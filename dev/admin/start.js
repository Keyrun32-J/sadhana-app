window.SADHANA_ADMIN = { url: 'https://tcgehsdhuhgomshfefrs.supabase.co', key: 'sb_publishable_NDvlEfMYOzlWI5BQB5slJg_86ctQaVw' };
{ let m; try { m = localStorage.getItem('sadhana-admin-mode'); } catch (e) {} document.documentElement.dataset.mode = m === 'light' || m === 'dark' ? m : matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'; }
