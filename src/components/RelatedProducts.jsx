import { useProducts } from "../hooks/useProducts.js"

function RelatedProducts({ category }) {
  const { data, loading, error } = useProducts({ category, limit: 4, skip: 0 })

  if (loading) {
    return <p className="text-sm">Loading...</p>
  }
  if (error) {
    return <p className="text-sm text-red-700">{error}</p>
  }
  return (
    <ul className="list-inside list-disc text-sm">
      {data.products.map((item) => (
        <li key={item.id}>{item.title}</li>
      ))}
    </ul>
  )
}

export default RelatedProducts
