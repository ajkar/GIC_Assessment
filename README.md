# DemoBlaze E2E Test Suite

This repository contains Cypress end-to-end tests written with BDD-style Cucumber feature files for the DemoBlaze product store (https://www.demoblaze.com/).

## 🛠️ Setup Instructions
Follow these steps on macOS (adjust for Linux/Windows):

1. Install a recent Node.js LTS (recommended: 16.x or 18.x). If you use macOS and see native module build errors, install Xcode Command Line Tools:

```bash
# install Xcode Command Line Tools on macOS
xcode-select --install
```

2. From the repository root install dependencies:

```bash
# install packages (use npm ci in CI for reproducible installs)
npm install
```

3. If you run into native build issues (fsevents/node-gyp), ensure Xcode/CLT is installed and retry `npm install`.

4. (Optional) If Cypress cache or binary is a problem, clear and reinstall:

```bash
# clear cypress cache
npx cypress cache clear
# reinstall node modules then (re)install cypress binary
npm install
```

5. Verify the configuration files exist and are valid JSON/JS:
- `cypress.json` (or `cypress.config.js` for Cypress 10+)
- `cypress/plugins/index.js` — plugin registration for cucumber preprocessor
- `webpack.config.js` (if used) — loader for `.feature` files

## 🏗️ Technology Stack
- Test runner: Cypress (v6.x in this repo; adjust if you upgraded)
- BDD integration: `cypress-cucumber-preprocessor` (feature files + step definitions)
- Assertions & stubbing: Cypress (chai + sinon via Cypress)
- Language: JavaScript

Files of interest:
- Feature files: `cypress/integration/*.feature`
- Step definitions: `cypress/integration/**/demoblaze.js`
- Cypress support: `cypress/support/index.js`
- Cypress plugins: `cypress/plugins/index.js`

We added convenience helpers in the steps:
- Network interception helpers that collect requests and assert there are no external calls during certain scenarios.
- A global `Before` hook that validates JSON API responses (ensures 2xx–3xx status codes) for each scenario.

## ▶️ Test Execution
Open the interactive Cypress Test Runner:

```bash
npm run cypress:open
```


## API / Network Interception Tests
- The suite includes steps to `cy.intercept()` and collect requests in-memory for assertions.
- A `Before` hook validates JSON responses and fails a scenario if any JSON API response returns a non-success status code.

If external third-party hosts are expected during an interaction (CDNs, analytics, payment gateways), whitelist their hostnames in the network assertions, or narrow the intercept rule to specific endpoints.

Example: whitelist by hostname in `Then no external network requests should be made` step:

```js
const allowed = ['www.demoblaze.com'];
const external = monitoredRequests.filter(r => {
  const host = new URL(r.url).hostname;
  return !allowed.includes(host);
});
expect(external.length).to.equal(0);
```

## Troubleshooting / Common Errors
- Webpack Compilation Error (parsing `.feature`):
  - Ensure `cypress-cucumber-preprocessor` and the required preprocessor (browserify/webpack) are installed and configured.
  - Confirm `cypress/plugins/index.js` registers the preprocessor (see file for example usage).
  - If you switched to Cypress 10+, you need to update the config format and plugin wiring.


## Extending the Suite
- Add new feature files under `cypress/integration/` and place corresponding step definitions in `cypress/integration/<folder>/`.
- To validate API responses more strictly, integrate a JSON schema validator (like AJV) in the `Before` hook and run schema validations per-endpoint.

