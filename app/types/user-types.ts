import { z } from "zod";

// renamed from SubscriptionPlan
export const UserSubscriptionPlan = z.enum(["EXECUTIVE", "ESSENTIAL", "FREE"]);

export const ReferralCode = z.string().regex(/^[a-f0-9]{6}$/);

// renamed from PaymentDetails
export const UserPaymentInformation = z.object({
  brand: z.string(),
  last_four: z.string().length(4),
  name: z.string(),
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
  card_details: UserPaymentInformation.optional(),
  created_at: z.date().default(new Date()),
  email: z.string().email(),
  first_name: z.string(),
  id: z.string(),
  last_login: z.date().default(new Date()),
  last_name: z.string(),
  plan: z.enum(["ESSENTIAL", "EXECUTIVE"]),
  prompts: z.array(z.string()).default([]),
  referral_code: ReferralCode.optional(),
  subscription_details: SubscriptionDetails.optional(), // TODO: restore it to SubscriptionDetails
  usage: z.number().default(0.0),
});
