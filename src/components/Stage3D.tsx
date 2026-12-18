import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { progress } from '../progress'

// Lightweight depth layer: warm lighting, floating chocolate shards and golden dust. No heavy models.
export default function Stage3D() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const mobile = innerWidth < 768
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !mobile, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2))
    const scene = new THREE.Scene()
    const cam = new THREE.PerspectiveCamera(40, 1, .1, 60); cam.position.z = 10
    scene.add(new THREE.AmbientLight(0xf5e9d8, .6))
    const key = new THREE.DirectionalLight(0xffdcae, 2.4); key.position.set(3, 5, 6); scene.add(key)
    const rim = new THREE.PointLight(0xc69c6d, 60, 25); rim.position.set(-5, -2, 3); scene.add(rim)

    const n = mobile ? 10 : 22
    const shards = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, .62, .22),
      new THREE.MeshStandardMaterial({ color: 0x4a2618, roughness: .32, metalness: .15 }), n)
    const data = Array.from({ length: n }, () => ({
      x: (Math.random() - .5) * 14, y: (Math.random() - .5) * 9, z: -3 + Math.random() * 5,
      s: .18 + Math.random() * .32, rx: Math.random() * 6, ry: Math.random() * 6, v: .2 + Math.random() * .5, p: Math.random() * 6,
    }))
    scene.add(shards)

    const pn = mobile ? 70 : 160, pos = new Float32Array(pn * 3)
    for (let i = 0; i < pn; i++) { pos[i * 3] = (Math.random() - .5) * 16; pos[i * 3 + 1] = (Math.random() - .5) * 10; pos[i * 3 + 2] = Math.random() * 6 - 3 }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const sc = document.createElement('canvas'); sc.width = sc.height = 64
    const g = sc.getContext('2d')!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    gr.addColorStop(0, 'rgba(255,225,170,1)'); gr.addColorStop(1, 'rgba(198,156,109,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64)
    const tex = new THREE.CanvasTexture(sc)
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, size: .22, transparent: true, opacity: .8, depthWrite: false }))
    scene.add(pts)

    const resize = () => { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix() }
    resize(); addEventListener('resize', resize)
    const move = (e: PointerEvent) => { progress.mx = (e.clientX / innerWidth) * 2 - 1; progress.my = (e.clientY / innerHeight) * 2 - 1 }
    addEventListener('pointermove', move)

    const dummy = new THREE.Object3D(), clock = new THREE.Clock()
    const wrap = (v: number, r: number) => ((((v + r) % (2 * r)) + 2 * r) % (2 * r)) - r
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (document.hidden) return
      const t = reduce ? 0 : clock.getElapsedTime(), lift = progress.scroll * 14
      cam.position.x += (progress.mx * .7 - cam.position.x) * .04
      cam.position.y += (-progress.my * .4 - cam.position.y) * .04
      cam.lookAt(0, 0, 0)
      data.forEach((d, i) => {
        dummy.position.set(d.x + Math.sin(t * d.v + d.p) * .4, wrap(d.y + lift * (.5 + d.z * .08) + Math.cos(t * d.v * .8 + d.p) * .5, 5), d.z)
        dummy.rotation.set(d.rx + t * d.v, d.ry + t * d.v * .7, 0)
        dummy.scale.setScalar(d.s); dummy.updateMatrix(); shards.setMatrixAt(i, dummy.matrix)
      })
      shards.instanceMatrix.needsUpdate = true
      pts.rotation.y = t * .03; pts.position.y = (lift * .25) % 2
      canvas.style.opacity = String(progress.fx)
      renderer.render(scene, cam)
    }
    tick()
    return () => {
      cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', move)
      shards.geometry.dispose(); (shards.material as THREE.Material).dispose(); geo.dispose(); tex.dispose(); renderer.dispose()
    }
  }, [])
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-[15] h-full w-full" />
}
