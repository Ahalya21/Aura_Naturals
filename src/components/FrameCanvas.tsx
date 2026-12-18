import { useEffect, useRef } from 'react'
import { progress } from '../progress'

type Props = {
  dir: string; mobileDir?: string; count: number
  pkey: 'brk' | 'steps'
  draw: (c: CanvasRenderingContext2D, w: number, h: number, t: number) => void
  className?: string; label?: string
}

// Scroll-scrubbed frame sequence. Loads /dir/0001.webp… if present, otherwise draws the placeholder.
export default function FrameCanvas({ dir, mobileDir, count, pkey, draw, className, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!
    const base = innerWidth < 768 && mobileDir ? mobileDir : dir
    const frames: HTMLImageElement[] = []
    let live = false, raf = 0, last = -1
    const url = (i: number) => `${base}/${String(i + 1).padStart(4, '0')}.webp`
    const first = new Image()
    first.onload = () => {
      live = true; last = -1; frames[0] = first
      for (let i = 1; i < count; i++) { const im = new Image(); im.src = url(i); frames[i] = im }
    }
    first.src = url(0)
    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2)
      cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d); last = -1
    }
    size(); addEventListener('resize', size)
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const t = progress[pkey]
      if (t === last) return
      if (live) {
        const im = frames[Math.round(t * (count - 1))]
        if (!im?.complete || !im.naturalWidth) return
        const k = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight)
        const w = im.naturalWidth * k, h = im.naturalHeight * k
        ctx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h)
      } else draw(ctx, cv.width, cv.height, t)
      last = t
    }
    loop()
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [dir, mobileDir, count, pkey, draw])
  return <canvas ref={ref} role="img" aria-label={label} className={className} />
}
