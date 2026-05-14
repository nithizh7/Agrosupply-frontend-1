import StatusBadge from './StatusBadge'

export default function ProductCard({ product, onEdit, onToggleStatus, onAddToCart, cartQty }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-900">{product.name}</h3>
        <StatusBadge status={product.status} />
      </div>

      <div className="flex gap-2 flex-wrap text-xs">
        <span className="bg-blue-50 text-blue-700 rounded-full px-2.5 py-0.5 font-medium">{product.category}</span>
        <span className="bg-gray-100 text-gray-600 rounded-full px-2.5 py-0.5">per {product.unit}</span>
      </div>

      <p className="text-xl font-bold text-gray-900">
        ₹{Number(product.price).toLocaleString()}
      </p>

      <div className="flex gap-2 flex-wrap mt-auto pt-1">
        {onEdit && (
          <button onClick={() => onEdit(product)}
            className="border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg px-3 py-1.5 text-xs font-medium">
            Edit
          </button>
        )}
        {onToggleStatus && (
          <button onClick={() => onToggleStatus(product)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              product.status === 'ACTIVE'
                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                : 'bg-green-50 text-green-700 hover:bg-green-100'
            }`}>
            {product.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
          </button>
        )}
        {onAddToCart && product.status === 'ACTIVE' && (
          <button onClick={() => onAddToCart(product)}
            className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-3 py-1.5 text-xs font-medium">
            {cartQty > 0 ? `In Cart (${cartQty})` : '+ Add to Request'}
          </button>
        )}
      </div>
    </div>
  )
}
