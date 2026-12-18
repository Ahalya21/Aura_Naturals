import { useState } from 'react'
import { assets } from '../config'

// Persistent product cutout. Uses /assets/product-cutout.png if present, otherwise a vector placeholder bar.
export default function Product() {
  const [img, setImg] = useState(true)
  const shadow = 'drop-shadow-[0_30px_40px_rgba(0,0,0,.5)]'
  if (img) return <img src={assets.product} alt="Aura Naturals handmade chocolate" onError={() => setImg(false)} className={`block w-full ${shadow}`} />
  return (
    <svg viewBox="0 0 300 420" role="img" aria-label="Aura Naturals chocolate bar" className={`block w-full ${shadow}`}>
      <defs>
        <linearGradient id="cb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6a3b29" /><stop offset=".55" stopColor="#3a1d13" /><stop offset="1" stopColor="#1f0f0a" /></linearGradient>
        <linearGradient id="hl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".26" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect x="6" y="6" width="288" height="408" rx="22" fill="#2a140d" />
      {Array.from({ length: 12 }, (_, i) => {
        const c = i % 3, r = Math.floor(i / 3), x = 16 + c * 90, y = 16 + r * 100
        return <g key={i}><rect x={x} y={y} width="84" height="92" rx="10" fill="url(#cb)" stroke="rgba(255,214,160,.22)" strokeWidth="1.5" /><rect x={x} y={y} width="84" height="92" rx="10" fill="url(#hl)" /></g>
      })}
    </svg>
  )
}
