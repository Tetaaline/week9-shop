import { useEffect, useState } from "react"
import { fetchProducts, fetchProductsByCategory } from "../api/products.js"

export function useProducts({ category, limit = 12, skip = 0 }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = category
          ? await fetchProductsByCategory(category, { limit, skip }, controller.signal)
          : await fetchProducts({ limit, skip }, controller.signal)
        setData(result)
      } catch (err) {
        // An aborted request is not a real error: a newer request replaced it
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
  }, [category, limit, skip])

  return { data, loading, error }
}
