// Generates the 3D subject (public/models/me.glb) + studio HDR (public/textures/env.hdr)
// that web/src/scene/Scene.tsx expects:
//   - a stylized holographic "digital being" (fully procedural — no external likeness)
//   - `CameraAction`: baked camera flight driven by scroll
//         frame 0     → hero shot
//         frames 50·k → résumé node k (k = 1…5, matches FOCUS_POINTS)
//         250–350     → works entrance + lateral drift
//   - `ManAction`: idle clip (breathing / sway / gaze) on the shared 24fps timeline
//   - empty `focus-*` anchor objects (auto-focus + DoF targets, per-anchor params)
//
// Run from web/:   node scripts/generate-assets.mjs
// Deterministic: re-runs produce the same scene.

// Node has no FileReader (used by GLTFExporter's binary path) — polyfill it
// on top of Blob.arrayBuffer(). The exporter assigns `reader.onloadend`
// synchronously after readAsArrayBuffer(), so a deferred (microtask) call
// always sees the handler.
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob
        .arrayBuffer()
        .then((ab) => {
          this.result = ab
          this.onloadend?.()
        })
        .catch((err) => this.onerror?.(err))
    }
  }
}

import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { promises as fs } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const webRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT_GLB = join(webRoot, 'public', 'models', 'me.glb')
const OUT_HDR = join(webRoot, 'public', 'textures', 'env.hdr')

// shared constants (must match src/scene/Scene.tsx)
const M = 5
const FPS = 24
const TOTAL_FRAMES = 350 // résumé 250 (5 nodes × 50) + works 100
const NODE_FRAMES = [50, 100, 150, 200, 250]
const FOV = 39

