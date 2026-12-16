'use client'

import { useEffect, useRef, useState } from 'react'

declare global {
  interface Window {
    twttr?: {
      widgets?: {
        load?: (el?: HTMLElement | null) => void
      }
    }
  }
}

/**
 * Official X (Twitter) Timeline Embed styled as cleanly as possible for dark Liquid Glass:
 * uses data-theme="dark" + data-chrome="noheader nofooter noborders transparent" so X's
 * chrome is stripped and the gooey Black Pearl Ember gradient breathes behind the frame.
 */
export function XTimelineEmbed({
  handle = 'rolejarczyk',
  active,
}: {
  handle?: string
  active: boolean
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const scriptId = 'x-widgets-js'
    let script = document.getElementById(scriptId) as HTMLScriptElement | null

    const hydrate = () => {
      if (window.twttr?.widgets?.load && containerRef.current) {
        window.twttr.widgets.load(containerRef.current)
        setLoaded(true)
      }
    }

    if (!script) {
      script = document.createElement('script')
      script.id = scriptId
      script.src = 'https://platform.twitter.com/widgets.js'
      script.async = true
      script.charset = 'utf-8'
      script.onload = hydrate
      document.body.appendChild(script)
    } else {
      hydrate()
    }
  }, [])

  useEffect(() => {
    if (active && window.twttr?.widgets?.load && containerRef.current) {
      window.twttr.widgets.load(containerRef.current)
    }
  }, [active])

  return (
    <div
      ref={containerRef}
      className="x-timeline-shell relative max-h-[420px] min-h-[300px] w-full overflow-y-auto rounded-2xl"
      style={{ colorScheme: 'dark' }}
    >
      <a
        className="twitter-timeline block py-10 text-center text-sm font-medium text-white/70 transition-colors duration-150 hover:text-[#FE7E3C]"
        href={`https://twitter.com/${handle}?ref_src=twsrc%5Etfw`}
        data-theme="dark"
        data-chrome="noheader nofooter noborders transparent"
        data-height="400"
        data-dnt="true"
        data-tweet-limit="5"
      >
        {loaded ? `Open @${handle} on X` : `Loading @${handle} posts from X…`}
      </a>
    </div>
  )
}
