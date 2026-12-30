import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductPhoto from '../common/ProductPhoto.jsx'

function formatPrice(value) {
  if (value === null || value === undefined) return 'Price unavailable'

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Number(value))
}

export default function ShopProductCard({ product, returnTo }) {
  const stock = Number(product.total_stock || 0)
  const isOutOfStock = stock <= 0
  const isLowStock = stock > 0 && stock <= 5

  return (
    <article className="group min-w-0 break-words">
      <Link
        className="flex h-full flex-col rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700"
        to={`/product/${product.id}`}
        state={{ returnTo }}
        aria-label={`View ${product.name}`}
      >
        <div className="relative aspect-square overflow-hidden rounded-xl border border-line/80 bg-[#ecefe7] p-5 transition-colors duration-200 group-hover:border-ink/25 sm:p-6">
          <ProductPhoto
            product={product}
            className="h-full w-full !bg-transparent"
            imgClassName={`mix-blend-multiply motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:scale-[1.04] ${isOutOfStock ? 'opacity-55 grayscale-[30%]' : ''}`}
          />

          {isOutOfStock ? (
            <span className="absolute left-3 top-3 rounded-md bg-ink/85 px-2 py-1 text-[11px] font-semibold tracking-wide text-white">
              Out of stock
            </span>
          ) : isLowStock ? (
            <span className="absolute left-3 top-3 rounded-md border border-amber-200 bg-amber-50/95 px-2 py-1 text-[11px] font-semibold text-amber-900">
              Only {stock} left
            </span>
          ) : null}

          <span
            className="pointer-events-none absolute bottom-3 right-3 grid size-8 place-items-center rounded-lg border border-line bg-surface/95 text-ink opacity-0 shadow-xs transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
            aria-hidden="true"
          >
            <ArrowUpRight size={15} />
          </span>
        </div>

        <div className="flex flex-1 flex-col pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700">
              {product.category_name || 'Supplement'}
            </p>
            {stock > 5 && (
              <span className="shrink-0 text-[11px] font-medium text-muted">
                {stock} in stock
              </span>
            )}
          </div>

          <h2 className="mt-1 font-display text-[17px] font-bold leading-snug tracking-[-0.015em] text-ink transition-colors group-hover:text-brand-700">
            {product.name}
          </h2>

          <p className="mt-1.5 line-clamp-2 flex-1 text-[13px] leading-5 text-ink-soft">
            {product.description || 'Product details are being updated.'}
          </p>

          <div className="mt-3.5 flex items-baseline justify-between gap-3 border-t border-line/80 pt-2.5">
            <p className="text-[15px] font-extrabold tabular-nums text-ink">
              <span className="mr-1 text-xs font-medium text-muted">From</span>
              {formatPrice(product.lowest_price)}
            </p>
            <span className="text-xs font-semibold text-ink-soft transition-colors group-hover:text-brand-700">
              View
            </span>
          </div>
        </div>
      </Link>
    </article>
  )
}
