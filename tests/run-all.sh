#!/bin/bash
# ═══════════════════════════════════════════════════════════════════════════
# Повний локальний прогін тестів (ІЗОЛЬОВАНЕ середовище, не робочий Supabase).
# Потрібно: PostgreSQL 16 (psql, сервер на $PGHOST:$PGPORT), Node 20+, Python 3 + playwright (chromium).
#   npm i pg@8 @supabase/supabase-js@2.45.4 esbuild qrcode-generator@1.4.4   (у будь-якій теці; вкажіть NODE_PATH)
# Приклад:
#   PGHOST=/tmp PGPORT=54329 NODE_PATH=~/stack/node_modules tests/run-all.sh
# ═══════════════════════════════════════════════════════════════════════════
set -e
cd "$(dirname "$0")/.."
PGH=${PGHOST:-/tmp}; PGP=${PGPORT:-5432}; export PGOPTIONS="-c client_min_messages=warning"
LIB=${AK_LIB:-/tmp/ak-lib}; mkdir -p "$LIB"
NM=${NODE_PATH:?set NODE_PATH to a node_modules with pg, @supabase/supabase-js, esbuild, qrcode-generator}
echo "export * from '@supabase/supabase-js';" > "$LIB/entry.mjs"
(cd "$LIB" && NODE_PATH=$NM node -e "require('$NM/esbuild').buildSync({entryPoints:['entry.mjs'],bundle:true,format:'esm',platform:'browser',outfile:'supabase.esm.js',nodePaths:['$NM']})")
cp "$NM/qrcode-generator/qrcode.js" "$LIB/qrcode.js"
fresh() { psql -h $PGH -p $PGP -U postgres -q -c "drop database if exists $1"; psql -h $PGH -p $PGP -U postgres -q -c "create database $1";
  for f in tests/sql/00_supabase_shim.sql supabase/migrations/*.sql; do psql -h $PGH -p $PGP -U postgres -d $1 -q -v ON_ERROR_STOP=1 -f "$f" >/dev/null; done; }
echo "── Coexistence with other apps in the same Supabase project"
psql -h $PGH -p $PGP -U postgres -q -c "drop database if exists ak_co"; psql -h $PGH -p $PGP -U postgres -q -c "create database ak_co"
for f in tests/sql/00_supabase_shim.sql tests/sql/10_other_apps_before.sql supabase/migrations/*.sql supabase/migrations/*.sql; do psql -h $PGH -p $PGP -U postgres -d ak_co -q -v ON_ERROR_STOP=1 -f "$f" >/dev/null; done
PGOPTIONS="-c client_min_messages=notice" psql -h $PGH -p $PGP -U postgres -d ak_co -q -v ON_ERROR_STOP=1 -f tests/sql/11_other_apps_after.sql 2>&1 | grep -o "PASS.*\|FAIL.*"
echo "── DB acceptance tests"; fresh ak_test
PGURL="postgres://postgres@localhost:$PGP/ak_test?host=$PGH" node tests/db/acceptance.test.cjs > "$LIB/db.json"; node -e "console.log('DB checks passed:', JSON.parse(require('fs').readFileSync('$LIB/db.json')).passed)"
echo "── E2E (browser)"; fresh ak_e2e
psql -h $PGH -p $PGP -U postgres -d ak_e2e -q -c "insert into auth.users(id,email) values ('11111111-1111-4111-8111-111111111111','taras@test.local'); select ak_private.grant_teacher('taras@test.local','Taras');" >/dev/null
PGURL="postgres://postgres@localhost:$PGP/ak_e2e?host=$PGH" PORT=8787 TEST_USERS='[{"id":"11111111-1111-4111-8111-111111111111","email":"taras@test.local","password":"secret-pass-1"}]' node tests/e2e/gateway.cjs > "$LIB/gateway.log" 2>&1 &
GW=$!; trap "kill $GW" EXIT; sleep 1
export AK_SUPABASE_ESM="$LIB/supabase.esm.js" AK_QRCODE_JS="$LIB/qrcode.js" AK_SHOTS="${AK_SHOTS:-$LIB/shots}"
set +e
for t in tests/e2e/test_0*.py; do echo "── $t"; python3 "$t" 2>&1 | grep -E "^(PASS|FAIL)|ERRORS|Error|error:" ; done
