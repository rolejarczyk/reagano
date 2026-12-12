'use client'

import { useEffect } from 'react'

const previousDestinations: Readonly<Record<string, string>> = {
  '1': '#work',
  '2': '/ventures',
  '3': '#work',
  '4': '#connect',
  craft: '#work',
  work: '#work',
  ventures: '/ventures',
  notes: '/dispatches',
  connect: '#connect',
}

export function LegacyChapter() {
  useEffect(() => {
    const chapter = new URLSearchParams(window.location.search).get('chapter')
    if (!chapter || !Object.hasOwn(previousDestinations, chapter)) return
    const destination = previousDestinations[chapter]

    if (destination.startsWith('#')) {
      const url = new URL(window.location.href)
      url.searchParams.delete('chapter')
      url.hash = destination
      window.history.replaceState(null, '', url)
      document.getElementById(destination.slice(1))?.scrollIntoView()
    } else {
      window.location.replace(destination)
    }
  }, [])

  return null
}
