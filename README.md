# Tiệm Nhà Nông - Admin Panel

A Vue 3 admin panel for managing an e-commerce store, built with Vite and Ant Design Vue.

## Features

- **Authentication** – login with route guard; unauthenticated users are redirected to `/login`
- **Category Management** – create and organize product categories
- **Product Management** – list products, create and edit products with a rich-text editor (Tiptap)
- **Order Management** – order list and detailed order view
- **Promotions** – manage coupons and discounts
- **Customer Management** – view and manage customers
- **Inventory Management** – track stock and inventory levels

## Screenshots

|                                        |                                                |
| :------------------------------------: | :--------------------------------------------: |
|  ![Login](docs/screenshots/login.png)  |   ![Products](docs/screenshots/products.png)   |
| ![Orders](docs/screenshots/orders.png) | ![Categories](docs/screenshots/categories.png) |

## Getting Started

Prerequisites: [Node.js](https://nodejs.org) and [pnpm](https://pnpm.io).

```bash
# Install dependencies
pnpm install

# Start the dev server
pnpm dev

# Build for production
pnpm build

# Preview the production build
pnpm preview
```

`VITE_API_URL` (and optionally `VITE_ASSET_URL`) must be injected into the environment — e.g. at runtime or via [secretspec](secretspec.toml) (defined in the `default` profile).

## Project Structure

```
src/
├── api/          # API client and request wrappers
├── assets/       # Static assets
├── components/   # Shared components
├── router/       # Vue Router configuration & guards
├── stores/       # Pinia stores
├── utils/        # Utility helpers
└── views/        # Page views (auth, category, product, order, promotion, user, inventory)
```

## Tech Stack

| Tool           | Purpose                 |
| :------------- | :---------------------- |
| Vue 3          | UI framework            |
| Vite           | Build tool & dev server |
| Ant Design Vue | Component library       |
| Pinia          | State management        |
| Vue Router     | Routing                 |
| Axios          | HTTP client             |
| Tiptap         | Rich-text editor        |
