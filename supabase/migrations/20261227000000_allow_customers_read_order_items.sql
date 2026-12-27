-- The profile order history reads item snapshots and current public catalog images.
grant select (updated_at) on public.orders to authenticated;

grant select (
  id, order_id, product_id, product_name, unit_price, quantity, line_total
) on public.order_items to authenticated;

create policy "Customers read their order items" on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.customer_id = (select auth.uid())::text
    )
  );