// ---------------------------------------------------------------------------
// Character: an abstract holographic "digital being" — pedestal figure with a
// faceted body, a visored head, two glowing eyes, an orbital ring and a pulsing
// core. Every mesh is procedural, so the repo ships a self-contained subject
// that is nobody's likeness.
// ---------------------------------------------------------------------------
function buildCharacter() {
  const root = new THREE.Group()
  root.name = 'ManRoot'

  const shell = new THREE.MeshStandardMaterial({ color: 0x2b3450, roughness: 0.4, metalness: 0.7 })
  const shell2 = new THREE.MeshStandardMaterial({ color: 0x232c44, roughness: 0.5, metalness: 0.6 })
  const glow = new THREE.MeshStandardMaterial({
    color: 0x20140c, emissive: 0xffb27a, emissiveIntensity: 1.4, roughness: 0.55, metalness: 0.15,
  })
  const coreMat = new THREE.MeshStandardMaterial({ color: 0x140b06, emissive: 0xff9d5c, emissiveIntensity: 2.2, roughness: 0.4 })
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xd9ecff })
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x0d1017, roughness: 0.96, metalness: 0 })

  const body = new THREE.Group()
  body.name = 'body'
  root.add(body)

  // floor disc
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.6, 48), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.name = 'floor'
  body.add(floor)

  // pedestal
  const pedestal1 = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.85, 0.18, 48), shell2)
  pedestal1.position.y = 0.09
  pedestal1.name = 'pedestal1'
  const pedestal2 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.6, 0.55, 48), shell2)
  pedestal2.position.y = 0.43
  pedestal2.name = 'pedestal2'
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.04, 12, 72), glow)
  baseRing.rotation.x = Math.PI / 2
  baseRing.position.y = 0.2
  baseRing.name = 'baseRing'
  body.add(pedestal1, pedestal2, baseRing)

  // torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 0.95, 8, 24), shell)
  torso.position.y = 1.35
  torso.scale.set(0.78, 1, 0.78)
  torso.name = 'torso'
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.08, 12, 48), shell)
  collar.rotation.x = Math.PI / 2
  collar.position.y = 2.0
  collar.name = 'collar'
  // shoulders
  const shoulderL = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 6, 16), shell2)
  shoulderL.position.set(-0.78, 1.85, 0)
  shoulderL.rotation.z = 0.35
  shoulderL.name = 'shoulderL'
  const shoulderR = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 6, 16), shell2)
  shoulderR.position.set(0.78, 1.85, 0)
  shoulderR.rotation.z = -0.35
  shoulderR.name = 'shoulderR'
  const chestRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.035, 10, 48), glow)
  chestRing.rotation.x = Math.PI / 2
  chestRing.position.y = 1.5
  chestRing.scale.set(0.78, 0.78, 0.78)
  chestRing.name = 'chestRing'
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), coreMat)
  core.name = 'core'
  core.position.set(0, 1.35, 0.5)
  body.add(torso, collar, shoulderL, shoulderR, chestRing, core)

  // head
  const head = new THREE.Group()
  head.name = 'head'
  head.position.set(0, 2.55, 0)
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 24), shell)
  skull.scale.set(0.96, 1.02, 0.96)
  skull.name = 'skull'
  const visor = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 10, 40), glow)
  visor.rotation.x = Math.PI / 2 - 0.28
  visor.position.set(0, 0.05, 0.1)
  visor.name = 'visor'
  // eyes — named so Scene.tsx eye-tracking picks them up
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 14), eyeMat)
  eyeL.name = 'eyeL'
  eyeL.position.set(-0.18, 0.1, 0.42)
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 14), eyeMat)
  eyeR.name = 'eyeR'
  eyeR.position.set(0.18, 0.1, 0.42)
  const eyeRingL = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.016, 8, 24), glow)
  eyeRingL.name = 'eyeRingL'
  eyeRingL.position.copy(eyeL.position)
  const eyeRingR = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.016, 8, 24), glow)
  eyeRingR.name = 'eyeRingR'
  eyeRingR.position.copy(eyeR.position)
  head.add(skull, visor, eyeL, eyeR, eyeRingL, eyeRingR)
  body.add(head)

  // orbital ring — signature hologram element
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.03, 10, 72), glow)
  orbit.name = 'orbit'
  orbit.position.set(0, 2.5, 0)
  orbit.rotation.set(1.35, 0, 0.32)
  body.add(orbit)

  // focus anchors (empty objects the camera stops at). Per-anchor DoF params in
  // userData — Scene.tsx multiplies range by the group scale (2.25).
  const anchor = (name, pos, dof) => {
    const o = new THREE.Object3D()
    o.name = name
    o.position.fromArray(pos)
    o.userData = { dofBokeh: dof.bokeh, dofFocusRange: dof.range, dofEnabled: true }
    root.add(o)
    return o
  }
  anchor('focus-0', [0.15, 1.9, 0.2], { bokeh: 7.4, range: 2.0 })
  anchor('focus-1', [-0.1, 2.1, 0.1], { bokeh: 3.4, range: 1.1 })
  anchor('focus-2', [0.2, 1.7, 0.2], { bokeh: 3.4, range: 1.1 })
  anchor('focus-3', [-0.3, 2.6, 0.15], { bokeh: 3.4, range: 1.1 })
  anchor('focus-4', [0.15, 1.1, 0.3], { bokeh: 3.4, range: 1.1 })
  anchor('focus-5', [0.05, 1.9, 0.35], { bokeh: 3.4, range: 1.1 })
  anchor('focus-works', [0, 1.7, 0.35], { bokeh: 4.6, range: 1.4 })

  return { root, body, head, core, eyeL, eyeR, orbit }
}

