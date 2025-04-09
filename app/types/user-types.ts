import { z } from "zod";

// renamed from SubscriptionPlan
export const UserSubscriptionPlan = z.enum(["EXECUTIVE", "ESSENTIAL", "FREE"]);

// renamed from PaymentDetails
export const UserPaymentInformation = z.object({
  card_brand: z.string(),
  card_last_four: z.string().length(4),
  user_name: z.string(),
});

export const SubscriptionDetails = z.object({
  created_at: z.date(),
  customer_id: z.number(),
  ends_at: z.record(z.string(), z.any()),
  id: z.string().uuid(),
  order_id: z.number(),
  order_item_id: z.number(),
  product_id: z.number(),
  product_name: z.string(),
  renews_at: z.string(),
  status: z.string(),
  status_formatted: z.string(),
  store_id: z.number(),
  updated_at: z.date(),
  variant_id: z.number(),
  variant_name: z.string(),
});

export const User = z.object({
  created_at: z.date().default(new Date()),
  email: z.string().email(),
  first_name: z.string(),
  last_login: z.date().default(new Date()),
  last_name: z.string(),
  plan: z.enum(["ESSENTIAL", "EXECUTIVE"]),
  id: z.string(),
  payment_details: UserPaymentInformation.optional(),
  prompts: z.array(z.string()).default([]),
  subscription_details: z.any(), // TODO: restore it to SubscriptionDetails
  referral_code: z.string().optional(),
});
