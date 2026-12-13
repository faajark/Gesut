import { useGLTF } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { modelSrc } from '../lib/config'
import {
  drawSide,
  getBounds,
  imageCache,
  pickElement,
  pxToElementPos,
  type ElementContent,
  type HitZone,
  type Point,
} from '../lib/frontTexture'
import { createPouchSide } from '../lib/pouchGeometry'
import { getActiveSize } from '../lib/price'
import { PRODUCTS } from '../lib/products'
import { useDesignStore } from '../store/designStore'
import type { ElementSide, LogoElement, TextElement } from '../types'

const TEXTURE_WIDTH = 1024
/** Tinggi produk di dunia 3D (unit) */
const WORLD_HEIGHT = 3
const CLICK_MOVE_TOLERANCE = 5
const MIN_SCALE = 0.05
const MAX_SCALE = 1

function markTextureDirty(texture: THREE.Texture) {
  texture.needsUpdate = true
}

function setCursor(el: HTMLElement, value: string) {
  el.style.cursor = value
}

function disableTouchScroll(el: HTMLElement) {
  el.style.touchAction = 'none'
}

function cursorFor(zone: HitZone | null) {
  if (zone === 'rotate') return 'grab'
  if (zone === 'corner') return 'nwse-resize'
  if (zone === 'body') return 'move'
  return ''
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

function sideContent(side: ElementSide): ElementContent {
  const s = useDesignStore.getState()
  return {
    logos: s.logos.filter((l) => l.side === side),
    texts: s.texts.filter((t) => t.side === side),
  }
}

function findElement(id: string | null): LogoElement | TextElement | null {
  if (!id) return null
  const s = useDesignStore.getState()
  return s.logos.find((l) => l.id === id) ?? s.texts.find((t) => t.id === id) ?? null
}

/** Muat gambar semua logo aktif ke imageCache; bersihkan cache saat logo dihapus. */
function useLogoImages() {
  const logos = useDesignStore((s) => s.logos)
  useEffect(() => {
    const live = new Set(logos.map((l) => l.id))
    for (const [id] of imageCache) {
      if (!live.has(id)) imageCache.delete(id)
    }
    for (const logo of logos) {
      if (imageCache.has(logo.id)) continue
      const img = new Image()
      img.onload = () => imageCache.set(logo.id, img)
      img.src = logo.url
    }
  }, [logos])
}

interface DragState {
  pointerId: number
  elementId: string
  side: ElementSide
  zone: HitZone
  center: Point
  offset: Point
  scale0: number
  dist0: number
}

function isDescendant(child: THREE.Object3D, parent: THREE.Object3D | null): boolean {
  if (!parent) return false
  let curr = child.parent
  while (curr) {
    if (curr === parent) return true
    curr = curr.parent
  }
  return false
}

interface BlenderModelProps {
  url: string
  width: number
  height: number
  frontRef: React.RefObject<THREE.Mesh | null>
  backRef: React.RefObject<THREE.Mesh | null>
  frontTexture: THREE.Texture
  backTexture: THREE.Texture
  roughness: number
  clearcoat: number
  wireframe: boolean
}

/**
 * Mengonversi scene GLTF/GLB dari Blender menjadi dua BufferGeometry (sisi depan & belakang)
 * yang terpusat di (0,0,0), berskala sesuai ukuran produk (width x height), dan memiliki
 * pemetaan UV planar 0..1 agar logo/teks dapat digeser, diubah ukurannya, dan diputar.
 */
function buildGlbSides(scene: THREE.Object3D, width: number, height: number) {
  scene.updateMatrixWorld(true)
  const vx: number[] = []
  const vy: number[] = []
  const vz: number[] = []
  const nx: number[] = []
  const ny: number[] = []
  const nz: number[] = []
  const tris: number[] = []
  const vTmp = new THREE.Vector3()
  const nTmp = new THREE.Vector3()

  scene.traverse((child) => {
    const mesh = child as THREE.Mesh & {
      isSkinnedMesh?: boolean
      skeleton?: THREE.Skeleton
      applyBoneTransform?: (index: number, target: THREE.Vector3) => THREE.Vector3
    }
    if (!mesh.isMesh || !mesh.geometry) return
    if (mesh.isSkinnedMesh && mesh.skeleton) mesh.skeleton.update()
    const geo = mesh.geometry
    const pos = geo.attributes.position
    const norm = geo.attributes.normal
    if (!pos) return
    const nm = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld)
    const base = vx.length

    for (let i = 0; i < pos.count; i++) {
      vTmp.fromBufferAttribute(pos, i)
      if (mesh.isSkinnedMesh && mesh.applyBoneTransform) mesh.applyBoneTransform(i, vTmp)
      vTmp.applyMatrix4(mesh.matrixWorld)
      vx.push(vTmp.x)
      vy.push(vTmp.y)
      vz.push(vTmp.z)

      if (norm) {
        nTmp.fromBufferAttribute(norm, i).applyMatrix3(nm).normalize()
        nx.push(nTmp.x)
        ny.push(nTmp.y)
        nz.push(nTmp.z)
      } else {
        nx.push(0)
        ny.push(0)
        nz.push(1)
      }
    }

    const idx = geo.index
    const count = idx ? idx.count : pos.count
    for (let i = 0; i < count; i += 3) {
      const a = base + (idx ? idx.getX(i) : i)
      const b = base + (idx ? idx.getX(i + 1) : i + 1)
      const c = base + (idx ? idx.getX(i + 2) : i + 2)
      tris.push(a, b, c)
    }
  })

  const vCount = vx.length
  let sumAbsNx = 0
  let sumAbsNz = 0
  for (let i = 0; i < vCount; i++) {
    sumAbsNx += Math.abs(nx[i])
    sumAbsNz += Math.abs(nz[i])
  }
  // Bila permukaan kantong menghadap sumbu X (bukan Z), putar 90 derajat pada sumbu Y
  if (sumAbsNx > sumAbsNz * 1.1) {
    for (let i = 0; i < vCount; i++) {
      const x = vx[i]
      vx[i] = vz[i]
      vz[i] = -x
      const nxi = nx[i]
      nx[i] = nz[i]
      nz[i] = -nxi
    }
  }

  // Bila model memiliki objek duplikat terpisah di sampingnya, ambil bagian utama yang terdekat ke pusat
  const triCount = tris.length / 3
  const triCx = new Float32Array(triCount)
  const sortedX = new Float32Array(triCount)
  for (let t = 0; t < triCount; t++) {
    const cx = (vx[tris[t * 3]] + vx[tris[t * 3 + 1]] + vx[tris[t * 3 + 2]]) / 3
    triCx[t] = cx
    sortedX[t] = cx
  }
  sortedX.sort()
  const totalSpanX = sortedX[triCount - 1] - sortedX[0]
  let maxGap = 0
  let splitX: number | null = null
  for (let i = 1; i < triCount; i++) {
    const gap = sortedX[i] - sortedX[i - 1]
    if (gap > maxGap) {
      maxGap = gap
      splitX = (sortedX[i] + sortedX[i - 1]) / 2
    }
  }

  let keepLeft: boolean | null = null
  if (splitX !== null && maxGap > totalSpanX * 0.1) {
    let leftSum = 0
    let leftN = 0
    let rightSum = 0
    let rightN = 0
    for (let t = 0; t < triCount; t++) {
      if (triCx[t] < splitX) {
        leftSum += triCx[t]
        leftN++
      } else {
        rightSum += triCx[t]
        rightN++
      }
    }
    keepLeft = Math.abs(leftSum / Math.max(leftN, 1)) <= Math.abs(rightSum / Math.max(rightN, 1))
  }

  const usedVert = new Uint8Array(vCount)
  const activeTris: number[] = []
  for (let t = 0; t < triCount; t++) {
    if (keepLeft !== null && splitX !== null && (triCx[t] < splitX) !== keepLeft) continue
    const a = tris[t * 3]
    const b = tris[t * 3 + 1]
    const c = tris[t * 3 + 2]
    usedVert[a] = 1
    usedVert[b] = 1
    usedVert[c] = 1
    activeTris.push(a, b, c)
  }

  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity
  for (let i = 0; i < vCount; i++) {
    if (!usedVert[i]) continue
    if (vx[i] < minX) minX = vx[i]
    if (vx[i] > maxX) maxX = vx[i]
    if (vy[i] < minY) minY = vy[i]
    if (vy[i] > maxY) maxY = vy[i]
    if (vz[i] < minZ) minZ = vz[i]
    if (vz[i] > maxZ) maxZ = vz[i]
  }

  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  const cz = (minZ + maxZ) / 2
  const sx = width / Math.max(maxX - minX, 1e-5)
  const sy = height / Math.max(maxY - minY, 1e-5)
  const sz = (sx + sy) / 2

  const positions = new Float32Array(vCount * 3)
  const normals = new Float32Array(vCount * 3)
  const uvs = new Float32Array(vCount * 2)

  for (let i = 0; i < vCount; i++) {
    const px = (vx[i] - cx) * sx
    const py = (vy[i] - cy) * sy
    const pz = (vz[i] - cz) * sz
    positions[i * 3] = px
    positions[i * 3 + 1] = py
    positions[i * 3 + 2] = pz

    const nxi = nx[i] / sx
    const nyi = ny[i] / sy
    const nzi = nz[i] / sz
    const len = Math.hypot(nxi, nyi, nzi) || 1
    normals[i * 3] = nxi / len
    normals[i * 3 + 1] = nyi / len
    normals[i * 3 + 2] = nzi / len

    uvs[i * 2] = px / width + 0.5
    uvs[i * 2 + 1] = py / height + 0.5
  }

  const frontIndices: number[] = []
  const backIndices: number[] = []
  for (let i = 0; i < activeTris.length; i += 3) {
    const a = activeTris[i]
    const b = activeTris[i + 1]
    const c = activeTris[i + 2]
    const triZ = (positions[a * 3 + 2] + positions[b * 3 + 2] + positions[c * 3 + 2]) / 3
    const triNz = (normals[a * 3 + 2] + normals[b * 3 + 2] + normals[c * 3 + 2]) / 3
    const isFront = Math.abs(triNz) > 0.15 ? triNz >= 0 : triZ >= 0
    if (isFront) frontIndices.push(a, b, c)
    else backIndices.push(a, b, c)
  }

  const posAttr = new THREE.Float32BufferAttribute(positions, 3)
  const normAttr = new THREE.Float32BufferAttribute(normals, 3)
  const uvAttr = new THREE.Float32BufferAttribute(uvs, 2)

  const front = new THREE.BufferGeometry()
  front.setAttribute('position', posAttr)
  front.setAttribute('normal', normAttr)
  front.setAttribute('uv', uvAttr)
  front.setIndex(frontIndices)

  const back = new THREE.BufferGeometry()
  back.setAttribute('position', posAttr)
  back.setAttribute('normal', normAttr)
  back.setAttribute('uv', uvAttr)
  back.setIndex(backIndices)

  return { front, back }
}

