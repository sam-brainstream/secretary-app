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
  user_id: z.string(),
  end_date: z.date().nullable(),
  id: z.string().uuid(),
  order_id: z.string().uuid(),
  order_item_id: z.string().uuid(),
  product_id: z.string().uuid(),
  renewal_date: z.date().nullable(),
  is_active: z.boolean(),
  variant: z.literal("default"),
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
  subscription_details: SubscriptionDetails.optional(),
  usage: z.number().default(0.0),
});
