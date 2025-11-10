// DemoBlaze Page Object Model
export class DemoBlazePage {
  visit() {
    cy.visit('https://www.demoblaze.com/');
  }
  openLoginModal() {
    cy.get('#login2').click();
    cy.get('#logInModal').should('be.visible');
  }
  login(username, password) {
    this.openLoginModal();
    cy.get('#loginusername').clear().type(username);
    cy.get('#loginpassword').clear().type(password);
    cy.get('#logInModal .modal-footer .btn-primary').click();
  }
  getLoggedInUser() {
    return cy.get('#nameofuser', { timeout: 10000 });
  }
  selectProduct(productName) {
    cy.contains('.card-title, a, h4, .hrefch', productName).first().click();
  }
  verifyProductDetails(productName) {
    cy.get('#tbodyid', { timeout: 10000 }).should('contain', productName);
    cy.get('.price-container, #more-information, .product-price', { timeout: 10000 }).should('exist');
    cy.contains(/Add to cart/i).should('be.visible');
  }
  addToCart() {
    cy.window().then((win) => {
      cy.stub(win, 'alert').as('winAlert');
    });
    cy.contains(/Add to cart/i).click();
  }
  goToCart() {
    cy.get('#cartur').click();
  }
  cartShouldContain(productName) {
    cy.get('#tbodyid', { timeout: 10000 }).should('contain', productName);
  }
  placeOrder(formData) {
    cy.contains('Place Order').click();
    cy.get('#orderModal').should('be.visible');
    cy.get('#name').clear().type(formData.name);
    cy.get('#country').clear().type(formData.country);
    cy.get('#city').clear().type(formData.city);
    cy.get('#card').clear().type(formData.card);
    cy.get('#month').clear().type(formData.month);
    cy.get('#year').clear().type(formData.year);
    cy.window().then((win) => {
      if (!win.alert.isSinonProxy) {
        cy.stub(win, 'alert').as('winAlert2');
      }
    });
    cy.get('#orderModal .modal-footer .btn-primary').contains(/Purchase/i).click();
  }
  assertPurchaseConfirmation() {
    cy.get('.sweet-alert, .sa-confirm-button-container, #orderModal', { timeout: 10000 })
      .should('exist');
    cy.get('.sweet-alert').then($el => {
      if ($el.length) {
        cy.wrap($el).invoke('text').then((txt) => {
          const normalized = txt.replace(/\s+/g, ' ').trim();
          expect(normalized).to.include('Thank you for your purchase!');
        });
        cy.get('.confirm').click({ force: true });
        return;
      }
      cy.get('@winAlert2').should('have.been.called');
      cy.get('@winAlert2').then((stub) => {
        const text = stub.getCall(0).args[0] || '';
        expect(text).to.include('Thank you for your purchase!');
      });
    });
    cy.get('#cartur').click();
    cy.get('#tbodyid', { timeout: 10000 }).children().should('have.length', 0);
  }
}
