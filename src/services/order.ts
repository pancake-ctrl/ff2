import { z } from "zod"

import { getSupabaseClient } from "@/lib/supabase"
import { getPrimaryProductImage } from "@/services/products"
import type { ProductImageResponse } from "@/types/product-responses"

const productImageSchema = z.object({
  id: z.uuid(),
  storage_path: z.string(),
  alt_text: z.string(),
  is_primary: z.boolean(),
  sort_order: z.number().int(),
})

const orderItemSchema = z.object({
  id: z.uuid(),
  product_id: z.uuid(),
  product_name: z.string(),
  unit_price: z.number().nonnegative(),
  quantity: z.number().int().positive(),
  line_total: z.number().nonnegative().nullable(),
  products: z
    .object({ product_images: z.array(productImageSchema) })
    .nullable(),
})

const orderSchema = z.object({
  id: z.uuid(),
  order_number: z.number().int().positive(),
  status: z.enum([
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ]),
  payment_status: z.enum([
    "unpaid",
    "pending",
    "paid",
    "failed",
    "refunded",
    "partially_refunded",
  ]),
  currency: z.string().regex(/^[a-z]{3}$/),
  grand_total: z.number().nonnegative(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  order_items: z.array(orderItemSchema),
})

export type OrderItem = Omit<z.infer<typeof orderItemSchema>, "products"> & {
  image: ProductImageResponse | null
}
export type Order = Omit<z.infer<typeof orderSchema>, "order_items"> & {
  order_items: OrderItem[]
}
export type OrderItems = OrderItem[]

export async function getAllOrders(userId: string): Promise<Order[]> {
  const { data, error } = await getSupabaseClient()
    .from("orders")
    .select(
      `
      id, order_number, status, payment_status, currency,
      grand_total, created_at, updated_at,
      order_items(
        id, product_id, product_name, unit_price, quantity, line_total,
        products(product_images(id, storage_path, alt_text, is_primary, sort_order))
      )
    `
    )
    .eq("customer_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw error

  return orderSchema
    .array()
    .parse(data ?? [])
    .map((order) => ({
      ...order,
      order_items: order.order_items.map(({ products, ...item }) => ({
        ...item,
        image: products
          ? getPrimaryProductImage(products.product_images)
          : null,
      })),
    }))
}