// ---------------------------------------------------------------------------
// Camera flight — authored in the rig's LOCAL space (character at origin, front
// faces +z). Scene.tsx wraps the glb in a group at [0,0.4,-0.7]·scale 2.25, so
// both the camera keyframes and the character share that transform; the
// relative framing is set purely by these local numbers.
//
// Timeline text sits on the RIGHT → aim slightly right of the subject (look.x>0)
// so it renders on the LEFT. Each résumé node gets a distinct vantage.
// ---------------------------------------------------------------------------
const CAM = {
  keys: [
    // frame, position, lookAt
    [0, [2.4, 3.4, 12.5], [0.5, 2.1, 0]], // hero: elevated, subject center-left
    [50, [-4.6, 2.6, 9.2], [0.7, 2.2, 0]], // node 1: from the left, slightly low
    [100, [3.6, 2.0, 8.4], [0.2, 1.6, 0]], // node 2: from the right, eye level
    [150, [5.0, 1.5, 9.6], [0.0, 1.4, 0]], // node 3: low, dramatic from the right
    [200, [-5.4, 2.1, 8.2], [0.4, 1.9, 0]], // node 4: far left
    [250, [1.4, 2.7, 10.6], [0.2, 1.8, 0]], // node 5 → works handoff, pull back
    [262, [1.7, 2.45, 9.6], [0.1, 1.7, 0]], // works entrance (gallery slides in)
    [270, [2.0, 2.3, 9.0], [0.1, 1.65, 0]],
    [300, [3.2, 2.0, 7.9], [0.5, 1.55, 0]], // lateral drift begins
    [330, [4.2, 1.8, 7.0], [0.9, 1.5, -0.2]],
    [350, [5.0, 1.6, 6.2], [1.3, 1.45, -0.5]], // final hold (pinned)
  ],
}

function buildCameraClip() {
  const cam = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.1, 500)
  cam.name = 'GlCam'
  cam.near = 0.1
  cam.far = 500

  const up = new THREE.Vector3(0, 1, 0)
  const times = []
  const posVals = []
  const quatVals = []
  for (const [f, p, t] of CAM.keys) {
    times.push(f / FPS)
    const pos = new THREE.Vector3().fromArray(p)
    const look = new THREE.Vector3().fromArray(t)
    const m = new THREE.Matrix4().lookAt(pos, look, up)
    const q = new THREE.Quaternion().setFromRotationMatrix(m)
    posVals.push(pos.x, pos.y, pos.z)
    quatVals.push(q.x, q.y, q.z, q.w)
  }
  const clip = new THREE.AnimationClip('CameraAction', times[times.length - 1], [
    new THREE.VectorKeyframeTrack('GlCam.position', times, posVals),
    new THREE.QuaternionKeyframeTrack('GlCam.quaternion', times, quatVals),
  ])
  return { cam, clip }
}

// Idle "life" on the shared 24fps timeline (350 frames ≈ 14.58s).
function buildIdleClip({ body, head, core, eyeL, eyeR, orbit }) {
  const q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'))
  const dur = TOTAL_FRAMES / FPS

  const tracks = [
    // breathing: torso scale pulse (~4s period → 2 cycles over the clip)
    new THREE.VectorKeyframeTrack(
      'body.scale',
      [0, dur * 0.25, dur * 0.5, dur * 0.75, dur],
      [1, 1, 1, 1.03, 1.03, 1.03, 1, 1, 1, 1.03, 1.03, 1.03, 1, 1, 1],
    ),
    // slow body sway
    new THREE.QuaternionKeyframeTrack(
      'body.quaternion',
      [0, dur / 2, dur],
      [...q(0.015, 0.05, 0).toArray(), ...q(0.0, -0.05, 0).toArray(), ...q(0.015, 0.05, 0).toArray()],
    ),
    // head: occasional nod / turn
    new THREE.QuaternionKeyframeTrack(
      'head.quaternion',
      [0, dur * 0.35, dur * 0.65, dur],
      [...q(0.05, 0.09, 0).toArray(), ...q(-0.07, -0.07, 0).toArray(), ...q(0.04, 0.05, 0).toArray(), ...q(0.05, 0.09, 0).toArray()],
    ),
    // core pulse
    new THREE.VectorKeyframeTrack(
      'core.scale',
      [0, dur / 2, dur],
      [1, 1, 1, 1.09, 1.09, 1.09, 1, 1, 1],
    ),
    // orbital ring spin (around its tilted local axis)
    new THREE.QuaternionKeyframeTrack(
      'orbit.quaternion',
      [0, dur / 2, dur],
      [
        ...new THREE.Quaternion().setFromEuler(new THREE.Euler(1.35, 0, 0.32)).toArray(),
        ...new THREE.Quaternion().setFromEuler(new THREE.Euler(1.35, Math.PI, 0.32)).toArray(),
        ...new THREE.Quaternion().setFromEuler(new THREE.Euler(1.35, 2 * Math.PI, 0.32)).toArray(),
      ],
    ),
    // eye micro gaze drift
    new THREE.VectorKeyframeTrack(
      'eyeL.position',
      [0, dur * 0.5, dur],
      [-0.17, 0.1, 0.42, -0.185, 0.094, 0.42, -0.17, 0.1, 0.42],
    ),
    new THREE.VectorKeyframeTrack(
      'eyeR.position',
      [0, dur * 0.5, dur],
      [0.17, 0.1, 0.42, 0.185, 0.094, 0.42, 0.17, 0.1, 0.42],
    ),
  ]
  return new THREE.AnimationClip('ManAction', dur, tracks)
}

