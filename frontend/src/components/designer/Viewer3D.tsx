import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef } from 'react'
import type * as THREE from 'three'
import { useViewerStore, downscalePng, type CaptureFn } from '../../lib/viewerStore'
import { useDesignStore } from '../../store/designStore'
import { ProductMesh } from '../../models/ProductMesh'

/**
 * Menjembatani objek render Three.js ke store luar, dan menyediakan
 * capture mockup: set kamera tampak depan/belakang, render, ambil PNG.
 */
function ViewerBridge() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const setViewer = useViewerStore((s) => s.setViewer)
  const sceneRef = useRef(scene)
  useEffect(() => {
    sceneRef.current = scene
  }, [scene])

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera & { position: THREE.Vector3 }
    const capture: CaptureFn = async () => {
      const st = useViewerStore.getState()
      const ctrl = st.controls
      const design = useDesignStore.getState()
      // Pandangan, seleksi, dan wireframe dipulihkan setelah capture agar tidak mengganggu pengguna.
      const prevSelected = design.selectedId
      const prevWireframe = design.wireframe
      const prevPosition = cam.position.clone()
      const prevQuaternion = cam.quaternion.clone()
      const prevTarget = ctrl?.target.clone() ?? null

      design.selectElement(null)
      if (prevWireframe) design.setWireframe(false)
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))

      try {
        const result: Record<'front' | 'back', string> = { front: '', back: '' }
        for (const [key, z] of [['front', 6], ['back', -6]] as const) {
          cam.position.set(0, 0.3, z)
          cam.lookAt(0, 0, 0)
          if (ctrl) ctrl.update()
          gl.render(sceneRef.current, cam)
          result[key] = await downscalePng(gl.domElement.toDataURL('image/png'))
        }
        return result
      } finally {
        cam.position.copy(prevPosition)
        cam.quaternion.copy(prevQuaternion)
        if (ctrl && prevTarget) {
          ctrl.target.copy(prevTarget)
          ctrl.update()
        }
        useDesignStore.getState().selectElement(prevSelected)
        if (prevWireframe) useDesignStore.getState().setWireframe(true)
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        gl.render(sceneRef.current, cam)
      }
    }
    setViewer({ gl, camera, controls: (controls as never) ?? null, capture })
  }, [gl, scene, camera, controls, setViewer])
  return null
}

export function Viewer3D() {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 0.3, 6], fov: 40 }}
      dpr={[1, 2]}
      gl={{ preserveDrawingBuffer: true }}
    >
      <color attach="background" args={['#eef2f7']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 4]} intensity={1.2} castShadow />
      <Suspense fallback={null}>
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2} position={[0, 5, -5]} scale={[10, 4, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[-5, 1, 2]} scale={[4, 6, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[5, 1, 2]} scale={[4, 6, 1]} />
          <Lightformer form="rect" intensity={1} position={[0, -3, 3]} scale={[8, 2, 1]} />
        </Environment>
        <ProductMesh />
        <ContactShadows position={[0, -1.6, 0]} opacity={0.35} scale={8} blur={2.5} far={3} />
      </Suspense>
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={3}
        maxDistance={10}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={(Math.PI * 3) / 4}
      />
      <ViewerBridge />
    </Canvas>
  )
}
