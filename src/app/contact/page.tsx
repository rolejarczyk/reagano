import type { Metadata } from 'next'
import { ContactClient } from '@/components/ContactClient'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Connect with Reagan Olejarczyk for custom web design, startups, and collaborations.',
}

export default function ContactPage() {
  return <ContactClient />
}
