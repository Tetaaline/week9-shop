import { useProduct } from "../hooks/useProduct.js"
import RelatedProducts from "./RelatedProducts.jsx"

function ProductDetail({ id, onClose }) {
  const { data: product, loading, error } = useProduct(id)

  let content
  if (loading) {
    content = <p>Loading product...</p>
  } else if (error) {
    content = <p role="alert" className="text-red-700">{error}</p>
  } else {
    content = (
      <>
        <div className="flex flex-col gap-4 sm:flex-row">
          <img src={product.thumbnail} alt={product.title} className="h-40 w-40 rounded object-contain" />
          <div>
            <h2 className="text-2xl font-bold">{product.title}</h2>
            <p className="text-gray-500">
              {product.category} · ★ {product.rating}
            </p>
            <p className="my-2">{product.description}</p>
            <p className="text-xl font-bold">${product.price}</p>
          </div>
        </div>
        <h3 className="mt-4 font-semibold">More in {product.category}</h3>
        {/* Rendered only after the product has loaded, so its category is known */}
        <RelatedProducts category={product.category} />
      </>
    )
  }

  return (
    <section className="relative rounded-lg bg-white p-4 shadow-lg">
      <button type="button" onClick={onClose} aria-label="Close details" className="absolute top-2 right-3 text-xl">
        ✕
      </button>
      {content}
    </section>
  )
}

export default ProductDetail
