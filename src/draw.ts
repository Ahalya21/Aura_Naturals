// Placeholder "frames": drawn procedurally until real Higgsfield frame sequences are dropped in.
type C = CanvasRenderingContext2D
const ease = (x: number) => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)
const rnd = (i: number) => ((i * 9301 + 49297) % 233280) / 233280
function bg(c: C, W: number, H: number) {
  const g = c.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .5, Math.max(W, H) * .75)
  g.addColorStop(0, '#5a3426'); g.addColorStop(1, '#1d0f0a')
  c.fillStyle = g; c.fillRect(0, 0, W, H)
}
const JAG = [0, .05, -.04, .07, -.06, .04, -.03, .06, 0]

export function drawSnap(c: C, W: number, H: number, t: number) {
  bg(c, W, H)
  const bw = Math.min(W * .8, H * 1.15), bh = bw * .34, cx = W / 2, cy = H / 2
  const bend = ease(Math.min(t / .5, 1)), sep = ease(Math.max((t - .5) / .5, 0))
  const gap = sep * bw * .16, ang = bend * .05 + sep * .12
  const shake = t < .5 ? Math.sin(t * 160) * bend * bh * .01 : 0
  for (const s of [-1, 1]) {
    c.save()
    c.translate(cx + s * gap / 2, cy + bh / 2 + shake); c.rotate(s * ang); c.translate(0, -bh / 2)
    c.beginPath(); c.moveTo(s * bw / 2, -bh / 2)
    JAG.forEach((j, i) => c.lineTo(j * bh, -bh / 2 + (bh * i) / 8))
    c.lineTo(s * bw / 2, bh / 2); c.closePath()
    const g = c.createLinearGradient(0, -bh / 2, 0, bh / 2)
    g.addColorStop(0, '#6a3b29'); g.addColorStop(.5, '#3a1d13'); g.addColorStop(1, '#24110b')
    c.fillStyle = g; c.fill(); c.clip()
    c.lineWidth = bh * .03
    for (let k = -3; k <= 3; k++) {
      c.strokeStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.moveTo(k * bw / 6, -bh / 2); c.lineTo(k * bw / 6, bh / 2); c.stroke()
      c.strokeStyle = 'rgba(255,214,160,.10)'; c.beginPath(); c.moveTo(k * bw / 6 + c.lineWidth, -bh / 2); c.lineTo(k * bw / 6 + c.lineWidth, bh / 2); c.stroke()
    }
    c.fillStyle = 'rgba(255,220,170,.10)'; c.fillRect(-bw / 2, -bh / 2, bw, bh * .18)
    c.restore()
  }
  c.save(); c.globalCompositeOperation = 'lighter'
  const gl = c.createRadialGradient(cx, cy, 0, cx, cy, bh * .9)
  gl.addColorStop(0, `rgba(198,156,109,${.5 * Math.sin(t * Math.PI)})`); gl.addColorStop(1, 'rgba(198,156,109,0)')
  c.fillStyle = gl; c.fillRect(0, 0, W, H); c.restore()
  if (sep > 0) for (let i = 0; i < 28; i++) {
    const r = rnd(i), r2 = rnd(i + 50)
    c.fillStyle = `rgba(90,52,38,${1 - sep * .4})`
    c.fillRect(cx + (r - .5) * bw * .35 * (1 + sep), cy + bh * .1 + sep * r2 * H * .28, bh * .03 * (1 + r2), bh * .03 * (1 + r))
  }
}

export function drawMake(c: C, W: number, H: number, t: number) {
  bg(c, W, H)
  const s = Math.min(4, Math.floor(t * 5)), l = t * 5 - s, cx = W / 2, cy = H / 2, R = Math.min(W, H) * .3
  c.fillStyle = '#3a1d13'; c.strokeStyle = 'rgba(198,156,109,.5)'; c.lineWidth = R * .02
  if (s === 0) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.283 + l * 1.2
      c.save(); c.translate(cx + Math.cos(a) * R * .8, cy + Math.sin(a) * R * .55); c.rotate(a)
      c.beginPath(); c.ellipse(0, 0, R * .32, R * .2, 0, 0, 6.283); c.fill(); c.stroke()
      c.beginPath(); c.moveTo(-R * .3, 0); c.quadraticCurveTo(0, R * .05, R * .3, 0); c.stroke(); c.restore()
    }
  } else if (s === 1) {
    const lv = cy + R * .45 - l * R * .5
    c.fillStyle = '#4a2618'; c.beginPath(); c.moveTo(cx - R, cy + R * .6)
    for (let x = -R; x <= R; x += R / 20) c.lineTo(cx + x, lv + Math.sin(x / R * 5 + l * 8) * R * .05)
    c.lineTo(cx + R, cy + R * .6); c.closePath(); c.fill()
    c.strokeStyle = 'rgba(255,220,170,.35)'; c.beginPath(); c.moveTo(cx - R * .6, lv + R * .06); c.lineTo(cx - R * .1, lv + R * .06); c.stroke()
  } else if (s === 2 || s === 3) {
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
      const x = cx + (k - 1.5) * R * .6 - R * .26, y = cy + (r - 1) * R * .6 - R * .26, n = (r * 4 + k) / 12
      c.beginPath(); c.roundRect(x, y, R * .52, R * .52, R * .08)
      if (s === 3 || n < l) { c.fillStyle = '#4a2618'; c.fill() }
      c.stroke()
      if (s === 3 && rnd(r * 4 + k) < l) { c.fillStyle = 'rgba(245,233,216,.5)'; c.fillRect(x + R * .08, y + R * .08, R * .05, R * .05) }
    }
  } else {
    const k = .6 + .4 * ease(l)
    c.save(); c.translate(cx, cy); c.scale(k, k)
    c.fillStyle = '#F5E9D8'; c.beginPath(); c.roundRect(-R * .75, -R * .45, R * 1.5, R * .9, R * .06); c.fill()
    c.fillStyle = '#C69C6D'; c.fillRect(-R * .06, -R * .45, R * .12, R * .9)
    c.beginPath(); c.arc(0, 0, R * .12, 0, 6.283); c.fill(); c.restore()
  }
}
