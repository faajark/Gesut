import * as THREE from 'three'
import type { MeshShape } from '../types'

const SEG_X = 48
const SEG_Y = 72

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/**
 * Membuat jaring poli (polygon mesh) satu sisi kantong.
 * side = 1 untuk sisi depan (+z), -1 untuk sisi belakang (-z).
 * Tepi (u=+-1 atau v=+-1) berada di z = 0 sehingga dua sisi menyatu menjadi kantong tertutup.
 * UV dipetakan 0..1 pada lebar dan tinggi kantong.
 */
export function createPouchSide(width: number, height: number, shape: MeshShape, side: 1 | -1) {
  const depth = width * shape.depthRatio * (0.4 + 0.6 * shape.bulge)
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let j = 0; j <= SEG_Y; j++) {
    const v = (j / SEG_Y) * 2 - 1
    for (let i = 0; i <= SEG_X; i++) {
      const u = (i / SEG_X) * 2 - 1
      const profile = Math.pow(Math.max(0, 1 - u * u), 0.55) * Math.pow(Math.max(0, 1 - v * v), 0.55)
      const pinch = 1 - shape.topPinch * smoothstep(0.2, 1, v)
      const z = side * (depth / 2) * profile * pinch
      positions.push((u * width) / 2, (v * height) / 2, z)
      uvs.push((u + 1) / 2, (v + 1) / 2)
    }
  }

  const row = SEG_X + 1
  for (let j = 0; j < SEG_Y; j++) {
    for (let i = 0; i < SEG_X; i++) {
      const a = j * row + i
      const b = a + 1
      const c = a + row + 1
      const d = a + row
      if (side === 1) indices.push(a, b, c, a, c, d)
      else indices.push(a, c, b, a, d, c)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
