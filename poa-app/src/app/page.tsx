'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useMe } from '@/lib/client'
import { Loading } from '@/components/ui'

// Welcome screen. Logged-in users go straight to the fund list.
export default function Welcome() {
  const router = useRouter()
  const { me, loading } = useMe({ required: false })
  useEffect(() => { if (me) router.replace('/funds') }, [me, router])
  if (loading || me) return <Loading />

  return (
    <main className="screen narrow">
      <div className="spacer" />
      <div className="stack">
        <span className="badge">Mutual funds via Cybrilla POA</span>
        <h1>Invest in mutual funds, starting with ₹500</h1>
        <p className="dim">Browse funds without signing up for KYC. Complete KYC only when you want to invest.</p>
      </div>
      <div className="spacer" />
      <Link href="/login" className="btn primary">Get started</Link>
    </main>
  )
}
