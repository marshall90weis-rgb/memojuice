import { NextRequest, NextResponse } from 'next/server'
import { createCheckoutSession } from '@/lib/stripe'
import { getUser } from '@/lib/supabase-auth'

export async function POST(req: NextRequest) {
  try {
    const user = await getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const returnUrl = process.env.NEXT_PUBLIC_APP_URL ?? req.nextUrl.origin

    const checkoutUrl = await createCheckoutSession(user.id, user.email ?? '', returnUrl)

    return NextResponse.json({ url: checkoutUrl })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create checkout session'
    console.error('[stripe/checkout] Error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