// ---------------------------------------------------------------------------
// Studio HDR — hand-rolled Radiance RGBE (unencoded RLE): soft gradient dome
// with one warm key softbox + one cool fill, giving the shell believable
// studio reflections without shipping a licensed HDR.
// ---------------------------------------------------------------------------
function floatToRGBE(r, g, b, out, off) {
  const v = Math.max(r, g, b)
  if (v < 1e-9) {
    out[off] = out[off + 1] = out[off + 2] = out[off + 3] = 0
    return
  }
  let e = Math.ceil(Math.log2(v))
  if (Math.pow(2, e) < v) e++
  const s = Math.pow(2, e) / 256
  out[off] = Math.min(255, Math.round((r / v) * 256 * s))
  out[off + 1] = Math.min(255, Math.round((g / v) * 256 * s))
  out[off + 2] = Math.min(255, Math.round((b / v) * 256 * s))
  out[off + 3] = Math.round(e + 128)
}

async function writeHDR(path) {
  const W = 16
  const H = 128
  const zen = [0.29, 0.39, 0.56] // cool zenith
  const hor = [0.85, 0.72, 0.56] // warm horizon
  const grd = [0.1, 0.09, 0.08]
  const key = [26, 21, 17] // warm key softbox
  const fill = [8, 11, 16] // cool fill
  const hemi = [0.28, 0.3, 0.34]
  const gauss = (v, c, s) => Math.exp(-((v - c) ** 2) / (2 * s * s))
  const angG = (u, c, s) => {
    const d = Math.abs(((u - c + 0.5) % 1) - 0.5)
    return Math.exp(-(d ** 2) / (2 * s * s))
  }

  const data = new Uint8Array(4 * W * H)
  for (let row = 0; row < H; row++) {
    const v = row / (H - 1) // 0 zenith → 1 nadir
    for (let col = 0; col < W; col++) {
      const u = col / W
      let r, g, b
      if (v <= 0.5) {
        const t = v / 0.5
        r = THREE.MathUtils.lerp(zen[0], hor[0], t) * 0.55 + hemi[0]
        g = THREE.MathUtils.lerp(zen[1], hor[1], t) * 0.55 + hemi[1]
        b = THREE.MathUtils.lerp(zen[2], hor[2], t) * 0.55 + hemi[2]
      } else {
        const t = ((v - 0.5) / 0.5) ** 2
        r = THREE.MathUtils.lerp(hor[0], grd[0], t) * 0.55 + hemi[0] * (1 - t) * 0.3
        g = THREE.MathUtils.lerp(hor[1], grd[1], t) * 0.55 + hemi[1] * (1 - t) * 0.3
        b = THREE.MathUtils.lerp(hor[2], grd[2], t) * 0.55 + hemi[2] * (1 - t) * 0.3
      }
      const keyW = gauss(v, 0.28, 0.13) * angG(u, 0.72, 0.055)
      const fillW = gauss(v, 0.34, 0.16) * angG(u, 0.26, 0.075)
      r += key[0] * keyW + fill[0] * fillW
      g += key[1] * keyW + fill[1] * fillW
      b += key[2] * keyW + fill[2] * fillW
      // warm bounce hugging the horizon
      const hb = Math.pow(Math.max(0, 1 - Math.abs(v - 0.5) * 2), 1.6) * 0.5
      r += hb * 0.9
      g += hb * 0.62
      b += hb * 0.35
      const off = (row * W + col) * 4
      floatToRGBE(r, g, b, data, off)
    }
  }

  const headBuf = Buffer.from(
    `#?RADIANCE\n# generated: studio softbox gradient (no third-party assets)\nFORMAT=32-bit_rle_rgbe\n${W} ${H}\n-Y ${H}\n`,
  )
  const parts = [headBuf]
  for (let row = 0; row < H; row++) {
    const rowBytes = Buffer.from(data.buffer, row * W * 4, W * 4)
    parts.push(Buffer.from([2, 2, (W >> 8) & 0xff, W & 0xff]), rowBytes)
  }
  await fs.mkdir(dirname(path), { recursive: true })
  const out = Buffer.concat(parts)
  await fs.writeFile(path, out)
  console.log(`  env.hdr      ${(out.length / 1024).toFixed(1)} KB  (${W}×${H} RGBE, unencoded RLE)`)
}

