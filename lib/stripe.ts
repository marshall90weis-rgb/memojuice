import Stripe from 'stripe'

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is required')
  }
  return new Stripe(key, {
    apiVersion: '2026-03-25.dahlia',
  })
}

export const stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    return getStripe()[prop as keyof Stripe]
  },
})

export const PLANS = {
  pro: {
    priceId: process.env.STRIPE_PRO_PRICE_ID ?? '',
    name: 'Pro',
    priceUSD: 9,
    interval: 'month' as const,
    features: [
      '无限次 AI 创业分析',
      '三位 AI 合伙人完整对话',
      '历史分析记录',
      '可分享分析报告链接',
      '优先响应速度',
    ],
  },
}

export const FREE_TIER_LIMIT = 3

export async function createCheckoutSession(
  userId: string,
  userEmail: string,
  returnUrl: string
): Promise<string> {
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price: PLANS.pro.priceId, quantity: 1 }],
    customer_email: userEmail,
    metadata: { userId },
    success_url: `${returnUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${returnUrl}/pricing`,
    allow_promotion_codes: true,
    subscription_data: {
      metadata: { userId },
    },
  })
  return session.url!
}

export async function createPortalSession(
  customerId: string,
  returnUrl: string
): Promise<string> {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${returnUrl}/profile`,
  })
  return session.url
}