function BlenderModel({
  url,
  width,
  height,
  frontRef,
  backRef,
  frontTexture,
  backTexture,
  roughness,
  clearcoat,
  wireframe,
}: BlenderModelProps) {
  const { scene } = useGLTF(url)

  const sides = useMemo(() => buildGlbSides(scene, width, height), [scene, width, height])
  useEffect(
    () => () => {
      sides.front.dispose()
      sides.back.dispose()
    },
    [sides],
  )

  return (
    <>
      <mesh ref={frontRef} geometry={sides.front} castShadow>
        <meshPhysicalMaterial
          map={frontTexture}
          roughness={roughness}
          clearcoat={clearcoat}
          clearcoatRoughness={0.2}
          wireframe={wireframe}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={backRef} geometry={sides.back} castShadow>
        <meshPhysicalMaterial
          map={backTexture}
          roughness={roughness}
          clearcoat={clearcoat}
          clearcoatRoughness={0.2}
          wireframe={wireframe}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  )
}

export function ProductMesh() {
  const productType = useDesignStore((s) => s.productType)
  const color = useDesignStore((s) => s.color)
  const unitMode = useDesignStore((s) => s.unitMode)
  const sizeId = useDesignStore((s) => s.sizeId)
  const logos = useDesignStore((s) => s.logos)
  const texts = useDesignStore((s) => s.texts)
  const selectedId = useDesignStore((s) => s.selectedId)
  const wireframe = useDesignStore((s) => s.wireframe)

  useLogoImages()

  const gl = useThree((s) => s.gl)
  const camera = useThree((s) => s.camera)
  const frontRef = useRef<THREE.Mesh>(null)
  const backRef = useRef<THREE.Mesh>(null)

  const product = PRODUCTS[productType]
  const size = getActiveSize(product, unitMode, sizeId)

  const [customModelUrl, setCustomModelUrl] = useState<string | null>(null)

  // Cek apakah berkas 3D dari Blender sudah ditaruh di codebase (public/models atau /api/models)
  useEffect(() => {
    let active = true
    const targetUrl = modelSrc(product.modelFile)
    if (!targetUrl) {
      setCustomModelUrl(null)
      return
    }

    fetch(targetUrl, { method: 'HEAD' })
      .then((res) => {
        if (!active) return
        const ct = (res.headers.get('content-type') || '').toLowerCase()
        // File dianggap sah bila status 200 dan bukan HTML (Vite mengembalikan index.html bila 404)
        if (res.ok && !ct.includes('text/html')) {
          setCustomModelUrl(targetUrl)
        } else {
          setCustomModelUrl(null)
        }
      })
      .catch(() => {
        if (active) setCustomModelUrl(null)
      })

    return () => {
      active = false
    }
  }, [product.modelFile])

  const scale = WORLD_HEIGHT / size.h
  const width = size.w * scale
  const height = size.h * scale

  const front = useMemo(() => createPouchSide(width, height, product.shape, 1), [width, height, product.shape])
  const back = useMemo(() => createPouchSide(width, height, product.shape, -1), [width, height, product.shape])
  useEffect(() => () => front.dispose(), [front])
  useEffect(() => () => back.dispose(), [back])

  const canvasHeight = Math.round((TEXTURE_WIDTH * size.h) / size.w)
  const frontTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = TEXTURE_WIDTH
    canvas.height = canvasHeight
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return texture
  }, [canvasHeight])
  const backTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = TEXTURE_WIDTH
    canvas.height = canvasHeight
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return texture
  }, [canvasHeight])
  useEffect(() => () => frontTexture.dispose(), [frontTexture])
  useEffect(() => () => backTexture.dispose(), [backTexture])

  const selected = selectedId ? findElement(selectedId) : null
  const selectedSide = selected?.side ?? null

  useEffect(() => {
    const frontCanvas = frontTexture.image as HTMLCanvasElement
    drawSide(frontCanvas, {
      background: color,
      logos: logos.filter((l) => l.side === 'front'),
      texts: texts.filter((t) => t.side === 'front'),
      selectedId: selectedSide === 'front' ? selectedId : null,
    })
    markTextureDirty(frontTexture)
    const backCanvas = backTexture.image as HTMLCanvasElement
    drawSide(backCanvas, {
      background: color,
      logos: logos.filter((l) => l.side === 'back'),
      texts: texts.filter((t) => t.side === 'back'),
      selectedId: selectedSide === 'back' ? selectedId : null,
      mirrored: true,
    })
    markTextureDirty(backTexture)
  }, [frontTexture, backTexture, color, logos, texts, selectedId, selectedSide])

  // Interaksi langsung: geser, ubah ukuran, dan putar elemen di permukaan mockup.
  useEffect(() => {
    const dom = gl.domElement
    const W = (frontTexture.image as HTMLCanvasElement).width
    const H = (frontTexture.image as HTMLCanvasElement).height
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
    const hit = new THREE.Vector3()

    let drag: DragState | null = null
    let pendingClick: { id: number; x: number; y: number } | null = null
    let latest: { x: number; y: number; shift: boolean } | null = null
    let raf = 0

    const aim = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect()
      ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
      raycaster.setFromCamera(ndc, camera)
    }

    /**
     * Titik pada tekstur sisi yang tepat di bawah pointer.
     * Mengembalikan sisi dan koordinat piksel dalam tekstur sisi itu.
     */
    const surfacePoint = (clientX: number, clientY: number): { side: ElementSide; p: Point } | null => {
      const f = frontRef.current
      const b = backRef.current
      const targets = [f, b].filter((m): m is THREE.Mesh => m !== null)
      if (targets.length === 0) return null
      aim(clientX, clientY)
      const first = raycaster.intersectObjects(targets, true)[0]
      if (!first || !first.uv) return null
      const isFront = f !== null && (first.object === f || isDescendant(first.object, f))
      const side: ElementSide = isFront ? 'front' : 'back'
      return { side, p: { x: first.uv.x * W, y: (1 - first.uv.y) * H } }
    }

    /** Seperti surfacePoint, tetapi memakai bidang z=0 bila pointer keluar dari model (agar drag tetap jalan). */
    const dragPoint = (clientX: number, clientY: number, side: ElementSide): Point | null => {
      const onSurface = surfacePoint(clientX, clientY)
      if (onSurface && onSurface.side === side) return onSurface.p
      aim(clientX, clientY)
      if (!raycaster.ray.intersectPlane(plane, hit)) return null
      return { x: (hit.x / width + 0.5) * W, y: (0.5 - hit.y / height) * H }
    }

    const applyDrag = () => {
      raf = 0
      if (!drag || !latest) return
      const p = dragPoint(latest.x, latest.y, drag.side)
      if (!p) return
      const { updateElementTransform } = useDesignStore.getState()
      const el = findElement(drag.elementId)
      if (!el) return

      if (drag.zone === 'body') {
        const pos = pxToElementPos({ x: p.x - drag.offset.x, y: p.y - drag.offset.y }, W, H)
        updateElementTransform(drag.elementId, { x: clamp(pos.x, -1, 1), y: clamp(pos.y, -1, 1) })
      } else if (drag.zone === 'corner') {
        const dist = Math.hypot(p.x - drag.center.x, p.y - drag.center.y)
        const next = drag.scale0 * (dist / Math.max(drag.dist0, 1))
        updateElementTransform(drag.elementId, { scale: clamp(next, MIN_SCALE, MAX_SCALE) })
      } else {
        let deg = (Math.atan2(p.y - drag.center.y, p.x - drag.center.x) * 180) / Math.PI + 90
        if (latest.shift) deg = Math.round(deg / 15) * 15
        deg = ((((deg + 180) % 360) + 360) % 360) - 180
        updateElementTransform(drag.elementId, { rotation: deg })
      }
    }

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      const hitSide = surfacePoint(e.clientX, e.clientY)
      const state = useDesignStore.getState()
      const picked = hitSide ? pickElement(hitSide.p, sideContent(hitSide.side), state.selectedId, W, H) : null
      if (!hitSide || !picked) {
        pendingClick = { id: e.pointerId, x: e.clientX, y: e.clientY }
        return
      }

      const bounds = getBounds(picked.element, W, H)
      if (!bounds) return
      e.stopImmediatePropagation()
      state.selectElement(picked.element.id)

      const center = { x: bounds.cx, y: bounds.cy }
      drag = {
        pointerId: e.pointerId,
        elementId: picked.element.id,
        side: hitSide.side,
        zone: picked.zone,
        center,
        offset: { x: hitSide.p.x - center.x, y: hitSide.p.y - center.y },
        scale0: picked.element.transform.scale,
        dist0: Math.hypot(hitSide.p.x - center.x, hitSide.p.y - center.y),
      }
      dom.setPointerCapture(e.pointerId)
      setCursor(dom, picked.zone === 'body' ? 'move' : picked.zone === 'rotate' ? 'grabbing' : 'nwse-resize')
    }

    const onMove = (e: PointerEvent) => {
      if (drag && e.pointerId === drag.pointerId) {
        e.stopImmediatePropagation()
        latest = { x: e.clientX, y: e.clientY, shift: e.shiftKey }
        if (!raf) raf = requestAnimationFrame(applyDrag)
        return
      }
      if (pendingClick && Math.hypot(e.clientX - pendingClick.x, e.clientY - pendingClick.y) > CLICK_MOVE_TOLERANCE) {
        pendingClick = null
      }
      if (e.buttons !== 0) return
      const hitSide = surfacePoint(e.clientX, e.clientY)
      const picked = hitSide
        ? pickElement(hitSide.p, sideContent(hitSide.side), useDesignStore.getState().selectedId, W, H)
        : null
      setCursor(dom, cursorFor(picked?.zone ?? null))
    }

    const finish = (e: PointerEvent, cancelled: boolean) => {
      if (drag && e.pointerId === drag.pointerId) {
        e.stopImmediatePropagation()
        if (raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
        latest = { x: e.clientX, y: e.clientY, shift: e.shiftKey }
        if (!cancelled) applyDrag()
        if (dom.hasPointerCapture(e.pointerId)) dom.releasePointerCapture(e.pointerId)
        drag = null
        latest = null
        setCursor(dom, '')
        return
      }
      if (!cancelled && pendingClick && pendingClick.id === e.pointerId) {
        useDesignStore.getState().selectElement(null)
      }
      pendingClick = null
    }
    const onUp = (e: PointerEvent) => finish(e, false)
    const onCancel = (e: PointerEvent) => finish(e, true)

    disableTouchScroll(dom)
    dom.addEventListener('pointerdown', onDown, true)
    dom.addEventListener('pointermove', onMove, true)
    dom.addEventListener('pointerup', onUp, true)
    dom.addEventListener('pointercancel', onCancel, true)
    return () => {
      dom.removeEventListener('pointerdown', onDown, true)
      dom.removeEventListener('pointermove', onMove, true)
      dom.removeEventListener('pointerup', onUp, true)
      dom.removeEventListener('pointercancel', onCancel, true)
      if (raf) cancelAnimationFrame(raf)
      setCursor(dom, '')
    }
  }, [gl, camera, frontTexture, width, height])

  const { roughness, clearcoat } = product.shape

  return (
    <group>
      {customModelUrl ? (
        <BlenderModel
          url={customModelUrl}
          width={width}
          height={height}
          frontRef={frontRef}
          backRef={backRef}
          frontTexture={frontTexture}
          backTexture={backTexture}
          roughness={roughness}
          clearcoat={clearcoat}
          wireframe={wireframe}
        />
      ) : (
        <>
          <mesh ref={frontRef} geometry={front} castShadow>
            <meshPhysicalMaterial
              map={frontTexture}
              roughness={roughness}
              clearcoat={clearcoat}
              clearcoatRoughness={0.2}
              wireframe={wireframe}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh ref={backRef} geometry={back} castShadow>
            <meshPhysicalMaterial
              map={backTexture}
              roughness={roughness}
              clearcoat={clearcoat}
              clearcoatRoughness={0.2}
              wireframe={wireframe}
              side={THREE.DoubleSide}
            />
          </mesh>
        </>
      )}
    </group>
  )
}
