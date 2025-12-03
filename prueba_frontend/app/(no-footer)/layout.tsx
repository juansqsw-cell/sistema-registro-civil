// app/(no-footer)/layout.tsx
import type { ReactNode } from 'react'
import { SancionNotificationProvider } from '../components/SancionNotificationProvider'

export default function NoFooterLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <SancionNotificationProvider>
      {children}
    </SancionNotificationProvider>
  )
}