// ---------------------------------------------------------------------------
// Framing sanity check: project the subject's bounding sphere into each
// keyframe's view and confirm it fits with sensible margins.
// ---------------------------------------------------------------------------
function framingReport(gltf, glbGroupScale, glbGroupPos) {
  const cam = gltf.scene.getObjectByName('GlCam')
  const camAnim = gltf.animations.find((a) => a.name === 'CameraAction')
  const idleAnim = gltf.animations.find((a) => a.name === 'ManAction')
  const mixer = new THREE.AnimationMixer(gltf.scene)
  const act = mixer.clipAction(camAnim)
  const idle = mixer.clipAction(idleAnim)
  act.play()
  idle.play()
  act.paused = true
  idle.paused = true

  // subject world bounds (body only, ignore anchors)
  const body = gltf.scene.getObjectByName('body')
  const box = new THREE.Box3().setFromObject(body)
  const sph = box.getBoundingSphere(new THREE.Sphere())
  // apply the Scene.tsx group transform to get the real world position
  sph.applyMatrix4(
    new THREE.Matrix4()
      .compose(
        new THREE.Vector3().fromArray(glbGroupPos),
        new THREE.Quaternion(),
        new THREE.Vector3().setScalar(glbGroupScale),
      ),
  )

  const vAxis = new THREE.Vector3()
  const right = new THREE.Vector3()
  const fwd = new THREE.Vector3()
  const up = new THREE.Vector3(0, 1, 0)
  const camWorld = new THREE.Vector3()
  const qm = new THREE.Quaternion()
  const sv = new THREE.Vector3()

  const lines = []
  for (const f of [0, 50, 100, 150, 200, 250, 300, 350]) {
    const t = f / FPS
    act.time = Math.min(t, camAnim.duration)
    idle.time = Math.min(t, idleAnim.duration)
    mixer.update(0)
    cam.getWorldPosition(camWorld)
    cam.getWorldQuaternion(qm)
    fwd.set(0, 0, -1).applyQuaternion(qm)
    right.set(1, 0, 0).applyQuaternion(qm)
    const toSph = sph.center.clone().sub(camWorld)
    const dist = toSph.length()
    const toSphN = toSph.clone().normalize()
    const cosToSph = toSphN.dot(fwd)
    const hFov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)))
    const vFov = hFov
    const ang = Math.atan2(sph.radius, dist)
    const fillV = ang / (vFov / 2) // fraction of half-height
    // horizontal centering: + → subject right of frame center
    const latAng = Math.atan2(toSphN.dot(right) / (Math.abs(cosToSph) + 1e-6), 1)
    const lateral = latAng / (hFov / 2)
    lines.push(
      `    f${String(f).padStart(3)}  fillV=${(fillV * 100).toFixed(0).padStart(3)}%  lateral=${(lateral * 100).toFixed(0).padStart(3)}%  dist=${dist.toFixed(1)}`,
    )
    if (fillV > 1.05 || cosToSph < 0.4) lines.push(`      ⚠ subject out of frame or camera behind it`)
  }
  console.log('  camera framing per keyframe (fillV = subject height % of frame half-height, 100% = fills half):')
  console.log(lines.join('\n'))
}

