.PHONY: lint test audit perf perf-ci check-template shots deploy

REQUIRED := README.md CLAUDE.md STATUS.md BRIEF.md DESIGN.md STYLE.md CHECKLIST.md .editorconfig .gitignore .env.example docs/adr/0000-template.md docs/references docs/audit

lint:
	npx astro check

test:
	npm test

# Local security/dependency audit; each tool is optional and skipped when missing.
audit:
	@command -v gitleaks >/dev/null && gitleaks detect --no-banner || echo "skip: gitleaks not installed"
	@[ -f package.json ] && npm audit --audit-level=high || true
	@[ -f composer.json ] && composer audit || true
	@command -v trivy >/dev/null && trivy fs --quiet --severity HIGH,CRITICAL . || echo "skip: trivy not installed"

# Speed and scoring (see Portfolio360 docs/PERF-TESTING.md). Needs Chrome and Node.
# Usage: make perf URL=http://localhost:4321   (measure the production build, not the dev server)
URL ?= http://localhost:4321
perf:
	@mkdir -p docs/audit
	npx --yes lighthouse $(URL) --form-factor=mobile --screenEmulation.mobile --chrome-flags="--headless=new" --output=html --output=json --output-path=docs/audit/lighthouse-mobile --quiet
	npx --yes lighthouse $(URL) --preset=desktop --chrome-flags="--headless=new" --output=html --output=json --output-path=docs/audit/lighthouse-desktop --quiet
	@echo "raporty: docs/audit/lighthouse-mobile.report.html, lighthouse-desktop.report.html"

perf-ci:
	npx --yes @lhci/cli autorun --config=lighthouserc.json

shots:
	@echo "configure screenshots (Playwright) at 390px and 1440px into docs/audit/shots/"

check-template:
	@missing=0; for f in $(REQUIRED); do [ -e "$$f" ] || { echo "missing: $$f"; missing=1; }; done; \
	[ $$missing -eq 0 ] && echo "template OK" || exit 1

# Deploy to Cloudflare Pages (MANUAL, after `npx wrangler login`; the agent never runs this without the author's approval). See docs/DEPLOY.md.
# Production demo build: indexing OFF (noindex).
deploy:
	ALLOW_INDEXING=false SITE_URL=https://dobrana-wizytowka.lukaszzychal.dev npm run build
	npx wrangler pages deploy dist --project-name dobrana-wizytowka --branch main
