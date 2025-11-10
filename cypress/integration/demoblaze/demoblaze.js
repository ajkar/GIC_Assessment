import { Given, When, Then, Before } from 'cypress-cucumber-preprocessor/steps';
import { DemoBlazePage } from '../../support/pageobject-po';

const page = new DemoBlazePage();

Given('I navigate to DemoBlaze website', () => {
    page.visit();
});

// simple array to collect intercepted requests during a test
let monitoredRequests = [];

// Validate API responses for JSON endpoints on every scenario
Before(() => {
    // Intercept all requests; when a response arrives check JSON responses return 2xx/3xx
    cy.intercept({ url: '**/*' }, (req) => {
        req.on('response', (res) => {
            const ct = (res.headers && (res.headers['content-type'] || res.headers['Content-Type'])) || '';
            // Only validate JSON API responses (avoid images/styles etc.)
            if (ct.toLowerCase().includes('application/json')) {
                // Assert status code is in the successful range
                expect(res.statusCode, `API ${req.method} ${req.url} returned ${res.statusCode}`).to.be.within(200, 399);
            }
        });
    });
});

Then('I should see the DemoBlaze homepage', () => {
    // Verify that the main elements of the homepage are visible
    cy.get('#narvbar-brand').should('be.visible');
});

Then('I should see the Product Store title', () => {
    cy.title().should('eq', 'STORE');
    cy.get('#narvbar-brand').should('contain', 'PRODUCT STORE');
});


Then('I should verify the website', () => {
    cy.url().should('eq', 'https://www.demoblaze.com/');
});

When('I login with credentials {string} and {string}', (username, password) => {
    page.login(username, password);
});

Then('I should see that I am logged in as {string}', (username) => {
    page.getLoggedInUser().should('contain', username);
});

When('I select the product {string}', (productName) => {
    page.selectProduct(productName);
});

Then('I should see the product details for {string}', (productName) => {
    page.verifyProductDetails(productName);
});

When('I click Add to cart', () => {
    page.addToCart();
});

Then('I should see a success message', () => {
    // Verify the alert was called with a success text (e.g. "Product added.")
    cy.get('@winAlert').should('have.been.called');
    cy.get('@winAlert').then((stub) => {
        const text = stub.getCall(0).args[0] || '';
        expect(text).to.match(/Product added|added to cart|Added/i);
    });
});

When('I go to the cart', () => {
    page.goToCart();
});

Then('the cart should contain {string}', (productName) => {
    page.cartShouldContain(productName);
});

When('I click Place Order and fill the form with:', (dataTable) => {
    const data = dataTable.rowsHash();
    page.placeOrder(data);
});

Then('I should see the purchase confirmation', () => {
    page.assertPurchaseConfirmation();
});

Given('I monitor network requests', () => {
    monitoredRequests = [];
    // intercept all requests and push to the array, then continue
    cy.intercept({ url: '**/*' }, (req) => {
        monitoredRequests.push({ method: req.method, url: req.url });
        req.continue();
    }).as('allRequests');
});

Then('no external network requests should be made', () => {
    // Allow a short wait for any in-flight requests to be captured
    cy.wait(500).then(() => {
        const external = monitoredRequests.filter(r => {
            try {
                const u = new URL(r.url);
                const host = u.hostname;
                // treat demoblaze hostname as internal; anything else is external
                return host !== 'www.demoblaze.com' && host !== 'demoblaze.com' && u.protocol.startsWith('http');
            } catch (e) {
                return false;
            }
        });
        expect(external.length, `external requests: ${JSON.stringify(external.slice(0,5))}`).to.equal(0);
    });
});