'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { CinematicStage } from './CinematicStage'
import { Navbar } from './Navbar'

interface StoryContextValue {
  chapter: number
  setChapter: (next: number) => void
}

const StoryContext = createContext<StoryContextValue>({
  chapter: 0,
  setChapter: () => {},
})

export function useStoryChapter() {
  return useContext(StoryContext)
}

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [chapter, setChapter] = useState(0)
  const isHome = pathname === '/'

  useEffect(() => {
    if (isHome) {
      document.documentElement.style.overflow = 'hidden'
      document.body.style.overflow = 'hidden'
      window.scrollTo(0, 0)
    } else {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
    }

    return () => {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
    }
  }, [isHome, pathname])

  return (
    <StoryContext.Provider value={{ chapter, setChapter }}>
      <div className="relative min-h-[100dvh] w-full bg-[var(--bg)] text-[var(--text)]">
        <CinematicStage chapterIndex={isHome ? chapter : -1} />
        <div className="cinema-grain" aria-hidden="true" />
        <Navbar />
        {children}
      </div>
    </StoryContext.Provider>
  )
}
