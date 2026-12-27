import { beforeEach, describe, expect, it, vi } from "vitest"

import { getAllOrders } from "@/services/order"
import { getPrimaryProductImage } from "@/services/products"

const db = vi.hoisted(() => {
  const query = {
    select: vi.fn(),
    eq: vi.fn(),
    order: vi.fn(),
  }

  return { from: vi.fn(), query }
})

vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: () => ({ from: db.from }),
}))

vi.mock("@/services/products", () => ({
  getPrimaryProductImage: vi.fn(),
}))

const customerId = "customer-123"
const productImage = {
  id: "22222222-2222-4222-8222-222222222222",
  storage_path: "products/tea.webp",
  alt_text: "Tea box",
  is_primary: true,
  sort_order: 0,
}
const mappedImage = {
  id: productImage.id,
  type: "image" as const,
  storagePath: productImage.storage_path,
  url: "https://example.test/products/tea.webp",
  alt: productImage.alt_text,
}
const orderRow = {
  id: "11111111-1111-4111-8111-111111111111",
  order_number: 42,
  status: "shipped",
  payment_status: "paid",
  currency: "myr",
  grand_total: 25,
  created_at: "2026-12-27T10:00:00Z",
  updated_at: "2026-12-27T11:00:00Z",
  order_items: [
    {
      id: "33333333-3333-4333-8333-333333333333",
      product_id: "44444444-4444-4444-8444-444444444444",
      product_name: "Tea",
      unit_price: 12.5,
      quantity: 2,
      line_total: 25,
      products: { product_images: [productImage] },
    },
    {
      id: "55555555-5555-4555-8555-555555555555",
      product_id: "66666666-6666-4666-8666-666666666666",
      product_name: "Retired product",
      unit_price: 0,
      quantity: 1,
      line_total: null,
      products: null,
    },
  ],
}

beforeEach(() => {
  vi.resetAllMocks()
  db.from.mockReturnValue(db.query)
  db.query.select.mockReturnValue(db.query)
  db.query.eq.mockReturnValue(db.query)
})

describe("customer profile orders", () => {
  it("fetches the customer's newest orders and maps their item images", async () => {
    db.query.order.mockResolvedValue({ data: [orderRow], error: null })
    vi.mocked(getPrimaryProductImage).mockReturnValue(mappedImage)

    const orders = await getAllOrders(customerId)

    expect(db.from).toHaveBeenCalledExactlyOnceWith("orders")
    expect(db.query.select).toHaveBeenCalledWith(
      expect.stringContaining("order_items(")
    )
    expect(db.query.eq).toHaveBeenCalledExactlyOnceWith(
      "customer_id",
      customerId
    )
    expect(db.query.order).toHaveBeenCalledExactlyOnceWith("created_at", {
      ascending: false,
    })
    expect(getPrimaryProductImage).toHaveBeenCalledExactlyOnceWith([
      productImage,
    ])
    expect(orders).toEqual([
      {
        ...orderRow,
        order_items: [
          {
            id: orderRow.order_items[0].id,
            product_id: orderRow.order_items[0].product_id,
            product_name: "Tea",
            unit_price: 12.5,
            quantity: 2,
            line_total: 25,
            image: mappedImage,
          },
          {
            id: orderRow.order_items[1].id,
            product_id: orderRow.order_items[1].product_id,
            product_name: "Retired product",
            unit_price: 0,
            quantity: 1,
            line_total: null,
            image: null,
          },
        ],
      },
    ])
  })

  it("returns an empty list when the customer has no orders", async () => {
    db.query.order.mockResolvedValue({ data: null, error: null })

    await expect(getAllOrders(customerId)).resolves.toEqual([])
    expect(getPrimaryProductImage).not.toHaveBeenCalled()
  })

  it("propagates database errors", async () => {
    const error = new Error("Orders unavailable")
    db.query.order.mockResolvedValue({ data: null, error })

    await expect(getAllOrders(customerId)).rejects.toBe(error)
  })

  it("rejects an order with an unsupported status", async () => {
    db.query.order.mockResolvedValue({
      data: [{ ...orderRow, status: "unknown" }],
      error: null,
    })

    await expect(getAllOrders(customerId)).rejects.toThrow()
  })
})
