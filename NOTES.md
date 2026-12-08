# Limits of fetching in useEffect

Fetching inside `useEffect` works, but this shop shows its weak spots:

1. **No cache.** Every time I change the category or page, the products are downloaded again, even if I saw that page a minute ago. The categories are downloaded again on every change too.
2. **Lots of repeated code.** Every fetch needs the same `data`, `loading` and `error` state, an `AbortController`, and a check for cancelled requests. `useProducts`, `useProduct` and the home page all repeat it.
3. **Easy to get wrong.** If I forget the cleanup (`controller.abort()`), an old slow answer can overwrite the new one. If I forget a dependency, the data doesn't update.
4. **Nothing is shared.** If two components need the same product, each one fetches it on its own.
5. **No automatic refresh or retry.** If the data changes on the server, or the request fails once, nothing tries again unless I write that code myself.
6. **Waterfalls.** The detail panel must load the product before it can ask for related products, so the second request waits for the first.
7. **The screen goes blank while loading.** Changing page replaces the products with "Loading products..." because the old data isn't kept on screen.
8. **Server changes are only pretend.** Added or deleted products only change my local state. After a refresh, the list is back to what DummyJSON sends (it only simulates saving).

A data library such as React Query solves most of these: it caches results, shares them between components, removes duplicate requests and can keep old data on screen while new data loads.
