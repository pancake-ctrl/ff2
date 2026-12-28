import type Stripe from "stripe"
import { findStripeSessionForIntent, retrieveStripePaymentMethodType } from "../payments/stripeCheckout.js"
import { applyPaymentTransition, getOrderBuyerContact } from "../repositories/orders.js"
import type { PaymentTransition } from "../types/checkout.js"
import { sendOrderConfirmation } from "./notifications.js"
import { env } from "../env.js"

interface PaymentEvent {
  session: Stripe.Checkout.Session
  action: PaymentTransition["action"]
}

const orderDateFormatter = new Intl.DateTimeFormat("en-MY", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: env.timezone,
})

async function resolvePaymentEvent(event: Stripe.Event): Promise<PaymentEvent | null> {
  switch (event.type) {
    case "payment_intent.payment_failed": {
      const intent = event.data.object
      if (!intent.metadata.order_id) return null

      // An individual decline may be followed by a successful retry inside Checkout.
      const session = await findStripeSessionForIntent(intent.id)
      if (!session) throw new Error("Checkout session missing for failed payment")
      if (session.status !== "open" || session.payment_status !== "unpaid") return null
      if (
        session.metadata?.order_id !== intent.metadata.order_id ||
        session.payment_intent !== intent.id ||
        session.amount_total !== intent.amount ||
        session.currency !== intent.currency
      ) {
        throw new Error("Failed payment does not match checkout")
      }
      return { session, action: "attempt_failed" }
    }
    case "checkout.session.completed":
      // A fully discounted order completes without a PaymentIntent. The RPC
      // still verifies that the stored grand total is exactly zero.
      if (
        event.data.object.payment_status === "no_payment_required" &&
        event.data.object.amount_total === 0
      ) {
        return { session: event.data.object, action: "paid" }
      }
      return event.data.object.payment_status === "paid"
        ? { session: event.data.object, action: "paid" }
        : null
    case "checkout.session.async_payment_succeeded":
      return event.data.object.payment_status === "paid"
        ? { session: event.data.object, action: "paid" }
        : null
    case "checkout.session.async_payment_failed":
      return { session: event.data.object, action: "failed" }
    case "checkout.session.expired":
      return { session: event.data.object, action: "expired" }
    default:
      return null
  }
}

export async function processPaymentEvent(
  event: Stripe.Event
): Promise<"ignored" | "invalid" | "applied"> {
  const paymentEvent = await resolvePaymentEvent(event)
  if (!paymentEvent) return "ignored"

  const { session, action } = paymentEvent
  const orderId = session.metadata?.order_id
  if (!orderId || !session.id || session.amount_total === null || !session.currency) {
    console.error("Stripe checkout event is missing order details", event.id)
    return "invalid"
  }
  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : (session.payment_intent?.id ?? null)
  if (action === "paid" && session.amount_total > 0 && !paymentIntentId) {
    throw new Error("Paid checkout is missing its PaymentIntent")
  }
  const paymentMethod =
    action === "paid" && session.amount_total > 0 && paymentIntentId
      ? await retrieveStripePaymentMethodType(paymentIntentId)
      : null
  await applyPaymentTransition({
    orderId,
    sessionId: session.id,
    paymentIntentId,
    paymentMethod,
    action,
    amountTotalMinor: session.amount_total,
    currency: session.currency,
  })

  if (action === "paid") {
    const { email, fullName, orderPlacedAt } = await getOrderBuyerContact(orderId)
    const formattedOrderPlacedAt = orderDateFormatter.format(new Date(orderPlacedAt))
    await sendOrderConfirmation(
      email,
      fullName,
      orderId,
      session.amount_total / 100,
      formattedOrderPlacedAt
    )
  }

  console.log("Stripe checkout event processed", { eventId: event.id, orderId, action })
  return "applied"
}
