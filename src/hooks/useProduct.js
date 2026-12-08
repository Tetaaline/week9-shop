import { useEffect, useState } from "react"
import { fetchProduct } from "../api/products.js"

export function useProduct(id) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchProduct(id, controller.signal)
        setData(result)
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
  }, [id])

  return { data, loading, error }
}
