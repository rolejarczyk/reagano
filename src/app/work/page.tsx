import type { Metadata } from 'next'
import { WorkArchive } from '@/components/WorkArchive'

export const metadata: Metadata = {
  title: 'Work',
  description: 'Selected web studio builds, interactive 3D work, and software systems by Reagan Olejarczyk.',
}

export default function WorkPage() {
  return <WorkArchive />
}
