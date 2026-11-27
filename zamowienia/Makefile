.PHONY: deps lint test audit perf perf-ci check-template

REQUIRED := README.md CLAUDE.md STATUS.md BRIEF.md DESIGN.md STYLE.md CHECKLIST.md .editorconfig .gitignore .env.example docs/adr/0000-template.md docs/references docs/audit

# Zależności: front K2 czyta katalog bukietów i konfigurację TypeScript z K1 (../), więc instalujemy oba.
# Bez kontenerów: aplikacja działa na Cloudflare Workers (lokalnie `npm run dev` = wrangler dev z D1 i Durable Object).
deps:
	cd .. && npm ci
	npm ci

lint:
	npx tsc --noEmit && npx astro check --root web

test:
	npm run build && npx vitest run

# Local security/dependency audit; each tool is optional and skipped when missing.
audit:
	@command -v gitleaks >/dev/null && gitleaks detect --no-banner || echo "skip: gitleaks not installed"
	@[ -f package.json ] && npm audit --audit-level=high || true
	@[ -f composer.json ] && composer audit || true
	@command -v trivy >/dev/null && trivy fs --quiet --severity HIGH,CRITICAL . || echo "skip: trivy not installed"

# Szybkość i scoring (patrz Portfolio360 docs/PERF-TESTING.md). Wymaga Chrome i Node.
# Użycie: make perf URL=http://localhost:4321   (mierz build produkcyjny, nie dev server)
URL ?= http://localhost:4321
perf:
	@mkdir -p docs/audit
	npx --yes lighthouse $(URL) --form-factor=mobile --screenEmulation.mobile --chrome-flags="--headless=new" --output=html --output=json --output-path=docs/audit/lighthouse-mobile --quiet
	npx --yes lighthouse $(URL) --preset=desktop --chrome-flags="--headless=new" --output=html --output=json --output-path=docs/audit/lighthouse-desktop --quiet
	@echo "raporty: docs/audit/lighthouse-mobile.report.html, lighthouse-desktop.report.html"

perf-ci:
	npx --yes @lhci/cli autorun --config=lighthouserc.json

check-template:
	@missing=0; for f in $(REQUIRED); do [ -e "$$f" ] || { echo "missing: $$f"; missing=1; }; done; \
	[ $$missing -eq 0 ] && echo "template OK" || exit 1
