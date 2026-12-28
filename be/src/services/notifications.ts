import { resend } from "../client/emailClient.js";
import {env} from "../env.js";
const from = env.emailFrom;
const templateId = env.emailTemplateId;


export async function sendOrderConfirmation(
  email: string,
  firstName: string,
  orderId: string,
  amount_paid: number,
  payment_date: string
) {
  const { data, error } = await resend.emails.send({
    from,
    to: email,
    ...(env.emailCc ? { cc: env.emailCc } : {}),
    subject: "Payment received | Future Foods",
    template: {
      id: templateId,
      variables: {
        customer_name: firstName || "there",
        order_id: orderId,
        amount_paid: `RM ${amount_paid.toFixed(2)}`,
        payment_date: payment_date
      },
    },
  });

  if (error) throw new Error(error.message);
  return data;
}
