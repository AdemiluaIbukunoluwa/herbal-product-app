# dewbloom

dewbloom is a responsive herbal skincare shop and product-builder web app. Customers can browse products, create an account, build a custom product, manage a cart, and complete checkout. Admin users can view orders and update product stock.

## Getting started

### Requirements

- Node.js and npm
- The dewbloom backend running and reachable from the browser
- Stripe test-mode configuration for checkout

### Install and run

1. Install the project dependencies:

   ```sh
   npm install
   ```

2. Create a `.env` file in the project root and set the frontend configuration:

   ```env
   VITE_BACKEND_API_URL=http://localhost:5000/api
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_replace_with_your_publishable_key
   ```

   Replace the example backend URL and Stripe publishable key with your local values. The backend URL should point to the API base path. Keep private keys and secrets on the backend; do not put them in frontend environment variables or commit them.

3. Start the development server:

   ```sh
   npm run dev
   ```

   Open the local URL printed by Vite in your browser.

### Other commands

```sh
npm test       # Run the automated tests
npm run build  # Create a production build in dist/
npm run lint   # Run ESLint across the project
npm run preview # Preview the production build locally
```

The tests use mocked API responses, so the backend does not need to be running to run `npm test`.

## Customer guide

### Browse products

1. Open **Home** or choose **Shop** in the navigation.
2. Select a product to see its description, price, ingredients, and available ingredient information.
3. Choose a quantity and select **Add to Cart**.

Ingredient information is available from the information icon when details are provided by the product or ingredient catalog.

### Create an account and sign in

1. Choose **Sign In**, then **Create an account**.
2. Enter your name, email, phone number, delivery address, and password. The sign-up form currently expects a 10-digit phone number.
3. After the account is created, sign in with your email and password.

The sign-up request sends `delivery_address` to the backend; the backend must save this field for it to appear later in admin order details.

Most shopping actions—including the product builder, cart, profile, and checkout—require sign-in.

### Build a custom product

1. Sign in and choose **Build Your Own Product**.
2. Select a product type and size.
3. Select ingredients from the available builder steps. Use an ingredient's information icon to view its details.
4. Review the displayed price and choose **Add to Cart**.

The builder's ingredient options, rules, and price calculation are supplied by the backend.

### Cart and checkout

1. Open the cart from the navigation.
2. Update quantities or remove items as needed.
3. Review the total and select **Checkout**. Checkout is disabled when the cart is empty.
4. Complete the Stripe checkout flow. The return page displays the payment status when available.

### Profile and orders

Open **Profile** to view previous orders, sign out, or delete the account. Customers can also open their orders at `/orders`.

## Admin guide

Admin access must be provisioned by the backend; public sign-up creates a regular customer account.

1. Sign in with an admin account.
2. Open `/admin/portal/orders` to view orders and update their status. The list shows processing orders by default; use the status filter to view other statuses or all orders.
3. Open `/admin/portal/stock` to view existing products and edit their stock values.
4. Save a stock change to send it to the backend.

The stock page is for viewing and updating existing products; it does not create products.

## Backend and configuration

The frontend calls a separately hosted backend using `VITE_BACKEND_API_URL`. The backend handles authentication, products, ingredients, cart data, orders, stock, and Stripe checkout sessions. It must allow requests from the frontend origin (CORS).

Checkout also requires a Stripe publishable key in `VITE_STRIPE_PUBLISHABLE_KEY` and corresponding Stripe configuration on the backend. Use test-mode credentials while developing.

If API requests fail, verify the backend is running, the base URL includes the correct API path, and the backend allows the frontend origin. If checkout does not load, verify both frontend and backend Stripe test-mode configuration.

## Project notes

- Frontend: React, Vite, React Router, and Material UI components.
- API requests use Axios and attach the locally stored bearer token when present.
- Automated tests are in `src/test/` and use Vitest, Testing Library, and mocked API calls.
