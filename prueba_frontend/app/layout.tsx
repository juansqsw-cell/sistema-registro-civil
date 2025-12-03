// app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { SancionNotificationProvider } from './components/SancionNotificationProvider'
import Footer from './components/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Sistema Nacional de Registro Civil - Plataforma Segura',
  description: 'Sistema oficial de registro civil con máxima seguridad y protección de datos',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="/assets/index/icono/logo.png"
          rel="shortcut icon"
          type="image/png"
        />
      </head>
      <body className={inter.className}>
        <SancionNotificationProvider>
          {children}
          <Footer />
        </SancionNotificationProvider>
      </body>
    </html>
  )
}