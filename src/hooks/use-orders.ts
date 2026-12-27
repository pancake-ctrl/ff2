import { useQuery } from "@tanstack/react-query"

import { getAllOrders } from "@/services/order"

export function useOrders(userId: string | undefined) {
  return useQuery({
    queryKey: ["orders", userId],
    queryFn: () => (userId ? getAllOrders(userId) : Promise.resolve([])),
    enabled: Boolean(userId),
    staleTime: 5 * 60 * 1000,
  })
}
