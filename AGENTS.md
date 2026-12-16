# Project notes

- This is an Angular 13 portfolio that builds into `docs/` for GitHub Pages.
- On modern Node versions, run Angular commands with `NODE_OPTIONS=--openssl-legacy-provider`, for example:
  `NODE_OPTIONS=--openssl-legacy-provider npm start -- --host 127.0.0.1 --port 4200`
- Production build: `NODE_OPTIONS=--openssl-legacy-provider npm run build`
- Scoped root component test: `CHROME_BIN=/snap/bin/brave NODE_OPTIONS=--openssl-legacy-provider npm test -- --watch=false --browsers=ChromeHeadless --include='**/app.component.spec.ts'`
