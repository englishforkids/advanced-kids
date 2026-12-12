"""ЛИШЕ ДЛЯ ТЕСТІВ: Playwright-обгортка. Перенаправляє Supabase на локальний шлюз,
supabase-js і qrcode — на локальні копії, зовнішні шрифти вимикає."""
import os, re, json
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://localhost:8787')
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHOTS = os.environ.get('AK_SHOTS', '/tmp/ak-shots'); os.makedirs(SHOTS, exist_ok=True)
SUPABASE_ESM = os.environ.get('AK_SUPABASE_ESM', '/tmp/ak-lib/supabase.esm.js')   # esbuild-бандл @supabase/supabase-js@2.45.4
QRCODE_JS = os.environ.get('AK_QRCODE_JS', '/tmp/ak-lib/qrcode.js')              # qrcode-generator@1.4.4
STATE = os.environ.get('AK_STATE', '/tmp/ak-teacher-state.json')
SB = 'https://yhekszqxheljbxoucalt.supabase.co'

def wire(ctx, log):
    def sb(route):
        url = route.request.url.replace(SB, BASE)
        try:
            resp = route.fetch(url=url)
            route.fulfill(response=resp)
        except Exception as e:
            log.append(('route-error', str(e))); route.abort()
    # Playwright перевіряє маршрути у ЗВОРОТНОМУ порядку: загальне правило — першим
    ctx.route(re.compile(r'^https?://(?!localhost).*'), lambda r: r.abort())
    ctx.route(re.compile(r'^https://yhekszqxheljbxoucalt\.supabase\.co/.*'), sb)
    ctx.route(re.compile(r'^https://cdn\.jsdelivr\.net/npm/@supabase/supabase-js.*'), lambda r: r.fulfill(path=SUPABASE_ESM, content_type='text/javascript'))
    ctx.route(re.compile(r'^https://cdn\.jsdelivr\.net/npm/qrcode-generator.*'), lambda r: r.fulfill(path=QRCODE_JS, content_type='text/javascript'))
    ctx.route(re.compile(r'^https://fonts\.(googleapis|gstatic)\.com/.*'), lambda r: r.fulfill(body='', content_type='text/css'))

def new_page(browser, log, viewport=(1366, 768), storage=None):
    ctx = browser.new_context(viewport={'width': viewport[0], 'height': viewport[1]}, storage_state=storage)
    wire(ctx, log)
    p = ctx.new_page()
    p.on('console', lambda m: log.append(('console-' + m.type, m.text)) if m.type in ('error', 'warning') else None)
    p.on('pageerror', lambda e: log.append(('pageerror', str(e))))
    return ctx, p
