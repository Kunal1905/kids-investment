import { Suspense } from 'react'
import { Loading } from '@/components/ui'
import InvestForm from './InvestForm'

// Server page: reads the ISIN from the URL (inside Suspense, as Next.js 16 requires) and hands it to the client screen.
async function WithIsin({ params }: { params: PageProps<'/invest/[isin]'>['params'] }) {
  const { isin } = await params
  return <InvestForm isin={isin} />
}

export default function Page({ params }: PageProps<'/invest/[isin]'>) {
  return (
    <Suspense fallback={<Loading />}>
      <WithIsin params={params} />
    </Suspense>
  )
}
