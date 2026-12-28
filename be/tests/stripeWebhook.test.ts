import Stripe from "stripe"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { Request, Response } from "express"

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  single: vi.fn(),
  getUserById: vi.fn(),
  sendConfirmation: vi.fn(),
  listSessions: vi.fn(),
  retrieveIntent: vi.fn(),
}))
vi.mock("../src/client/supabaseClient.js", () => ({
  supabase: {
    rpc: mocks.rpc,
    from: mocks.from,
    auth: { admin: { getUserById: mocks.getUserById } },
  },
}))
vi.mock("../src/services/notifications.js", () => ({
  sendOrderConfirmation: mocks.sendConfirmation,
}))
vi.mock("../src/env.js", () => ({
  env: { stripeWebhookSecret: "whsec_test", timezone: "Asia/Kuala_Lumpur" },
}))
vi.mock("../src/client/stripeClient.js", async () => {
  const { default: StripeClient } = await import("stripe")
  const client = new StripeClient("sk_test_dummy")
  return { stripeClient: {
    webhooks: client.webhooks,
    checkout: { sessions: { list: mocks.listSessions } },
    paymentIntents: { retrieve: mocks.retrieveIntent },
  } }
})

import { stripeWebhookRouter } from "../src/routes/stripeWebhook.js"

const stripe = new Stripe("sk_test_dummy")
const handler = stripeWebhookRouter.stack[0].route.stack[0].handle

async function send(type: string, paymentStatus = "paid", validSignature = true, total = 15000) {
  const payload = JSON.stringify({
    id: "evt_test",
    type,
    data: { object: type === "payment_intent.payment_failed" ? {
      id: "pi_test", metadata: { order_id: "order-123" }, amount: 15000, currency: "myr",
    } : {
      id: "cs_test",
      metadata: { order_id: "order-123" },
      payment_intent: total === 0 ? null : "pi_test",
      payment_status: paymentStatus,
      amount_total: total,
      currency: "myr",
    } },
  })
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: validSignature ? "whsec_test" : "whsec_wrong",
  })
  const req = { body: Buffer.from(payload), get: () => signature } as unknown as Request
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
    sendStatus: vi.fn().mockReturnThis(),
  }
  await handler(req, res as unknown as Response)
  return res
}

