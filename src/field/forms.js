import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { sheets, artwork } from './artwork'
import { order } from './story'
import { serviceExplorerContent } from '../data/serviceExplorer'

const { sin, cos, PI } = Math
const tau = 2 * PI
const V = T.Vector3
const spin = (x = 0, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z))
const cell = (x, y, z, w, h, d, q, tint = 0) => ({ pos: new V(x, y, z), size: new V(w, h, d), q, tint })
const paths = [
  (t) =>
    new V((1.47 * (sin(t) + 2 * sin(2 * t))) / 2, (1.47 * (cos(t) - 2 * cos(2 * t))) / 2, -0.93 * sin(3 * t)),
  (t) => new V(1.82 * cos(t), 1.82 * sin(t), 0.37 * sin(4 * t)),
  (t) => new V(2.05 * sin(t), 1.08 * sin(2 * t), 1.04 * cos(t)),
]

function ribbon(index, count) {
  const curve = new T.CatmullRomCurve3(
    Array.from({ length: 192 }, (_, i) => paths[index]((tau * i) / 192)),
    true,
  )
  const frames = curve.computeFrenetFrames(count, true)
  const m = new T.Matrix4()
  return Array.from({ length: count }, (_, i) => {
    const u = i / count,
      t = u * tau
    const v = curve.getPointAt(u)
    const q = new T.Quaternion().setFromRotationMatrix(
      m.makeBasis(frames.normals[i], frames.binormals[i], frames.tangents[i]),
    )
    q.multiply(spin(0, 0, index === 1 ? 2 * t : t * 1.5 + 0.35))
    const a = index === 1 ? 2.05 : 1.52 + 0.18 * cos(3 * t)
    return cell(
      v.x,
      v.y,
      v.z,
      a,
      index === 1 ? 0.82 : 1.04,
      (curve.getLength() / count) * 0.68,
      q,
      0.5 + 0.5 * cos(3 * t + 0.7),
    )
  })
}

const sequenceAngle = {
  top: 0,
  work: 1.48,
  reel: -0.48,
  partners: 0.9,
  services: 2.4,
  builds: -2.1,
  'how-we-work': 0.7,
  faq: 1.78,
  contact: 1.4,
}
const smooth = (t) => {
  t = T.MathUtils.clamp(t, 0, 1)
  return t * t * (3 - 2 * t)
}
const mix = (a, b, t) => a + (b - a) * t

// One row of a solid. Adjacent rows meet edge to edge in the finished object.
// These texture coordinates belong to the metal itself, including while it's turning.
function strip(row, n, pos, w, h, d, q, rect, key, tint = 0.35, radius = 0.095) {
  const v = (row + 0.5) / n
  const point = new V(0, (0.5 - v) * h, 0).applyQuaternion(q).add(pos)
  return { ...cell(point.x, point.y, point.z, w, h / n, d, q, tint), key, rect, v, rows: n, h, radius }
}
function panel(k, i, n, x, y, z, w, h, d, q, rect, tint, radius) {
  return strip(i, n, new V(x, y, z), w, h, d, q, rect, k, tint, radius)
}

const characters = [
  ['01110', '11011', '00011', '00110', '00100', '00000', '00100'],
  ['00100', '01100', '00100', '00100', '00100', '00100', '11111'],
  ['01110', '11011', '00011', '00110', '01100', '11000', '11111'],
  ['11110', '00011', '00011', '01110', '00011', '00011', '11110'],
  ['00011', '00111', '01111', '11011', '11111', '00011', '00011'],
  ['11111', '11000', '11000', '11110', '00011', '00011', '11110'],
  ['01110', '11000', '11000', '11110', '11011', '11011', '01110'],
].map((rows) => rows.flatMap((row, y) => [...row].flatMap((c, x) => (c === '1' ? [[x, y]] : []))))

