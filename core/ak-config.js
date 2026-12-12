/* ═══════════════════════════════════════════════════════════════════════════
   ADVANCED KIDS 2.0 · НАЛАШТУВАННЯ ПЛАТФОРМИ — єдине місце для ключів
   ───────────────────────────────────────────────────────────────────────────
   SUPABASE_URL / SUPABASE_KEY — той самий проєкт, що й у live-режимі уроків.
     Лише ПУБЛІЧНИЙ (publishable / anon) ключ. Він і так видимий у браузері;
     захист даних забезпечують RLS-політики та серверні функції.
     ⚠ Service Role Key сюди НІКОЛИ не вписуйте.
   Порожні значення → Teacher Dashboard і Student Mode показують
   «Platform requires configuration», уроки працюють як раніше.
   ═══════════════════════════════════════════════════════════════════════════ */
window.AK_CONFIG = Object.assign({
  SUPABASE_URL : 'https://yhekszqxheljbxoucalt.supabase.co',
  SUPABASE_KEY : 'sb_publishable_knHTxZLX-Ucg0WtnfP0RTw_ytJ2Dyoa',
  DB_PREFIX    : 'ak_',              // префікс таблиць і функцій платформи в спільному проєкті Supabase
  COURSE_CODE  : 'advanced-kids-2',
  COURSE_TITLE : 'Advanced Kids 2.0',
  TIMEZONE     : 'Europe/Kyiv',
  SUPABASE_JS  : 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm',
  ACCESS_LINK_HOURS : 168          // термін дії посилання активації (7 днів)
}, window.AK_CONFIG || {});
