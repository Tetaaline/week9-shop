import { useEffect, useState } from "react"
import { fetchCategories, fetchProducts, fetchProductsByCategory } from "../api/products.js"
import ProductCard from "../components/ProductCard.jsx"
import ProductDetail from "../components/ProductDetail.jsx"

const PAGE_SIZE = 12

function Home() {
  const [category, setCategory] = useState("")
  const page = 1
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedId, setSelectedId] = useState(null)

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

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <h1 className="text-3xl font-bold">Mini-shop data layer</h1>

      <label className="flex max-w-xs flex-col gap-1 text-sm">
        Category
        <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded border p-2">
          <option value="">All products</option>
          {categories.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
      </label>

      {selectedId !== null && <ProductDetail id={selectedId} onClose={() => setSelectedId(null)} />}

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
              <ProductCard key={product.id} product={product} onOpen={setSelectedId} />
            ))}
          </ul>
        </>
      )}
    </main>
  )
}

export default Home
