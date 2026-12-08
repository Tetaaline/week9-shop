import { useEffect, useState } from "react"
import { createProduct, deleteProduct, fetchCategories, fetchProducts, fetchProductsByCategory } from "../api/products.js"
import ProductCard from "../components/ProductCard.jsx"
import ProductDetail from "../components/ProductDetail.jsx"
import AddProductForm from "../components/AddProductForm.jsx"

const PAGE_SIZE = 12

// Read ?category= and ?page= from the address bar
function readUrl() {
  const params = new URLSearchParams(window.location.search)
  return {
    category: params.get("category") || "",
    page: Number(params.get("page")) || 1,
  }
}

function Home() {
  const [filters, setFilters] = useState(readUrl)
  const { category, page } = filters
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [deleteError, setDeleteError] = useState(null)

  // The Back and Forward buttons change the URL, so read it again
  useEffect(() => {
    function handlePopState() {
      setFilters(readUrl())
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const options = { limit: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }

    async function load() {
      setLoading(true)
      setError(null)
      try {
        // Both requests start at the same time, so the page waits for the slower one, not both added together
        const [categoryList, productData] = await Promise.all([
          fetchCategories(controller.signal),
          category
            ? fetchProductsByCategory(category, options, controller.signal)
            : fetchProducts(options, controller.signal),
        ])
        setCategories(categoryList)
        setProducts(productData.products)
        setTotal(productData.total)
      } catch (err) {
        if (err.name !== "CanceledError") {
          setError(err.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    load()
    return () => controller.abort()
  }, [category, page])

  function updateFilters(next) {
    const params = new URLSearchParams()
    if (next.category) {
      params.set("category", next.category)
    }
    if (next.page > 1) {
      params.set("page", next.page)
    }
    const query = params.toString()
    window.history.pushState(null, "", query ? "?" + query : window.location.pathname)
    setFilters(next)
  }

  async function handleAdd(newProduct) {
    const created = await createProduct(newProduct)
    // DummyJSON gives every new product id 195, so we make our own id to keep the keys unique
    const product = { ...created, id: Date.now(), category: "new" }
    setProducts((current) => [product, ...current])
  }

  // Optimistic delete: remove the card straight away, then put it back if the server says no
  async function handleDelete(id) {
    const previous = products
    setProducts((current) => current.filter((product) => product.id !== id))
    setDeleteError(null)
    try {
      await deleteProduct(id)
    } catch (err) {
      setProducts(previous)
      setDeleteError("Could not delete: " + err.message + ". The product was put back.")
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <h1 className="text-3xl font-bold">Mini-shop data layer</h1>

      <label className="flex max-w-xs flex-col gap-1 text-sm">
        Category
        <select value={category} onChange={(event) => updateFilters({ category: event.target.value, page: 1 })} className="rounded border p-2">
          <option value="">All products</option>
          {categories.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
      </label>

      <AddProductForm onAdd={handleAdd} />

      {selectedId !== null && <ProductDetail id={selectedId} onClose={() => setSelectedId(null)} />}

      {deleteError && (
        <p role="alert" className="rounded border border-yellow-300 bg-yellow-50 p-3 text-yellow-800">
          {deleteError}
        </p>
      )}

      {loading && <p>Loading products...</p>}
      {error && (
        <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}
      {!loading && !error && (
        <>
          <p className="text-sm text-gray-600">{total} products</p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} onOpen={setSelectedId} onDelete={handleDelete} />
            ))}
          </ul>
          <nav aria-label="Pagination" className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => updateFilters({ category, page: page - 1 })}
              disabled={page <= 1}
              className="rounded border bg-white px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => updateFilters({ category, page: page + 1 })}
              disabled={page >= totalPages}
              className="rounded border bg-white px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </nav>
        </>
      )}
    </main>
  )
}

export default Home
