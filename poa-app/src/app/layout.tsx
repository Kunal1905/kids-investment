import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Invest in Mutual Funds',
  description: 'Mutual fund investing on Cybrilla POA',
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0f1115' }

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body>
        <div className="app">{children}</div>
      </body>
    </html>
  )
}
