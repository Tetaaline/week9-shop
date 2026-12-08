function ProductCard({ product, onOpen }) {
  return (
    <li className="flex flex-col rounded-lg bg-white p-3 shadow">
      {product.thumbnail ? (
        <img src={product.thumbnail} alt={product.title} className="mb-2 h-32 w-full rounded object-contain" />
      ) : (
        <div className="mb-2 flex h-32 items-center justify-center rounded bg-gray-100 text-sm text-gray-500">No image</div>
      )}
      <h3 className="font-semibold">{product.title}</h3>
      <p className="text-sm text-gray-500">{product.category}</p>
      <p className="mb-2 font-bold">${product.price}</p>
      <button type="button" onClick={() => onOpen(product.id)} className="mt-auto rounded bg-blue-600 px-3 py-1 text-white">
        Details
      </button>
    </li>
  )
}

export default ProductCard
