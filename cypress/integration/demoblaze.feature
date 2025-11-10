Feature: DemoBlaze Product Store Website
  As a user
  I want to visit the DemoBlaze product store
  So that I can browse the available products

  Scenario: Visit DemoBlaze website happy Flow
    Given I navigate to DemoBlaze website
    Then I should see the DemoBlaze homepage
    And I should see the Product Store title
    And I should verify the website
    When I login with credentials "test" and "test"
    Then I should see that I am logged in as "test"
    When I select the product "Samsung galaxy s6"
    Then I should see the product details for "Samsung galaxy s6"
    Then I click Add to cart
    Then I should see a success message
    When I go to the cart
    Then the cart should contain "Samsung galaxy s6"
    When I click Place Order and fill the form with:
      | name    | Ajkar     |
      | country | Singapore   |
      | city    | Singapore  |
      | card    | 123456789 |
      | month   | 11           |
      | year    | 2025         |
    Then I should see the purchase confirmation

  Scenario: Network interception - no external calls on add to cart
    Given I navigate to DemoBlaze website
    And I monitor network requests
    When I select the product "Samsung galaxy s6"
    And I click Add to cart
    Then no external network requests should be made