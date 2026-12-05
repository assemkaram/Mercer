# Mercer
 
A modern, responsive online store for electronics. Browse live products, save favourites, build a cart, check out, and get a printable receipt. Built with plain HTML, CSS and JavaScript, with no build step.
 
![Home page](docs/screenshots/01-home.png)
 
---
 
## Table of Contents
 
1. [Project Description](#project-description)
2. [Project Benefits](#project-benefits)
3. [UI/UX Design](#uiux-design)
4. [Screenshots](#screenshots)
5. [Getting Started](#getting-started)
6. [Project Structure](#project-structure)
7. [Limitations](#limitations)
8. [Team](#team)
 
---
 
## Project Description
 
Mercer is a front-end e-commerce application. It covers the full shopping journey: discovering products, signing in, managing a cart and wishlist, checking out, and confirming the order.
 
- **Live product data:** the catalogue is fetched from the [DummyJSON](https://dummyjson.com) API, limited to electronics: smartphones, laptops, tablets and mobile accessories.
- **Complete shopping flow:** storefront → sign in → cart → billing and payment → confirmation receipt.
- **Persistent state:** accounts, cart, wishlist and orders are saved in the browser's `localStorage`, so they survive a page reload.
- **Clean, responsive design:** a single codebase that works on phones, tablets and desktops.
 
**Tech stack:** HTML5, CSS3 (Tailwind CSS via CDN plus a custom stylesheet), vanilla JavaScript (no framework), `localStorage`, Google Fonts, Material Symbols.
 
---
 
## Project Benefits
 
**For shoppers**
 
- **Find things fast:** search, category chips, sorting (price, rating, name) and "show more" paging on a live catalogue.
- **Save for later:** a wishlist with one-tap hearts that persists between visits.
- **No surprises at checkout:** prices, discounts, shipping and 8% tax are shown in the cart and in the order summary.
- **Know when shipping is free:** the cart shows a progress bar towards the $150 free-shipping threshold.
- **Clear receipts:** each order produces a receipt that can be saved as PDF or printed.
- **Works everywhere:** the layout adapts from a phone screen to a widescreen monitor.
 
**For the business or the team**
 
- **Zero build step:** open `index.html` in a browser, or host the folder on any static host.
- **Modular code:** shared logic lives in one store module (`js/store.js`) and each page has its own small script.
- **Tested logic:** the store has a Node test suite that covers accounts, cart maths, totals, wishlist, API caching and storage failures.
- **Easy to extend:** swap the data source, add a payment provider or a backend without rewriting the pages.
 
---
 
## UI/UX Design
 
**Visual language**
 
- A calm, neutral palette built around a deep navy brand colour (`#00355F`), with warm and green accents for tags, sale badges and success states.
- Type pairing: *Jost* for headings and *Radio Canada Big* for body text.
- Soft shadows, rounded corners and generous spacing to keep the interface light and easy to scan.
 
**Navigation and flow**
 
- A frosted sticky header with the logo, search, account and cart. On mobile, a bottom bar gives quick access to Home, Categories, Cart and Account.
- Guests can browse freely. Adding to the cart or wishlist asks them to sign in, so the prompt appears only when it is needed.
- Checkout uses a three-step progress indicator (Cart → Checkout → Confirmation) so customers always know where they are.
 
**Interaction details**
 
- **Hover states:** product cards lift and their images zoom in; category tiles lift and their icons tilt; buttons press in on click.
- **Feedback:** "Add to Cart" briefly changes to "Added", toasts confirm actions, and invalid form fields are highlighted with a clear message.
- **Loading states:** shimmer placeholders appear while product images and live data load.
- **Accessibility:** visible focus rings, labelled controls, `aria` attributes on dynamic content, and respect for the *reduce motion* setting.
 
**Forms**
 
- Sign-in and registration are split-screen on desktop, with a brand panel and benefit highlights. On mobile they collapse to a single column.
- Registration is grouped into *Personal details*, *Security* and *Agreement* sections.
- Checkout validates customer, billing and card fields (card number length, expiry date and security code) before placing an order.
 
---
 
## Screenshots
 
### 1. Home: catalogue and hero
 
The landing page shows the hero banner, store benefits (free shipping, returns, secure checkout), category chips, and the live electronics catalogue with sort and search.
 
![Home page](docs/screenshots/01-home.png)
 
### 2. Sign in
 
Split-screen sign-in with a brand panel. Guests can browse freely, but adding to the cart or wishlist asks them to sign in first.
 
![Sign in](docs/screenshots/02-login.png)
 
### 3. Create account
 
Registration grouped into *Personal details*, *Security* and *Agreement*, with inline validation for name, email, phone, password and terms.
 
![Create account](docs/screenshots/03-register.png)
 
### 4. Shopping cart
 
Line items with quantity steppers and remove buttons, an order summary with discounts and shipping, a progress bar towards free shipping, and the three-step checkout indicator.
 
![Shopping cart](docs/screenshots/04-cart.png)
 
### 5. Billing and checkout
 
Customer and billing details are validated before the order is placed. Payment can be by card or cash on delivery. The order summary shows subtotal, discounts, shipping and 8% tax.
 
![Billing and checkout](docs/screenshots/05-checkout.png)
 
### 6. Order confirmation and receipt
 
A success message, followed by an itemised receipt with the order number, billing details, payment status and totals. The receipt can be saved as PDF or printed.
 
![Order confirmation](docs/screenshots/06-confirmation.png)
 
---
 
## Getting Started
 
1. Download or clone the repository.
2. Open `index.html` in a modern browser (Chrome, Edge, Firefox or Safari).
3. Internet access is needed for the live product data, Tailwind CSS and fonts.
 
No installation or build step is required.
 
---
 
## Project Structure
 
```
index.html              Redirects to home.html
home.html               Storefront: hero, categories, highlights, catalogue
login.html              Sign in
register.html           Create account
cart.html               Shopping cart
checkout.html           Billing, payment and place order
confirmation.html       Order receipt
css/styles.css          Custom styles, animations and responsive rules
js/tailwind-config.js   Design tokens (colours, type, spacing)
js/store.js             Accounts, session, cart, wishlist, orders, API cache
js/dummy-api.js         DummyJSON client (electronics categories and products)
js/home.js              Catalogue behaviour
js/login.js             Sign-in logic
js/register.js          Registration logic
js/cart.js              Cart behaviour
js/checkout.js          Checkout validation and order placement
js/confirmation.js      Receipt rendering
images/hero.png         Hero image
docs/screenshots/       Screenshots used in this README
README.md               This file
```
 
---
 
## Limitations
 
- **Demo only:** accounts, carts and orders live in the browser's `localStorage`. They are not synced between devices and no backend is involved.
- **Simulated payment:** card details are checked for format only. They are never sent or stored, and no payment provider is connected.
- **Demo password hashing:** passwords are hashed with a non-cryptographic function. Do not use this approach for real customer data.
- **External services:** the product catalogue depends on DummyJSON, and styling depends on the Tailwind CDN and Google Fonts.
 
---
 
## Team
 
| Name |
|---|
| Assem Karam |
| Kamel |
| Amr Ayman |
| Faris Ragai |
| Seif Waleed |
 
Built as a front-end project by the Mercer team.
 