// ---------------------------------------------------------------------------
async function main() {
  console.log('Building 3D subject …')
  const { root, body, head, core, eyeL, eyeR, orbit } = buildCharacter()
  const { cam, clip: camClip } = buildCameraClip()
  const idleClip = buildIdleClip({ body, head, core, eyeL, eyeR, orbit })

  const scene = new THREE.Scene()
  scene.add(root, cam)

  const exporter = new GLTFExporter()
  const glb = await new Promise((res, rej) =>
    exporter.parse(scene, res, (err) => rej(err), { binary: true, animations: [camClip, idleClip] }),
  )
  await fs.mkdir(dirname(OUT_GLB), { recursive: true })
  await fs.writeFile(OUT_GLB, Buffer.from(glb))
  console.log(`  me.glb       ${(Buffer.from(glb).length / 1024).toFixed(0)} KB`)

  console.log('Building studio HDR …')
  await writeHDR(OUT_HDR)

  console.log('Verifying …')
  const glbBuf = await fs.readFile(OUT_GLB)
  // GLTFLoader.parse needs a real ArrayBuffer (not a Buffer/Uint8Array) to take
  // the binary-glTF branch.
  const glbAB = glbBuf.buffer.slice(glbBuf.byteOffset, glbBuf.byteOffset + glbBuf.byteLength)
  const gltf = await new Promise((res, rej) => new GLTFLoader().parse(glbAB, '', res, rej))
  const names = []
  gltf.scene.traverse((o) => names.push(o.name))
  const need = ['GlCam', 'focus-0', 'focus-works', 'eyeL', 'eyeR', 'body', 'head', ...Array.from({ length: M }, (_, i) => `focus-${i + 1}`)]
  for (const n of need) if (!names.includes(n)) throw new Error(`missing node: ${n}`)
  const camAnim = gltf.animations.find((a) => a.name === 'CameraAction')
  const idleAnim = gltf.animations.find((a) => a.name === 'ManAction')
  if (!camAnim || !idleAnim) throw new Error('missing clips')
  const camObj = gltf.scene.getObjectByName('GlCam')
  if (!camObj.isPerspectiveCamera) throw new Error('GlCam not a camera')
  const camDur = camAnim.duration.toFixed(2)
  if (camDur !== (TOTAL_FRAMES / FPS).toFixed(2)) throw new Error(`CameraAction ${camDur}s ≠ ${TOTAL_FRAMES / FPS}s`)

  const dofOk = ['focus-0', 'focus-1', 'focus-works'].every((n) => {
    const o = gltf.scene.getObjectByName(n)
    return o && o.userData && o.userData.dofBokeh !== undefined
  })
  if (!dofOk) throw new Error('per-anchor DoF userData lost in export')

  // Group transform that Scene.tsx applies (must match Scene.tsx constants)
  const GROUP_SCALE = 2.25
  const GROUP_POS = [0, 0.4, -0.7]
  framingReport(gltf, GROUP_SCALE, GROUP_POS)

  const hdrTex = new RGBELoader().parse(await fs.readFile(OUT_HDR))
  if (!hdrTex || hdrTex.image.width !== 16) throw new Error('env.hdr failed RGBELoader.parse')

  console.log('  OK — me.glb + env.hdr verified (nodes, clips, DoF userData, HDR all round-trip)')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
