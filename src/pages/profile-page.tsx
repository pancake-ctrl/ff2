import { useState, type KeyboardEvent } from "react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DeliveryAddressDialog } from "@/components/delivery-address-dialog"
import { useAuth } from "@/contexts/auth-context"
import { useDeliveryAddresses } from "@/hooks/use-delivery-addresses"
import { useOrders } from "@/hooks/use-orders"
import type { Order } from "@/services/order"

const sections = [
  { id: "profile", label: "Profile" },
  { id: "orders", label: "Order detail" },
  { id: "address", label: "Address" },
] as const

type ProfileSection = (typeof sections)[number]["id"]

const orderTabs = [
  { id: "all", label: "All Orders" },
  { id: "in-progress", label: "In Progress" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
] as const

type OrderTab = (typeof orderTabs)[number]["id"]

function formatOrderAmount(amount: number, currency: string) {
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount)
}

function OrderHistory({ userId }: { userId: string | undefined }) {
  const [activeTab, setActiveTab] = useState<OrderTab>("all")
  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number
    switch (event.key) {
      case "ArrowRight":
        nextIndex = (index + 1) % orderTabs.length
        break
      case "ArrowLeft":
        nextIndex = (index - 1 + orderTabs.length) % orderTabs.length
        break
      case "Home":
        nextIndex = 0
        break
      case "End":
        nextIndex = orderTabs.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    setActiveTab(orderTabs[nextIndex].id)
    const tabs =
      event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
        '[role="tab"]'
      )
    tabs?.[nextIndex]?.focus()
  }
  const {
    data: orders,
    isPending,
    error,
    refetch,
    isFetching,
  } = useOrders(userId)
  const visibleOrders = orders?.filter((order) => order.status !== "pending")
  const filteredOrders = visibleOrders?.filter((order) => {
    if (activeTab === "all") return true
    if (activeTab === "in-progress") {
      return ["confirmed", "processing", "shipped"].includes(
        order.status
      )
    }
     if (activeTab === "delivered") {
      return ["delivered"].includes(
        order.status
      )
     }
     if (activeTab === "cancelled") {
      return ["cancelled"].includes(
        order.status
      )
     }
    return order.status === activeTab
  })

  return (
    <Card className="min-w-0 rounded-3xl">
      <CardHeader>
        <CardTitle>Order detail</CardTitle>
      </CardHeader>
      <CardContent>
        <div
          role="tablist"
          aria-label="Filter orders"
          className="mb-6 flex flex-wrap gap-x-5 gap-y-2 border-b"
        >
          {orderTabs.map((tab, index) => (
            <button
              key={tab.id}
              id={`orders-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls="orders-panel"
              tabIndex={activeTab === tab.id ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={`-mb-px border-b-2 px-1 pb-3 text-sm font-medium transition-colors focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                activeTab === tab.id
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div
          id="orders-panel"
          role="tabpanel"
          aria-labelledby={`orders-tab-${activeTab}`}
          tabIndex={0}
        >
          {isPending ? (
            <p role="status" className="text-sm text-muted-foreground">
              Loading your orders…
            </p>
          ) : error && !orders ? (
            <div className="space-y-3">
              <p role="alert" className="text-sm text-destructive">
                Unable to load your orders. Please try again.
              </p>
              <Button onClick={() => void refetch()} disabled={isFetching}>
                Try again
              </Button>
            </div>
          ) : filteredOrders?.length ? (
            <div className="space-y-5">
              {filteredOrders.map((order: Order) => (
                <article
                  key={order.id}
                  className="rounded-2xl border p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-semibold">
                        Order #{order.order_number}
                      </h2>
                      <time
                        dateTime={order.created_at}
                        className="text-sm text-muted-foreground"
                      >
                        {new Intl.DateTimeFormat("en-MY", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Asia/Kuala_Lumpur",
                        }).format(new Date(order.created_at))}
                      </time>
                    </div>
                    <div className="text-right text-sm">
                      <p className="font-semibold">
                        {formatOrderAmount(order.grand_total, order.currency)}
                      </p>
                      <p className="text-muted-foreground capitalize">
                        {order.status} ·{" "}
                        {order.payment_status.replaceAll("_", " ")}
                      </p>
                    </div>
                  </div>

                  <ul className="mt-4 divide-y border-t">
                    {order.order_items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-4 py-4 last:pb-0"
                      >
                        {item.image ? (
                          <img
                            src={item.image.url}
                            alt={item.image.alt || item.product_name}
                            loading="lazy"
                            className="size-18 shrink-0 rounded-lg bg-muted object-cover"
                          />
                        ) : (
                          <div className="grid size-18 shrink-0 place-items-center rounded-lg bg-muted text-xs text-muted-foreground">
                            No image
                          </div>
                        )}
                        <div className="min-w-0 flex-1 text-sm">
                          <p className="font-medium">{item.product_name}</p>
                          <p className="text-muted-foreground">
                            Qty {item.quantity}
                          </p>
                        </div>
                        <p className="text-right text-sm font-medium">
                          {formatOrderAmount(
                            item.line_total ?? item.unit_price * item.quantity,
                            order.currency
                          )}
                        </p>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {visibleOrders?.length
                ? `No ${orderTabs.find((tab) => tab.id === activeTab)?.label.toLowerCase()} orders yet.`
                : "You have no orders yet."}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function ProfilePage() {
  const { user } = useAuth()
  const [activeSection, setActiveSection] = useState<ProfileSection>("profile")
  const [addressId, setAddressId] = useState<string>()
  const deliveryAddresses = useDeliveryAddresses(
    user?.id,
    activeSection === "address"
  )
  const selectedAddress = deliveryAddresses.addresses.data?.find(
    (address) => address.id === addressId
  )

  return (
    <main className="mx-auto min-h-svh max-w-7xl px-6 py-16 lg:px-12">
      <h1 className="text-4xl font-semibold tracking-tight">Profile</h1>
      <div className="mt-8 grid gap-6 md:grid-cols-[14rem_minmax(0,1fr)]">
        <nav
          aria-label="Profile sections"
          className="self-start rounded-3xl border bg-card p-2 md:sticky md:top-24"
        >
          <div className="grid grid-cols-3 gap-1 md:grid-cols-1">
            {sections.map((section) => (
              <button
                key={section.id}
                type="button"
                aria-pressed={activeSection === section.id}
                onClick={() => setActiveSection(section.id)}
                className={`rounded-2xl px-3 py-3 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:px-4 ${
                  activeSection === section.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                {section.label}
              </button>
            ))}
          </div>
        </nav>

        {activeSection === "orders" && <OrderHistory userId={user?.id} />}

        {activeSection === "address" && (
          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle>Address</CardTitle>
            </CardHeader>
            <CardContent>
              <DeliveryAddressDialog
                userId={user?.id}
                deliveryAddresses={deliveryAddresses}
                selectedAddress={selectedAddress}
                onSelect={setAddressId}
                selectionDescription="Choose a saved address or add a new one."
              />
            </CardContent>
          </Card>
        )}

        {activeSection === "profile" && (
          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle>Account details</CardTitle>
            </CardHeader>
            <CardContent>
              {user ? (
                <div>
                  <p className="text-sm text-muted-foreground">
                    {user.email ?? "No email address is available."}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {user.phone ?? "Phone number not set."}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  You are signed out.{" "}
                  <Link className="underline" to="/sign-in">
                    Sign in
                  </Link>{" "}
                  to view your account.
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
