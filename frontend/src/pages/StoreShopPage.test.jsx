import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { apiClient } from '../lib/apiClient.js'
import StoreShopPage from './StoreShopPage.jsx'

const originalAdapter = apiClient.defaults.adapter
let client

afterEach(() => {
  cleanup()
  client?.clear()
  apiClient.defaults.adapter = originalAdapter
})

function LocationDisplay() {
  const location = useLocation()
  return <output data-testid="shop-url">{location.pathname}{location.search}</output>
}

function setupShop(initialPath = '/shop') {
  const categories = [
    { id: 1, name: 'Whey Protein' },
    { id: 2, name: 'Creatine' },
  ]
  const products = [
    { id: 10, name: 'Gold Whey', category_id: 1, category_name: 'Whey Protein', description: 'Fast absorbing protein', lowest_price: '780000', total_stock: 10 },
    { id: 11, name: 'Pure Creatine', category_id: 2, category_name: 'Creatine', description: 'Micronized monohydrate', lowest_price: '420000', total_stock: 3 },
    { id: 12, name: 'Pre-Workout Ignite', category_id: 2, category_name: 'Creatine', description: 'High stim energy', lowest_price: '650000', total_stock: 0 },
  ]

  apiClient.defaults.adapter = vi.fn(async (config) => {
    if (config.url === '/store/categories') {
      return { config, status: 200, headers: {}, data: { success: true, data: categories } }
    }
    const { category, minPrice, maxPrice } = config.params || {}
    const filtered = products.filter((item) => {
      if (category && String(item.category_id) !== String(category)) return false
      if (minPrice !== undefined && Number(item.lowest_price) < Number(minPrice)) return false
      if (maxPrice !== undefined && Number(item.lowest_price) > Number(maxPrice)) return false
      return true
    })
    return {
      config,
      status: 200,
      headers: {},
      data: { success: true, data: { items: filtered, pagination: { page: 1, limit: 12, total: filtered.length } } },
    }
  })

  client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialPath]}>
        <LocationDisplay />
        <Routes>
          <Route path="/shop" element={<StoreShopPage />} />
          <Route path="/product/:productId" element={<h1>Detail</h1>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

it('renders category tabs, stock states, and filters by category pill', async () => {
  setupShop()

  expect(await screen.findByText('Gold Whey')).toBeTruthy()
  expect(screen.getByText('Only 3 left')).toBeTruthy()
  expect(screen.getByText('Out of stock')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Whey Protein' }))
  expect(screen.getByTestId('shop-url').textContent).toBe('/shop?category=1')
  expect(await screen.findByText('1 product')).toBeTruthy()
  expect(screen.queryByText('Pure Creatine')).toBeNull()
})

it('opens price drawer, applies quick price preset, and clears via active filter chip', async () => {
  setupShop()
  await screen.findByText('Gold Whey')

  fireEvent.click(screen.getByRole('button', { name: 'Price' }))
  fireEvent.click(screen.getByRole('button', { name: 'Under ₫500k' }))

  expect(screen.getByTestId('shop-url').textContent).toBe('/shop?maxPrice=500000')
  expect(await screen.findByText('Pure Creatine')).toBeTruthy()
  expect(screen.queryByText('Gold Whey')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Remove price filter: Up to ₫500k' }))
  expect(screen.getByTestId('shop-url').textContent).toBe('/shop')
  expect(await screen.findByText('3 products')).toBeTruthy()
})

it('shows invalid price range alert when min exceeds max', async () => {
  setupShop('/shop?minPrice=900000&maxPrice=400000')

  expect(await screen.findByRole('alert')).toBeTruthy()
  expect(screen.getByText('Minimum price cannot exceed maximum price.')).toBeTruthy()
})