describe("Stripe webhook", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.rpc.mockResolvedValue({ error: null })
    mocks.from.mockReturnValue({ select: mocks.select })
    mocks.select.mockReturnValue({ eq: mocks.eq })
    mocks.eq.mockReturnValue({ single: mocks.single })
    mocks.single.mockResolvedValue({
      data: { customer_id: "user-123", created_at: "2026-12-28T08:29:24.000Z" },
      error: null,
    })
    mocks.getUserById.mockResolvedValue({
      data: { user: { email: "buyer@example.test", user_metadata: { full_name: "Buyer Name" } } },
      error: null,
    })
    mocks.sendConfirmation.mockResolvedValue(undefined)
    mocks.retrieveIntent.mockResolvedValue({ payment_method: { type: "card" } })
  })

  it("rejects invalid signatures", async () => {
    const response = await send("checkout.session.completed", "paid", false)
    expect(response.status).toHaveBeenCalledWith(400)
    expect(mocks.rpc).not.toHaveBeenCalled()
  })

  it("records a paid checkout using the order metadata and intent", async () => {
    const response = await send("checkout.session.completed")
    expect(mocks.rpc).toHaveBeenCalledWith("apply_checkout_event", {
      p_order_id: "order-123",
      p_session_id: "cs_test",
      p_payment_intent_id: "pi_test",
      p_payment_method: "card",
      p_event: "paid",
      p_amount_total: 15000,
      p_currency: "myr",
    })
    expect(response.sendStatus).toHaveBeenCalledWith(200)
    expect(mocks.retrieveIntent).toHaveBeenCalledWith("pi_test", { expand: ["payment_method"] })
    expect(mocks.from).toHaveBeenCalledWith("orders")
    expect(mocks.select).toHaveBeenCalledWith("customer_id, created_at")
    expect(mocks.eq).toHaveBeenCalledWith("id", "order-123")
    expect(mocks.getUserById).toHaveBeenCalledWith("user-123")
    expect(mocks.sendConfirmation).toHaveBeenCalledWith(
      "buyer@example.test", "Buyer Name", "order-123", 150, "28 Dec 2026, 4:29 pm"
    )
  })

  it("returns 500 when the confirmation email fails", async () => {
    mocks.sendConfirmation.mockRejectedValueOnce(new Error("Email provider unavailable"))
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    try {
      const response = await send("checkout.session.completed")
      expect(response.sendStatus).toHaveBeenCalledWith(500)
      expect(response.sendStatus).not.toHaveBeenCalledWith(200)
      expect(log).toHaveBeenCalledWith(
        "Failed to process Stripe checkout event",
        "evt_test",
        expect.any(Error)
      )
    } finally {
      log.mockRestore()
    }
  })

  it("records FPX as the selected payment method", async () => {
    mocks.retrieveIntent.mockResolvedValue({ payment_method: { type: "fpx" } })
    const response = await send("checkout.session.completed")
    expect(mocks.rpc).toHaveBeenCalledWith("apply_checkout_event", expect.objectContaining({
      p_event: "paid", p_payment_method: "fpx",
    }))
    expect(response.sendStatus).toHaveBeenCalledWith(200)
  })

  it("waits for asynchronous payment confirmation", async () => {
    await send("checkout.session.completed", "unpaid")
    expect(mocks.rpc).not.toHaveBeenCalled()
    await send("checkout.session.async_payment_succeeded")
    expect(mocks.rpc).toHaveBeenCalledWith("apply_checkout_event", expect.objectContaining({
      p_event: "paid", p_payment_method: "card",
    }))
  })

  it("accepts no payment required only for a zero-total checkout", async () => {
    await send("checkout.session.completed", "no_payment_required")
    expect(mocks.rpc).not.toHaveBeenCalled()
    await send("checkout.session.completed", "no_payment_required", true, 0)
    expect(mocks.rpc).toHaveBeenCalledWith("apply_checkout_event", expect.objectContaining({
      p_event: "paid", p_amount_total: 0, p_payment_intent_id: null, p_payment_method: null,
    }))
    expect(mocks.retrieveIntent).not.toHaveBeenCalled()
  })

  it("records a declined attempt against the existing session and accepts a later payment", async () => {
    mocks.listSessions.mockResolvedValue({ data: [{
      id: "cs_test", metadata: { order_id: "order-123" }, payment_intent: "pi_test",
      status: "open", payment_status: "unpaid", amount_total: 15000, currency: "myr",
    }] })
    const response = await send("payment_intent.payment_failed")
    expect(mocks.listSessions).toHaveBeenCalledWith({ payment_intent: "pi_test", limit: 1 })
    expect(mocks.rpc).toHaveBeenCalledWith("apply_checkout_event", {
      p_order_id: "order-123", p_session_id: "cs_test", p_payment_intent_id: "pi_test",
      p_payment_method: null, p_event: "attempt_failed", p_amount_total: 15000, p_currency: "myr",
    })
    expect(response.sendStatus).toHaveBeenCalledWith(200)
    await send("checkout.session.completed")
    expect(mocks.rpc).toHaveBeenLastCalledWith("apply_checkout_event", expect.objectContaining({
      p_order_id: "order-123", p_session_id: "cs_test", p_event: "paid",
    }))
  })

  it("ignores a stale decline when checkout has already completed", async () => {
    mocks.listSessions.mockResolvedValue({ data: [{ status: "complete", payment_status: "paid" }] })
    const response = await send("payment_intent.payment_failed")
    expect(response.sendStatus).toHaveBeenCalledWith(200)
    expect(mocks.rpc).not.toHaveBeenCalled()
  })

  it.each([
    ["checkout.session.async_payment_failed", "failed"],
    ["checkout.session.expired", "expired"],
  ])("records %s as %s", async (event, action) => {
    await send(event, "unpaid")
    expect(mocks.rpc).toHaveBeenCalledWith("apply_checkout_event", expect.objectContaining({ p_event: action }))
    expect(mocks.retrieveIntent).not.toHaveBeenCalled()
    expect(mocks.sendConfirmation).not.toHaveBeenCalled()
  })

  it("retries a paid event when Stripe has no payment method yet", async () => {
    mocks.retrieveIntent.mockResolvedValue({ payment_method: null })
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    try {
      const response = await send("checkout.session.completed")
      expect(response.sendStatus).toHaveBeenCalledWith(500)
      expect(mocks.rpc).not.toHaveBeenCalled()
    } finally {
      log.mockRestore()
    }
  })

  it("does not record an unsupported payment method", async () => {
    mocks.retrieveIntent.mockResolvedValue({ payment_method: { type: "alipay" } })
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    try {
      const response = await send("checkout.session.completed")
      expect(response.sendStatus).toHaveBeenCalledWith(500)
      expect(mocks.rpc).not.toHaveBeenCalled()
    } finally {
      log.mockRestore()
    }
  })

  it("keeps missing orders retryable for Stripe", async () => {
    mocks.rpc.mockResolvedValueOnce({ error: { message: "Order not found" } })
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    try {
      const response = await send("checkout.session.completed")
      expect(response.sendStatus).toHaveBeenCalledWith(500)
    } finally {
      log.mockRestore()
    }
  })

  it("returns a retryable error if the database update fails", async () => {
    mocks.rpc.mockResolvedValue({ error: new Error("database unavailable") })
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    const response = await send("checkout.session.completed")
    expect(response.sendStatus).toHaveBeenCalledWith(500)
    log.mockRestore()
  })

  it("does not send a confirmation when the buyer account has no email", async () => {
    mocks.getUserById.mockResolvedValue({
      data: { user: { email: "", user_metadata: { full_name: "Buyer Name" } } },
      error: null,
    })
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    try {
      const response = await send("checkout.session.completed")
      expect(response.sendStatus).toHaveBeenCalledWith(500)
      expect(mocks.sendConfirmation).not.toHaveBeenCalled()
    } finally {
      log.mockRestore()
    }
  })
})
