import { describe, expect, it, vi } from "vitest"

const send = vi.hoisted(() => vi.fn())

vi.mock("../src/client/emailClient.js", () => ({ resend: { emails: { send } } }))
vi.mock("../src/env.js", () => ({
  env: {
    emailFrom: "Future Foods <orders@example.test>",
    emailCc: "team@example.test",
    emailTemplateId: "order-confirmation",
  },
}))

import { sendOrderConfirmation } from "../src/services/notifications.js"

describe("order confirmation email", () => {
  it("sends a subject and the order details required by the template", async () => {
    send.mockResolvedValueOnce({ data: { id: "email-123" }, error: null })

    await sendOrderConfirmation(
      "buyer@example.test", "Buyer Name", "order-123", 150, "2026-12-28T08:29:24.000Z"
    )

    expect(send).toHaveBeenCalledWith({
      from: "Future Foods <orders@example.test>",
      to: "buyer@example.test",
      cc: "team@example.test",
      subject: "Payment received | Future Foods",
      template: {
        id: "order-confirmation",
        variables: {
          customer_name: "Buyer Name",
          order_id: "order-123",
          amount_paid: "RM 150.00",
          payment_date: "2026-12-28T08:29:24.000Z",
        },
      },
    })
  })
})
