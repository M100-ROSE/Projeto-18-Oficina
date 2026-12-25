#!/usr/bin/env bash
# CI/CD pipeline para projetos empresariais (React + Node + MongoDB)
# Uso: ./scripts/ci-pipeline.sh [--skip-tests|--skip-build]
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BACKEND="$PROJECT_ROOT/backend"
FRONTEND="$PROJECT_ROOT/frontend"

SKIP_TESTS=0
SKIP_BUILD=0
for arg in "$@"; do
  case "$arg" in
    --skip-tests) SKIP_TESTS=1 ;;
    --skip-build) SKIP_BUILD=1 ;;
  esac
done

echo "=== CI Pipeline: $PROJECT_ROOT ==="

# --- Backend: dependÃªncias ---
echo "[1/6] Backend: instalando dependÃªncias"
( cd "$BACKEND" && npm ci --no-audit --no-fund --loglevel=error )

# --- Backend: testes ---
if [ "$SKIP_TESTS" -eq 0 ]; then
  echo "[2/6] Backend: executando Jest"
  ( cd "$BACKEND" && CI=true npx jest --ci --silent )
else
  echo "[2/6] Backend: pulando testes"
fi

# --- Frontend: dependÃªncias ---
echo "[3/6] Frontend: instalando dependÃªncias"
( cd "$FRONTEND" && npm ci --no-audit --no-fund --loglevel=error )

# --- Frontend: build ---
if [ "$SKIP_BUILD" -eq 0 ]; then
  echo "[4/6] Frontend: build de produÃ§Ã£o"
  ( cd "$FRONTEND" && CI=false npm run build )
else
  echo "[4/6] Frontend: pulando build"
fi

# --- E2E (opcional, requer mongodb-memory-server instalado) ---
echo "[5/6] E2E: verificando se script existe"
if [ -f "$PROJECT_ROOT/scripts/e2e-new.js" ]; then
  echo "[5/6] E2E: executando testes de ponta a ponta"
  node "$PROJECT_ROOT/scripts/e2e-new.js"
else
  echo "[5/6] E2E: script nÃ£o encontrado, pulando"
fi

# --- Git: verificando status ---
echo "[6/6] Git: status do repositÃ³rio"
git -C "$PROJECT_ROOT" status --short

echo "=== CI concluÃ­do com sucesso ==="

