import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'

export function useLenis() {
  const lenisRef = useRef(null)
  const [scrollY, setScrollY] = useState(0)
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.8,
      infinite: false,
    })

    lenisRef.current = lenis

    lenis.on('scroll', ({ scroll, progress }) => {
      setScrollY(scroll)
      setScrollProgress(progress)
    })

    let rafId
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  return { lenis: lenisRef, scrollY, scrollProgress }
}