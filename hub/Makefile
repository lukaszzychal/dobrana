.PHONY: dev build check test deploy
dev:
	npm run dev
build:
	ALLOW_INDEXING=false SITE_URL=https://dobrana.lukaszzychal.dev npm run build
check:
	npx astro check
test: build
	npm test
deploy:
	ALLOW_INDEXING=false SITE_URL=https://dobrana.lukaszzychal.dev npm run build
	npx wrangler pages deploy dist --project-name dobrana-hub --branch main
