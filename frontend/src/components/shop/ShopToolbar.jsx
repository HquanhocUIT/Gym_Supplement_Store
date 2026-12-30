import { useState } from 'react'
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'

const PRICE_PRESETS = [
  { id: 'under-500', label: 'Under ₫500k', min: '', max: '500000' },
  { id: '500-1000', label: '₫500k – ₫1M', min: '500000', max: '1000000' },
  { id: 'over-1000', label: 'Over ₫1M', min: '1000000', max: '' },
]

function formatCompactPrice(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return value
  if (num >= 1000000) {
    const millions = num / 1000000
    return `₫${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`
  }
  if (num >= 1000) {
    return `₫${Math.round(num / 1000)}k`
  }
  return `₫${num}`
}

export default function ShopToolbar({
  search,
  category,
  minPrice,
  maxPrice,
  sort,
  categories,
  categoriesError,
  onRetryCategories,
  priceRangeInvalid,
  onUpdateFilters,
  onFinishEditing,
  onClearFilters,
}) {
  const [priceOpen, setPriceOpen] = useState(() => Boolean(minPrice || maxPrice))

  const hasPriceFilter = minPrice !== '' || maxPrice !== ''
  const selectedCategoryName = categories.find((item) => String(item.id) === String(category))?.name
  const hasActiveFilters = Boolean(search.trim() || category || hasPriceFilter)

  let priceSummary = 'Price'
  if (minPrice !== '' && maxPrice !== '') priceSummary = `${formatCompactPrice(minPrice)} – ${formatCompactPrice(maxPrice)}`
  else if (minPrice !== '') priceSummary = `From ${formatCompactPrice(minPrice)}`
  else if (maxPrice !== '') priceSummary = `Up to ${formatCompactPrice(maxPrice)}`

  return (
    <section className="space-y-4" aria-label="Search and filter products">
      {/* Category tabs */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
        <button
          type="button"
          onClick={() => onUpdateFilters({ category: '' })}
          aria-pressed={!category}
          className={`min-h-10 cursor-pointer rounded-lg border px-3.5 text-[13px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${
            !category
              ? 'border-ink bg-ink text-white'
              : 'border-line bg-surface text-ink-soft hover:border-ink/35 hover:text-ink'
          }`}
        >
          All products
        </button>

        {categories.map((item) => {
          const isSelected = String(category) === String(item.id)
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onUpdateFilters({ category: isSelected ? '' : String(item.id) })}
              aria-pressed={isSelected}
              className={`min-h-10 cursor-pointer rounded-lg border px-3.5 text-[13px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${
                isSelected
                  ? 'border-ink bg-ink text-white'
                  : 'border-line bg-surface text-ink-soft hover:border-ink/35 hover:text-ink'
              }`}
            >
              {item.name}
            </button>
          )
        })}
      </div>

      {categoriesError && (
        <div className="flex flex-wrap items-center gap-3 text-sm text-red-700" role="alert">
          <p>Unable to load categories.</p>
          <button
            className="min-h-10 rounded-lg px-2 font-bold underline underline-offset-4"
            type="button"
            onClick={onRetryCategories}
          >
            Retry categories
          </button>
        </div>
      )}

      {/* Search, price trigger & sort row */}
      <div className="flex flex-col gap-3 border-y border-line py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" size={16} aria-hidden="true" />
          <input
            className="min-h-11 w-full rounded-lg border border-line bg-surface pl-10 pr-10 text-sm text-ink outline-none transition placeholder:text-muted focus:border-ink focus:ring-2 focus:ring-brand-100 [&::-webkit-search-cancel-button]:appearance-none"
            type="search"
            value={search}
            onChange={(event) => onUpdateFilters({ q: event.target.value }, { typing: true })}
            onBlur={onFinishEditing}
            onKeyDown={(event) => { if (event.key === 'Enter') onFinishEditing() }}
            placeholder="Search supplements by name…"
            aria-label="Search by product name"
          />
          {search && (
            <button
              className="absolute right-0.5 top-1/2 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted hover:bg-paper hover:text-ink"
              type="button"
              onClick={() => onUpdateFilters({ q: '' })}
              aria-label="Clear search"
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </label>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            aria-expanded={priceOpen}
            onClick={() => setPriceOpen((open) => !open)}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${
              hasPriceFilter || priceOpen
                ? 'border-ink bg-surface text-ink'
                : 'border-line bg-surface text-ink-soft hover:border-ink/35 hover:text-ink'
            }`}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span>{priceSummary}</span>
            {hasPriceFilter && <span className="size-1.5 rounded-full bg-brand-600" aria-hidden="true" />}
            <ChevronDown size={15} className={`transition-transform ${priceOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>

          <label className="relative flex items-center">
            <span className="sr-only">Sort products</span>
            <select
              className="min-h-11 cursor-pointer rounded-lg border border-line bg-surface px-3.5 text-sm font-semibold text-ink outline-none transition hover:border-ink/35 focus:border-ink focus:ring-2 focus:ring-brand-100"
              value={sort}
              onChange={(event) => onUpdateFilters({ sort: event.target.value })}
              aria-label="Sort by"
            >
              <option value="newest">Sort: Newest</option>
              <option value="name_asc">Name: A–Z</option>
              <option value="name_desc">Name: Z–A</option>
              <option value="price_asc">Price: Low to high</option>
              <option value="price_desc">Price: High to low</option>
            </select>
          </label>
        </div>
      </div>

      {/* Collapsible price range panel */}
      {(priceOpen || priceRangeInvalid) && (
        <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-muted">Quick range:</span>
            {PRICE_PRESETS.map((preset) => {
              const active = minPrice === preset.min && maxPrice === preset.max
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onUpdateFilters(active ? { minPrice: '', maxPrice: '' } : { minPrice: preset.min, maxPrice: preset.max })}
                  className={`min-h-9 cursor-pointer rounded-md border px-2.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${
                    active
                      ? 'border-ink bg-ink text-white'
                      : 'border-line bg-paper text-ink-soft hover:border-ink/35 hover:text-ink'
                  }`}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
              <span>Min</span>
              <input
                className="min-h-10 w-32 rounded-lg border border-line bg-paper px-2.5 text-sm font-medium text-ink outline-none transition placeholder:text-muted focus:border-ink focus:bg-surface focus:ring-2 focus:ring-brand-100"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={minPrice}
                onChange={(event) => onUpdateFilters({ minPrice: event.target.value }, { typing: true })}
                onBlur={onFinishEditing}
                placeholder="₫0"
                aria-label="Minimum price (VND)"
              />
            </label>
            <span className="text-muted" aria-hidden="true">–</span>
            <label className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
              <span>Max</span>
              <input
                className="min-h-10 w-32 rounded-lg border border-line bg-paper px-2.5 text-sm font-medium text-ink outline-none transition placeholder:text-muted focus:border-ink focus:bg-surface focus:ring-2 focus:ring-brand-100"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={maxPrice}
                onChange={(event) => onUpdateFilters({ maxPrice: event.target.value }, { typing: true })}
                onBlur={onFinishEditing}
                placeholder="Any"
                aria-label="Maximum price (VND)"
              />
            </label>
          </div>
        </div>
      )}

      {/* Active filter chips + Clear filters */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-muted">Active:</span>
          {search.trim() && (
            <button
              type="button"
              aria-label={`Remove search filter: ${search.trim()}`}
              onClick={() => onUpdateFilters({ q: '' })}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 font-semibold text-ink hover:border-ink/40"
            >
              “{search.trim()}”
              <X size={13} aria-hidden="true" />
            </button>
          )}
          {selectedCategoryName && (
            <button
              type="button"
              aria-label={`Remove category filter: ${selectedCategoryName}`}
              onClick={() => onUpdateFilters({ category: '' })}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 font-semibold text-ink hover:border-ink/40"
            >
              {selectedCategoryName}
              <X size={13} aria-hidden="true" />
            </button>
          )}
          {hasPriceFilter && (
            <button
              type="button"
              aria-label={`Remove price filter: ${priceSummary}`}
              onClick={() => onUpdateFilters({ minPrice: '', maxPrice: '' })}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 font-semibold text-ink hover:border-ink/40"
            >
              {priceSummary}
              <X size={13} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClearFilters}
            className="ml-auto inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-md px-2 font-semibold text-ink-soft underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  )
}
