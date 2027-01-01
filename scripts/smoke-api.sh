#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${API_URL:-http://localhost:3000}"
PASS=0
FAIL=0

check() {
  local name="$1"
  local expected="$2"
  local actual="$3"
  if [ "$actual" = "$expected" ]; then
    echo "PASS [$actual] $name"
    PASS=$((PASS + 1))
  else
    echo "FAIL [got $actual, expected $expected] $name"
    FAIL=$((FAIL + 1))
  fi
}

echo "=== BoticaApp Smoke API ($BASE_URL) ==="

# 1. Health
CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/api/health")
check "GET /api/health" "200" "$CODE"

# 2. Protected routes reject unauthenticated
CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/api/reports/analytics")
check "GET /api/reports/analytics (no token -> 401)" "401" "$CODE"
CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/api/sales")
check "GET /api/sales (no token -> 401)" "401" "$CODE"
CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/api/recipes")
check "GET /api/recipes (no token -> 401)" "401" "$CODE"

# 3. Login admin & cliente
ADMIN_TOKEN=$(curl -s -X POST "$BASE_URL/api/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"admin@botica.com","password":"123456"}' | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).token||''));")
[ -n "$ADMIN_TOKEN" ] && check "POST /api/auth/login (admin)" "ok" "ok" || check "POST /api/auth/login (admin)" "ok" "missing_token"

CLIENT_TOKEN=$(curl -s -X POST "$BASE_URL/api/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"cliente@botica.com","password":"123456"}' | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).token||''));")
[ -n "$CLIENT_TOKEN" ] && check "POST /api/auth/login (cliente)" "ok" "ok" || check "POST /api/auth/login (cliente)" "ok" "missing_token"

# 4. Role guards
CODE=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $CLIENT_TOKEN" "$BASE_URL/api/suppliers")
check "GET /api/suppliers (cliente -> 403)" "403" "$CODE"
CODE=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $CLIENT_TOKEN" "$BASE_URL/api/reports/analytics")
check "GET /api/reports/analytics (cliente -> 403)" "403" "$CODE"
CODE=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $CLIENT_TOKEN" "$BASE_URL/api/sales")
check "GET /api/sales (cliente -> 403)" "403" "$CODE"

# 5. Products pagination & units
PROD_INFO=$(curl -s "$BASE_URL/api/products?page=1&limit=100" | node -e "
let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{
  const j=JSON.parse(d);
  const caja=j.products.find(p=>p.unidades_por_caja && p.stock >= p.unidades_por_caja);
  console.log(j.total + '|' + (caja ? caja.id : '') + '|' + (caja ? caja.unidades_por_caja : '') + '|' + (caja ? caja.stock : ''));
});")
TOTAL_PRODS=$(echo "$PROD_INFO" | cut -d'|' -f1)
CAJA_ID=$(echo "$PROD_INFO" | cut -d'|' -f2)
CAJA_FACTOR=$(echo "$PROD_INFO" | cut -d'|' -f3)
CAJA_STOCK=$(echo "$PROD_INFO" | cut -d'|' -f4)
check "GET /api/products (total 100)" "100" "$TOTAL_PRODS"

# 6. Reports exports (CSV/Excel/PDF with Bearer)
CODE=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $ADMIN_TOKEN" "$BASE_URL/api/reports/analytics")
check "GET /api/reports/analytics (admin)" "200" "$CODE"
CODE=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $ADMIN_TOKEN" "$BASE_URL/api/reports/export/csv?type=sales")
check "GET /api/reports/export/csv (admin)" "200" "$CODE"
CODE=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $ADMIN_TOKEN" "$BASE_URL/api/reports/export/excel")
check "GET /api/reports/export/excel (admin)" "200" "$CODE"
CODE=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $ADMIN_TOKEN" "$BASE_URL/api/reports/export/pdf")
check "GET /api/reports/export/pdf (admin)" "200" "$CODE"

# 7. POS Sales validations
CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/api/sales" \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d "{\"tipo_comprobante\":\"Factura\",\"cliente_nombre\":\"Test\",\"items\":[{\"producto_id\":100,\"cantidad\":1}]}")
check "POST /api/sales Factura sin RUC -> 400" "400" "$CODE"

CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/api/sales" \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d "{\"tipo_comprobante\":\"Boleta\",\"items\":[{\"producto_id\":100,\"cantidad\":1,\"precio_unitario\":0}]}")
check "POST /api/sales precio 0 -> 400" "400" "$CODE"

CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/api/sales" \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d "{\"tipo_comprobante\":\"Boleta\",\"items\":[{\"producto_id\":100,\"cantidad\":99999}]}")
check "POST /api/sales stock insuficiente -> 400" "400" "$CODE"

# 8. Sale by CAJA with edited price & verify stock deduction
if [ -n "$CAJA_ID" ]; then
  SALE_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/sales" \
    -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
    -d "{\"tipo_comprobante\":\"Boleta\",\"metodo_pago\":\"Efectivo\",\"monto_recibido\":50,\"items\":[{\"producto_id\":$CAJA_ID,\"cantidad\":1,\"unidad\":\"CAJA\",\"precio_unitario\":25.00}]}")
  SALE_CODE=$(echo "$SALE_RESP" | tail -n1)
  check "POST /api/sales CAJA precio especial -> 201" "201" "$SALE_CODE"

  NEW_STOCK=$(curl -s "$BASE_URL/api/products/$CAJA_ID" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).product.stock));")
  EXPECTED_STOCK=$((CAJA_STOCK - CAJA_FACTOR))
  check "Stock descontado por factor CAJA ($CAJA_STOCK - $CAJA_FACTOR)" "$EXPECTED_STOCK" "$NEW_STOCK"
fi

# 9. Sales pagination + filters
SALES_PAGE=$(curl -s -H "Authorization: Bearer $ADMIN_TOKEN" "$BASE_URL/api/sales?page=1&limit=2&tipo_comprobante=Boleta" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{const j=JSON.parse(d);console.log(j.success+'|'+(j.sales?.length||0)+'|'+(j.totalPages>=1));});")
check "GET /api/sales paginado + filtro Boleta" "true|2|true" "$SALES_PAGE"

# 10. Suppliers pagination
SUPP_PAGE=$(curl -s -H "Authorization: Bearer $ADMIN_TOKEN" "$BASE_URL/api/suppliers?page=1&limit=5" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{const j=JSON.parse(d);console.log(j.success+'|'+(j.suppliers?.length||0)+'|'+(j.total>0));});")
check "GET /api/suppliers paginado" "true|5|true" "$SUPP_PAGE"

echo "=== Resumen: PASS=$PASS FAIL=$FAIL ==="
[ "$FAIL" -eq 0 ]
