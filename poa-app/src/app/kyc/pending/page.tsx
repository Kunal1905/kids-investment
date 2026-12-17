'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { api, errorText } from '@/lib/client'
import { Button, Note, Screen } from '@/components/ui'

// KYC submitted / under process at the KRA. "Check again" = POST /api/kyc/recheck, then the checking screen polls.
export default function KycPending() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function recheck() {
    setBusy(true)
    setError('')
    try {
      await api('/api/kyc/recheck', { method: 'POST' })
      router.push('/kyc/checking')
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen back="/funds" title="KYC">
      <div className="center">
        <h2>KYC submitted</h2>
        <p className="dim">Your KYC is with the KYC registration agency. Approval can take up to 2 working days. You can keep browsing funds meanwhile.</p>
        {error && <Note kind="error">{error}</Note>}
      </div>
      <Button primary onClick={recheck} loading={busy}>Check again</Button>
      <Link className="btn" href="/funds">Browse funds</Link>
    </Screen>
  )
}
