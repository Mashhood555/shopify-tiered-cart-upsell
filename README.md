
# Shopify Tiered Cart Upsell

A reusable cart-page bundle builder for Shopify Online Store 2.0 themes, designed with Shopify Liquid, vanilla JavaScript, the Shopify AJAX Cart API, and responsive CSS.

The component helps shoppers build a bundle by displaying their progress toward configurable reward milestones and allowing them to add eligible products directly from the cart page.

## Overview

Traditional Shopify cart pages provide limited opportunities to encourage additional purchases.

This project demonstrates a custom cart upsell experience that:

- Displays progress toward bundle milestones.
- Encourages shoppers to add eligible products.
- Updates progress based on Shopify's current cart.
- Adds products through AJAX without a separate product-page visit.
- Helps prevent duplicate variant additions.
- Provides a configurable, mobile-friendly interface.

The component uses a generic product collection instead of relying on third-party search APIs or proprietary integrations.

## Key Features

### 1. Tiered Bundle Progress

A configurable progress bar displays the number of eligible items currently in the cart.

Reward milestones can be defined in the Shopify theme editor.

Example configuration:

- Maximum bundle size: 10 items
- Reward milestones: 3, 5, 7, 9, 10

The interface dynamically updates completed steps and displays the number of items remaining until the next milestone.

### 2. Shopify AJAX Cart Integration

Uses Shopify's native cart endpoints:

- `GET /cart.js` to retrieve cart data.
- `POST /cart/add.js` to add a selected product variant.

Cart data is checked before adding an item, and the cart page refreshes after a successful addition to synchronize totals and the existing theme interface.

### 3. Duplicate Prevention and Bundle Limits

The JavaScript validates selections before sending an add-to-cart request.

It checks whether:

- The selected variant is valid.
- The variant already exists in the cart.
- The configured bundle limit has been reached.

These checks apply to additions through this component.

### 4. Configurable Shopify Section

Merchants can configure the component through the theme editor, including:

- Heading and description
- Eligible product collection
- Maximum bundle item count
- Reward milestone positions
- Reward label

### 5. Responsive User Interface

The component includes:

- Responsive desktop and mobile layouts
- Customizable CSS variables
- Visual reward indicators
- Accessible progress and status messages
- Loading and error feedback
- Reduced-motion support

## Technology Stack

| Technology | Purpose |
|---|---|
| Shopify Liquid | Dynamic section markup and merchant settings |
| JavaScript (ES6+) | Bundle tracking, validation, AJAX requests |
| Shopify AJAX Cart API | Reading and updating cart contents |
| CSS3 | Responsive layout, progress states, component styling |
| Shopify Online Store 2.0 | Theme section integration |

No external JavaScript frameworks are required.

## Project Structure

```text
shopify-tiered-cart-upsell/
├── assets/
│   ├── cart-tiered-upsell.css
│   └── cart-tiered-upsell.js
├── sections/
│   └── cart-tiered-upsell.liquid
└── README.md
```

## Installation

This project is structured as a reusable section for Shopify's Dawn theme and similar Online Store 2.0 themes.

### Step 1: Add the Files

In Shopify Admin, navigate to:

**Online Store → Themes → Edit code**

Add these files to your theme:

1. `sections/cart-tiered-upsell.liquid`
2. `assets/cart-tiered-upsell.js`
3. `assets/cart-tiered-upsell.css`

The Liquid section already references the JavaScript and stylesheet assets.

### Step 2: Configure a Product Collection

Create a Shopify collection containing the products eligible for the bundle.

For example, create a collection named "Bundle Products" and assign your desired products to it.

### Step 3: Add the Section to the Cart Page

Open the Shopify theme editor and navigate to the cart template.

Add the **Tiered cart upsell** section.

Select your eligible product collection and configure the bundle settings.

### Step 4: Configure Reward Milestones

Set the maximum number of bundle items and enter reward positions as comma-separated numbers.

For example:

```text
Maximum items: 10
Reward positions: 3,5,7,9,10
Reward label: REWARD
```

### Step 5: Configure Discounts Separately

**Important:** Reward milestones are visual indicators only.

This component does not automatically make products free or apply discounts.

To provide actual promotional pricing, configure an appropriate Shopify automatic discount, discount function, or compatible discount solution.

Test discount eligibility independently of the progress display.

## How It Works

1. The section renders the bundle interface and eligible product variants.
2. JavaScript fetches the current Shopify cart.
3. Eligible cart items are counted and displayed in the progress bar.
4. The next reward milestone is calculated.
5. A customer selects a product and clicks "Add to bundle."
6. JavaScript checks the latest cart for duplicates and bundle limits.
7. The selected variant is added through the Shopify AJAX Cart API.
8. The cart page reloads to display updated items, totals, and progress.

## Testing Checklist

Before using the component in a production theme, verify:

- The section loads correctly on the cart page.
- The selected collection contains available products.
- The progress count matches eligible cart items.
- Milestone indicators update correctly.
- AJAX additions succeed.
- Duplicate selections display validation feedback.
- The bundle limit is respected by the component.
- Cart totals refresh after an addition.
- The layout works on desktop and mobile.
- Any separately configured discounts apply correctly.

## Current Scope and Limitations

This repository is a standalone portfolio example.

- It uses a collection-based variant selector rather than an external product-search service.
- It prevents duplicate variants within its own add-to-cart workflow.
- It counts eligible variants represented by the section's product options.
- It does not enforce bundle restrictions across every possible storefront interaction.
- It does not implement discount calculations or free-product allocation.
- It reloads the cart after adding a product for compatibility with existing cart-page rendering.
- It has not yet been validated against every Dawn version or third-party cart integration.

For production use, further testing and any required discount or cart integration work should be completed.

## Development Focus

This project demonstrates practical Shopify theme development skills, including:

- Custom Online Store 2.0 sections
- Shopify Liquid and schema settings
- Shopify AJAX Cart API integration
- Vanilla JavaScript state management
- Dynamic progress indicators
- Client-side validation
- Responsive component styling
- Integration with existing cart workflows

## Project Status

**Portfolio demonstration — integration testing recommended before production use.**
