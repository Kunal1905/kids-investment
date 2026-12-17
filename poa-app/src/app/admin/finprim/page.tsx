import { redirect } from 'next/navigation'

// The console opens on Investors → Profiles (there's no separate home page).
export default function Page() {
  redirect('/admin/finprim/investor-profiles')
}
