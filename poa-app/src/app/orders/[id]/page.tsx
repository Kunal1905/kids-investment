import { Suspense } from 'react'
import { Loading } from '@/components/ui'
import OrderDetail from './OrderDetail'

async function WithId({ params }: { params: PageProps<'/orders/[id]'>['params'] }) {
  const { id } = await params
  return <OrderDetail id={id} />
}

export default function Page({ params }: PageProps<'/orders/[id]'>) {
  return <Suspense fallback={<Loading />}><WithId params={params} /></Suspense>
}
