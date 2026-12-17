import { Suspense } from 'react'
import { Loading } from '@/components/ui'
import PayScreen from './PayScreen'

async function WithId({ params }: { params: PageProps<'/orders/[id]/pay'>['params'] }) {
  const { id } = await params
  return <PayScreen id={id} />
}

export default function Page({ params }: PageProps<'/orders/[id]/pay'>) {
  return <Suspense fallback={<Loading />}><WithId params={params} /></Suspense>
}
