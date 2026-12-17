import { ConsoleShell } from '@/components/admin/ConsoleShell'

export const metadata = { title: 'FinPrim console' }

export default function Layout({ children }: LayoutProps<'/admin/finprim'>) {
  return <ConsoleShell>{children}</ConsoleShell>
}
