import { NextRequest, NextResponse } from 'next/server'
import { createPortalSession } from '@/lib/stripe'
import { getUser, createAuthClient } from '@/lib/supabase-auth'

export async function POST(req: NextRequest) {
  try {
    const user = await getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = await createAuthClient()
    const { data, error } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (error || !data) {
      return NextResponse.json({ error: 'No active subscription found' }, { status: 404 })
    }

    const customerId = (data as { stripe_customer_id: string }).stripe_customer_id
    const returnUrl = process.env.NEXT_PUBLIC_APP_URL ?? req.nextUrl.origin

    const portalUrl = await createPortalSession(customerId, returnUrl)

    return NextResponse.json({ url: portalUrl })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create portal session'
    console.error('[stripe/portal] Error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
