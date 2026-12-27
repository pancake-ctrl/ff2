-- Only the order summary fields needed by the customer profile are readable
-- from the browser. Row level security keeps each customer's history private.
revoke all on public.orders from public, anon, authenticated;
grant select (
  id, order_number, customer_id, status, payment_status, currency,
  grand_total, created_at
) on public.orders to authenticated;

create policy "Customers read their orders" on public.orders
  for select to authenticated
  using (customer_id = (select auth.uid())::text);
