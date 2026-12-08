# Mini-shop data layer

**Class session:** Week 9 – Day 1: Data Fetching in React

**Author:** Teta Aline

## What it does

A small shop that gets its products from the [DummyJSON](https://dummyjson.com) products API (React + Vite + Tailwind CSS v4 + axios):

- `src/api/client.js`: one axios instance with two interceptors, one logging each request while developing and one turning errors into one clear message.
- `src/api/products.js`: `fetchProducts`, `fetchProduct`, `fetchCategories`, `fetchProductsByCategory`, `searchProducts`, `createProduct` (POST `/products/add`) and `deleteProduct`.
- `useProducts({ category, limit, skip })` and `useProduct(id)`: `useEffect` + `AbortController`, returning `{ data, loading, error }`.
- The home page loads the categories and the products **in parallel** with `Promise.all`.
- The category and page are kept in the URL (`?category=smartphones&page=2`), so refresh and the Back button work.
- "Details" opens a panel (`useProduct`) with more products from the same category (`useProducts`).
- "Add product" puts the new product at the top. "Delete" removes the card straight away and puts it back if the server refuses (optimistic delete with rollback).

**Note:** DummyJSON only *simulates* saving. Added and deleted products are not really stored, so after a refresh the list is back to normal. Deleting a product you just added always fails (the server never saved it), which shows the rollback.

See [NOTES.md](NOTES.md) for the limits of fetching in `useEffect`.

## How to run it

```bash
npm install
npm run dev
```

Open the console to see the `[api]` request logs.
