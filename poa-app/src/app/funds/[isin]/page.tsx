import { Suspense } from 'react'
import { Loading } from '@/components/ui'
import FundDetail from './FundDetail'

// Server page: reads the ISIN from the URL (inside Suspense, as Next.js 16 requires) and hands it to the client screen.
async function WithIsin({ params }: { params: PageProps<'/funds/[isin]'>['params'] }) {
  const { isin } = await params
  return <FundDetail isin={isin} />
}

export default function Page({ params }: PageProps<'/funds/[isin]'>) {
  return (
    <Suspense fallback={<Loading />}>
      <WithIsin params={params} />
    </Suspense>
  )
}
