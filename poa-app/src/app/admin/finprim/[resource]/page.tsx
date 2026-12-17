import { Suspense } from 'react'
import ResourceConsole from '@/components/admin/ResourceConsole'
import ReportConsole from '@/components/admin/ReportConsole'
import { resourceByKey } from '@/lib/fp/catalog'

async function WithResource({ params }: { params: PageProps<'/admin/finprim/[resource]'>['params'] }) {
  const { resource } = await params
  // Reports (Reports tab) have their own page: filters, run, saved runs.
  if (resourceByKey(resource)?.report) return <ReportConsole key={resource} resourceKey={resource} />
  return <ResourceConsole key={resource} resourceKey={resource} />
}

export default function Page({ params }: PageProps<'/admin/finprim/[resource]'>) {
  return (
    <Suspense fallback={<div className="fpc-body dim">Loading…</div>}>
      <WithResource params={params} />
    </Suspense>
  )
}
