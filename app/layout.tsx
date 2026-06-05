import type { Metadata } from 'next'
import './globals.css'

const siteUrl = 'https://combate-mortal-2vs2.vercel.app'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Combate Mortal Freestyle | Inscripción 2vs2',
    template: '%s | Combate Mortal Freestyle',
  },
  description:
    'Formulario oficial de inscripción para Combate Mortal Freestyle 2vs2. Registra tu dupla y asegura tu cupo.',
  keywords: [
    'Combate Mortal',
    'Combate Mortal Freestyle',
    'Freestyle',
    'Batallas de freestyle',
    '2vs2',
    'Duplas',
    'Inscripción freestyle',
    'Rap freestyle',
  ],
  authors: [{ name: 'Combate Mortal Freestyle' }],
  creator: 'Combate Mortal Freestyle',
  publisher: 'Combate Mortal Freestyle',
  openGraph: {
    title: 'Combate Mortal Freestyle | Inscripción 2vs2',
    description:
      'Registra tu dupla para el nuevo formato 2vs2 de Combate Mortal Freestyle. Cupos limitados.',
    url: siteUrl,
    siteName: 'Combate Mortal Freestyle',
    images: [
      {
        url: '/og-combate-mortal.png',
        width: 1200,
        height: 630,
        alt: 'Combate Mortal Freestyle 2vs2',
      },
    ],
    locale: 'es_DO',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Combate Mortal Freestyle | Inscripción 2vs2',
    description:
      'Registra tu dupla para el nuevo formato 2vs2 de Combate Mortal Freestyle. Cupos limitados.',
    images: ['/og-combate-mortal.png'],
  },
  icons: {
    icon: '/combate-logo.png',
    apple: '/combate-logo.png',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}