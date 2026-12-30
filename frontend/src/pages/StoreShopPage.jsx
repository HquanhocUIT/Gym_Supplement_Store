import { useEffect, useState } from 'react'
import { ArrowRight, CircleAlert } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { EmptyState, Pagination, Skeleton } from '../components/common/index.js'
import { Eyebrow } from '../components/Brand.jsx'
import ShopProductCard from '../components/shop/ShopProductCard.jsx'
import ShopToolbar from '../components/shop/ShopToolbar.jsx'
import useApiQuery from '../hooks/useApiQuery.js'
import useCatalogSearchParams from '../hooks/useCatalogSearchParams.js'

const PAGE_SIZE = 12

function ProductTileSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="aspect-square w-full rounded-xl" />
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-1/3" />
    </div>
  )
}

function StoreShopPage() {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    sort,
    page,
    updateFilters,
    setPage,
    clearFilters,
    finishEditing,
    isHistoryNavigation,
  } = useCatalogSearchParams()
  const location = useLocation()
  const [searchQuery, setSearchQuery] = useState(() => search.trim())
  const priceRangeInvalid = minPrice !== '' && maxPrice !== '' && Number(minPrice) > Number(maxPrice)

  // Đợi người dùng ngừng gõ một chút rồi mới gọi API tìm kiếm.
  useEffect(() => {
    const timer = window.setTimeout(() => setSearchQuery(search.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  // Lấy danh mục để người dùng chọn bộ lọc.
  const categoriesQuery = useApiQuery({
    queryKey: ['store-categories'],
    url: '/store/categories',
    retry: false,
  })

  // Chỉ gửi khoảng giá khi ô có giá trị; backend kiểm tra định dạng và khoảng hợp lệ.
  const productParams = {
    // Back/Forward khôi phục kết quả ngay; chỉ chờ debounce khi đang nhập.
    q: (isHistoryNavigation ? search.trim() : searchQuery) || undefined,
    category: category || undefined,
    minPrice: minPrice === '' ? undefined : minPrice,
    maxPrice: maxPrice === '' ? undefined : maxPrice,
    sort,
    page,
    limit: PAGE_SIZE,
  }

  // Tải danh sách theo từ khóa, bộ lọc, thứ tự sắp xếp và trang hiện tại.
  const productsQuery = useApiQuery({
    queryKey: ['store-products'],
    url: '/store/products',
    params: productParams,
    enabled: !priceRangeInvalid,
    retry: false,
  })

  const products = productsQuery.data?.items || []
  const pagination = productsQuery.data?.pagination
  const categories = categoriesQuery.data || []

  let resultStatus = 'Loading products…'
  if (priceRangeInvalid) resultStatus = 'Invalid price range'
  else if (productsQuery.isError) resultStatus = 'Unable to load products'
  else if (pagination) resultStatus = `${pagination.total} ${pagination.total === 1 ? 'product' : 'products'}`

  return (
    <div>
      {/* Clean storefront masthead */}
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-7 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:py-9 lg:px-8">
          <div>
            <Eyebrow>Gym Bro Store</Eyebrow>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">
              Shop supplements
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft sm:text-[15px]">
              Supplements and training essentials for your daily routine.
            </p>
          </div>
          <div className="flex flex-col items-start gap-1 sm:items-end">
            <p className="text-sm font-bold tabular-nums text-ink" aria-live="polite">
              {resultStatus}
            </p>
            <p className="text-xs text-muted">
              Active members save 10% at checkout
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <ShopToolbar
          search={search}
          category={category}
          minPrice={minPrice}
          maxPrice={maxPrice}
          sort={sort}
          categories={categories}
          categoriesError={categoriesQuery.isError}
          onRetryCategories={() => categoriesQuery.refetch()}
          priceRangeInvalid={priceRangeInvalid}
          onUpdateFilters={updateFilters}
          onFinishEditing={finishEditing}
          onClearFilters={clearFilters}
        />

        {priceRangeInvalid && (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            Minimum price cannot exceed maximum price.
          </p>
        )}

        {/* Product grid */}
        <section className="mt-7" aria-label="Product list" aria-busy={productsQuery.isFetching}>
          {priceRangeInvalid ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700" role="status">
              Adjust the price range to view products.
            </div>
          ) : productsQuery.isPending ? (
            <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" role="status" aria-label="Loading products">
              {Array.from({ length: 8 }, (_, index) => <ProductTileSkeleton key={index} />)}
            </div>
          ) : productsQuery.isError ? (
            <div className="rounded-xl border border-line bg-surface p-6 text-center">
              <EmptyState icon={CircleAlert} title="Unable to load products" description={productsQuery.error.message} />
              <button
                className="mt-2 inline-flex min-h-11 cursor-pointer items-center rounded-lg bg-ink px-5 text-sm font-bold text-white hover:bg-brand-700"
                type="button"
                onClick={() => productsQuery.refetch()}
              >
                Try again
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-xl border border-line bg-surface p-6">
              <EmptyState
                title="Product not found"
                description="Try another search or clear filters to see more products."
                action={(
                  <button
                    className="min-h-11 cursor-pointer rounded-lg bg-ink px-5 text-sm font-bold text-white hover:bg-brand-700"
                    type="button"
                    onClick={clearFilters}
                  >
                    Clear filters
                  </button>
                )}
              />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ShopProductCard
                    key={product.id}
                    product={product}
                    returnTo={location.pathname + location.search}
                  />
                ))}
              </div>

              {pagination && pagination.total > PAGE_SIZE && (
                <div className="mt-10 border-t border-line pt-6">
                  <Pagination
                    page={pagination.page}
                    pageSize={pagination.limit}
                    total={pagination.total}
                    onPageChange={setPage}
                    disabled={productsQuery.isFetching}
                  />
                </div>
              )}
            </>
          )}
        </section>

        {/* Member perk footer strip */}
        <aside className="mt-12 flex flex-col gap-3 rounded-xl border border-line bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-ink">Gym Bro membership benefit</p>
            <p className="mt-0.5 text-xs text-ink-soft">Sign in with an active membership to receive 10% off your supplement orders.</p>
          </div>
          <Link
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-paper px-4 text-xs font-bold text-ink transition hover:border-ink/40"
            to="/member"
          >
            Open member area <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </div>
  )
}

export default StoreShopPage