// Allocate every blade to a panel, even for groups that don't divide the count evenly.
function partition(i, n, m) {
  const group = Math.floor((i * m) / n)
  const start = Math.ceil((group * n) / m)
  return [group, i - start, Math.ceil(((group + 1) * n) / m) - start]
}
function layout(kind, count, state) {
  const { tier, service, category, faq, assembly, language } = state
  const len = serviceExplorerContent[language].categories[order[category]].packages.length
  const rtl = language === 'ar' ? -1 : 1
  const targets = []
  for (let i = 0; i < count; i++) {
    let item
    if (kind === 'work') {
      const [k, j, n] = partition(i, count, 3)
      const q = spin(0.09, -0.25, (k - 1) * -0.084)
      item = panel(
        0,
        j,
        n,
        (k - 1) * -0.21,
        (k - 1) * -0.13,
        (k - 1) * 0.34,
        5.24,
        3.46,
        0.22,
        q,
        k === 2 ? sheets.project : null,
        k === 1 ? 0.95 : 0.22,
        0.12,
      )
    } else if (kind === 'reel') {
      const [k, j, n] = partition(i, count, 3)
      const side = (k - 1) * rtl
      item = panel(
        k,
        j,
        n,
        side * 1.99,
        -0.12 * Math.abs(side),
        0.55 - Math.abs(side) * 1.04,
        2.03,
        4.36,
        0.21,
        spin(0.07, -side * 0.55, side * -0.075),
        sheets.phones[k],
        0.17,
        0.185,
      )
    } else if (kind === 'partners') {
      const [k, j, n] = partition(i, count, sheets.partners.length)
      const active = k === state.partner
      const step = k - 1
      const q = spin(0.23, rtl * (active ? -0.13 : -0.39), rtl * (0.095 - step * 0.078))
      item = panel(
        k,
        j,
        n,
        rtl * (step * 0.69 + (active ? -0.23 : 0)),
        -step * 1.79,
        active ? 0.69 : -0.24,
        4.02,
        1.67,
        0.33,
        q,
        sheets.partners[k],
        active ? 1 : 0.34,
        0.18,
      )
    } else if (kind === 'services') {
      const [k, j, n] = partition(i, count, 6)
      const selected = k === service
      const q = spin(0.46, -0.32, 0.13)
      const pos = new V(
        ((k % 3) - 1) * 1.79 * rtl,
        k < 3 ? 0.91 : -0.91,
        selected ? -0.17 : 0,
      ).applyQuaternion(q)
      item = strip(j, n, pos, 1.69, 1.69, 0.73, q, sheets.keys[k], k, selected ? 1 : 0.27, 0.185)
    } else if (kind === 'builds') {
      const [k, j, n] = partition(i, count, len)
      const q = spin(0.26, -0.245, 0.066)
      const pos = new V(0, ((len - 1) * 0.5 - k) * 1.22, k === tier ? 0.55 : -0.13).applyQuaternion(q)
      item = strip(j, n, pos, 5.32, 0.94, 0.49, q, sheets.packages[k], k, k === tier ? 1 : 0.13, 0.108)
    } else if (kind === 'how-we-work') {
      const [k, j, n] = partition(i, count, 4)
      const u = assembly * 0.5
      const q = spin(0.38 - u * 0.29, -1.02 + u * 1.24, -0.15 + u * 0.21)
      const pos = new V(0, (k - 1.5) * 0.13 * (1 - u), (k - 1.5) * (1.62 - u * 1.39)).applyQuaternion(q)
      item = strip(j, n, pos, 2.28, 4.95, 0.214, q, sheets.build[k], k === 1 ? 0.9 : 0.2, 0.17)
    } else if (kind === 'faq') {
      const dots = characters[faq] || characters[0]
      const [k, j, n] = partition(i, count, dots.length)
      const [col, row] = dots[k]
      const q = spin(0.23, -0.3, -0.075)
      const pos = new V((col - 2) * 0.76, (3 - row) * 0.755, (j - (n - 1) * 0.5) * 0.127).applyQuaternion(q)
      item = cell(pos.x, pos.y, pos.z, 0.63, 0.63, 0.104, q, 0.46 + 0.45 * cos(k * 0.7))
    } else if (kind === 'contact') {
      const [k, j, n] = partition(i, count, 4)
      const q = spin(0.14, -0.31, -0.083)
      const face = (y, z, w, h, d, rect, tint) =>
        strip(j, n, new V(0, y, z).applyQuaternion(q), w, h, d, q, rect, 0, tint, 0.102)
      if (k === 0) item = face(-0.39, -0.35, 5.02, 3.09, 0.23, null, 0.2)
      if (k === 1) item = face(0.69, -0.066, 4.46, 3.37, 0.12, sheets.letter, 0.1)
      if (k === 2) item = face(-1.13, 0.23, 5.04, 1.97, 0.37, null, 0.89)
      if (k === 3) item = face(-1.02, 0.455, 4.99, 0.81, 0.12, sheets.cover, 0.99)
    } else {
      // Extruded strokes follow the responsive K mark in public/brand.
      const [k, j, n] = partition(i, count, 3)
      const u = (j + 0.5) / n
      const x = k === 0 ? -1.77 : -0.65 + u * 2.12
      const y = k === 0 ? (0.5 - u) * 4.86 : (k === 1 ? 1 : -1) * (0.21 + u * 2.05)
      const q = spin(0.12, -0.29, 0.025)
      const pos = new V(x, y, 0).applyQuaternion(q)
      item = cell(
        pos.x,
        pos.y,
        pos.z,
        k === 0 ? 0.85 : 1.08,
        ((k === 0 ? 4.86 : 2.06) * 0.82) / n,
        1.15,
        q,
        k === 1 ? 0.94 : 0.27,
      )
    }
    targets.push(item)
  }
  return targets
}
const vertexShader = `
  varying vec3 norm,positionV,localPos,originalNormal;
  varying vec4 face;
  varying vec2 atlasUV,whole;
  varying float hue,flatten,ink;
  attribute vec4 region,shape,finish;
  void main(){
    vec3 square=sign(position)*.5;
    // Round the perimeter of the whole screen rather than cutting into the joined rows.
    float ry=abs(shape.x-square.y*shape.y-.5)*shape.w;
    float delta=clamp(ry-(.5*shape.w-finish.w),0.,finish.w);
    float inset=finish.w-sqrt(max(.0,finish.w*finish.w-delta*delta));
    square.x-=sign(square.x)*inset/shape.z;
    // Overlap only the interior front edges to hide hairline gaps between flush rows.
    if (normal.z > .998 && ry < shape.w*.5-.001) square.y *= 1.008;
    vec3 pt=mix(position,square,finish.x);
    mat3 basis=mat3(instanceMatrix);
    vec3 n=normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
    norm=normalMatrix*basis*n;
    vec4 p=modelViewMatrix*instanceMatrix*vec4(pt,1.);
    positionV=p.xyz;
    localPos=pt;
    originalNormal=normal;
    hue=finish.y;
    flatten=finish.x;
    ink=finish.z;
    whole=vec2(pt.x+.5, shape.x-pt.y*shape.y);
    atlasUV=vec2(0.,1.)+vec2(1.,-1.)*(region.xy+whole*region.zw)/2048.;
    face=vec4(shape.zw,finish.w,region.z);
    gl_Position=projectionMatrix*p;
  }
`
const fragmentShader = `
  uniform sampler2D art;
  varying vec3 norm,positionV,localPos,originalNormal;
  varying vec4 face;
  varying vec2 atlasUV,whole;
  varying float hue,flatten,ink;
  float boxLamp(float x,float c,float width,float softness){
    return 1.-smoothstep(width,width+softness,abs(x-c));
  }
  void main(){
    vec3 n=normalize(norm), v=normalize(positionV), r=reflect(v,n);
    float a=r.y*.78+r.x*.42+r.z*.31;
    float rim=pow(max(0.,1.-abs(dot(n,v))),3.);
    float soft=pow(max(0.,dot(r,normalize(vec3(-.72,.63,.5)))),4.);
    float key=boxLamp(a,.52,.11,.17)+.48*boxLamp(a,-.72,.035,.12);
    float stripLight=boxLamp(r.x-.32*r.y,.61,.055,.12)+boxLamp(a,-.2,.017,.04)*.6;
    vec3 base=mix(vec3(.003,.01,.009),vec3(.016,.36,.21),smoothstep(.12,.94,hue));
    vec3 silver=vec3(.86,.90,.88);
    float horizon=boxLamp(r.y+.13*r.x,.12,.012,.075);
    float glint=boxLamp(r.x-.13*r.z,-.42,.008,.055);
    vec3 col=base*(.25+max(r.y,0.)*.58+soft*.9)+silver*(.17*soft+.77*key+.52*stripLight);
    col+=silver*(.15*horizon+.24*glint)*(.42+.58*abs(n.z));
    float edge=smoothstep(.39,.5,max(abs(localPos.x),abs(localPos.y)));
    col=mix(col,col*(.34+.44*abs(n.z)),(1.-edge)*.77);
    col*=.40+.6*smoothstep(-13.6,-10.1,positionV.z);
    col+=edge*(.005+.07*rim)+.11*rim+vec3(.007,.09,.043)*hue*edge*(.5+.5*r.y);
    if(flatten>.001){
      vec2 d=(abs(whole-.5)-.5)*face.xy+face.z;
      float sdf=length(max(d,0.))+min(max(d.x,d.y),0.)-face.z;
      float sideRoll=.5+.5*cos(localPos.z*6.283);
      vec3 finish=base*.55+vec3(.026,.035,.03)+silver*(.34*key+.34*stripLight+.1*soft)*(.42+.57*sideRoll);
      if(originalNormal.z>.998) {
        float shine=.032*pow(max(0.,1.-abs(whole.x-.15*whole.y-.2)),5.);
        if(ink>.001){
          vec3 painted=texture2D(art,atlasUV).rgb;
          finish=mix(finish,painted+shine,ink);
        }
        float bevel=smoothstep(-.046,0.,sdf);
        finish=mix(finish,vec3(.08,.12,.1)+silver*(.37+.31*sin(whole.x*12.+whole.y*9.)),bevel);
      }
      col=mix(col,finish,flatten);
    }
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`
export function createForms(count, wake) {
  const art = artwork(wake)
  const geometry = new RoundedBoxGeometry(1, 1, 1, count < 150 ? 1 : 2, 0.16)
  const material = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { art: { value: art.texture } },
  })
  const mesh = new T.InstancedMesh(geometry, material, count)
  mesh.frustumCulled = false
  const attribute = (name) => {
    const a = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4)
    geometry.setAttribute(name, a)
    a.setUsage(T.DynamicDrawUsage)
    return a
  }
  const region = attribute('region'),
    shape = attribute('shape'),
    finish = attribute('finish')
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const choices = [ribbon(0, count)]
  const seed = choices[0].map((c) => ({
    pos: c.pos.clone(),
    size: c.size.clone(),
    q: c.q.clone(),
    tint: c.tint,
  }))
  const dummy = new T.Object3D(),
    twist = new T.Quaternion(),
    axis = new V(1, 0, 0)
  const cache = new Map()
  const empty = [0, 0, 0, 0]
  let hits,
    lastPose,
    source,
    elapsed = 1,
    previousKey
  let settled, settledForm, settledEnd
  function pose(kind, state) {
    if (kind === 'top') return seed
    const tag = {
      work: 0,
      reel: state.language,
      partners: state.partner + state.language,
      services: state.service + state.language,
      builds: state.category + '-' + state.tier,
      'how-we-work': state.assembly,
      faq: state.faq,
      contact: 0,
      signature: 0,
    }[kind]
    if (cache.get(kind)?.tag !== tag) cache.set(kind, { tag, rows: layout(kind, count, state) })
    return cache.get(kind).rows
  }
  function update(from, to, p, state, dt) {
    if (from !== 'top' || p > 0) art.update(state, from, to, p)
    const { form, clock, turn, x, y, reduced } = state
    const a = pose(from, state),
      b = pose(to, state)
    const hero = from === 'top' ? 1 - p : 0
    const key = from + '-' + to
    if (previousKey === key && a !== lastPose && p === 0 && from !== 'how-we-work' && !reduced) {
      source = lastPose
      elapsed = 0
    }
    previousKey = key
    lastPose = a
    if (p !== 0 || reduced) source = null
    elapsed = Math.min(1, elapsed + dt / 345)
    if (elapsed === 1) source = null
    const begin = source || a,
      end = source ? a : b,
      amount = source ? elapsed : p
    const wave = sin(PI * amount)
    const gain = reduced ? 1 : 1 - Math.exp(-dt / 110)
    const arc = source ? 0 : wave
    // A slow camera arc keeps a fixed silhouette at each rest position.
    const orbit = hero * (1 - 0.06 * sin(PI * p))
    mesh.rotation.set(
      orbit * (0.18 + sin(clock * 0.75) * 0.12) - y * 0.22 + arc * 0.14,
      orbit * (Math.atan2(sin(turn), cos(turn)) + sin(clock * 0.46) * 0.3) + x * 0.29 + arc * 0.29,
      orbit * (-0.48 + sin(clock * 0.46) * 0.1) + arc * 0.105,
    )
    mesh.scale.setScalar(1 - 0.065 * hero - 0.045 * arc)
    mesh.position.y = hero * (0.065 + sin(clock * 0.78) * 0.032) + arc * 0.045
    if (p === 0 && !source && settled === a && settledForm === form && settledEnd === b) return false
    settled = null
    if (hero && !choices[form]) choices[form] = ribbon(form, count)
    let moving = !!source
    hits = p < 0.5 ? a : b
    for (let i = 0; i < count; i++) {
      if (hero) {
        const dst = choices[form][i],
          src = seed[i]
        if (src.pos.distanceToSquared(dst.pos) > 0.00001) moving = true
        src.pos.lerp(dst.pos, gain)
        src.size.lerp(dst.size, gain)
        src.q.slerp(dst.q, gain)
        src.tint = mix(src.tint, dst.tint, gain)
      }
      const u = i / (count - 1),
        l = begin[i],
        r = end[i]
      // Stagger the fold across each object, then close the outer rows together.
      const lag = from === 'partners' || from === 'builds' ? Math.abs(2 * u - 1) : u
      const f = smooth((amount - 0.205 * lag) / 0.795),
        local = sin(f * PI)
      const sweep = local * (source ? (from === 'faq' ? 0.4 : 0) : 1)
      const txt = f < 0.5 ? l : r
      const widen = from === 'top' ? smooth((f - 0.31) / 0.69) : f
      dummy.position.lerpVectors(l.pos, r.pos, f)
      // A helix distributes the rows in depth while their faces turn into the next product.
      const phase = u * tau + amount * (from === 'reel' ? -1.65 : 2.2) + sequenceAngle[from]
      dummy.position.x += sweep * (0.96 * cos(phase) + 0.25 * sin(phase * 2))
      dummy.position.y += sweep * (0.94 * sin(phase))
      dummy.position.z += sweep * (1.08 * cos(phase * 2) - 0.19 + 0.22 * sin(phase))
      for (const c of ['x', 'y']) {
        const extent = c === 'x' ? 2.21 : 2.74
        const value = dummy.position[c]
        if (Math.abs(value) > extent) dummy.position[c] = mix(value, Math.sign(value) * extent, sweep)
      }
      dummy.quaternion.slerpQuaternions(l.q, r.q, f)
      dummy.quaternion.multiply(twist.setFromAxisAngle(axis, sweep * (1.3 + 0.39 * cos(u * tau))))
      dummy.scale.lerpVectors(l.size, r.size, widen)
      // Turn broad surfaces edge-on as they fan apart, so the slats stay inside the frame.
      if (!source) {
        dummy.scale.x *= 1 - 0.34 * local
        dummy.scale.z *= 1 + 0.22 * local
      }
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      const rect = txt.rect || empty
      region.setXYZW(i, rect[0] + 1, rect[1] + 1, rect[2] - 2, rect[3] - 2)
      shape.setXYZW(i, txt.v || 0, 1 / (txt.rows || 1), txt.size.x, txt.h || 1)
      const locked = txt.rows ? 1 - smooth(local * 1.21 * (source ? 0.02 : 1)) : 0
      finish.setXYZW(i, locked, mix(l.tint, r.tint, f), txt.rect ? 1 : 0, txt.radius || 0)
    }
    if (p === 0 && !moving) {
      settled = a
      settledEnd = b
      settledForm = form
    }
    mesh.instanceMatrix.needsUpdate = region.needsUpdate = shape.needsUpdate = finish.needsUpdate = true
    return moving
  }
  return {
    mesh,
    update,
    hit: (id) => hits?.[id]?.key,
    dispose() {
      art.dispose()
      mesh.dispose()
      material.dispose()
      geometry.dispose()
    },
  }
}
