.PHONY: lint test
# K4 Dobrana Studio. No containers: the app runs on Cloudflare Workers (locally `npm run dev`).
lint:
	npx tsc --noEmit && npx astro check --root web
test:
	npm run build && npx vitest run
