import satori from 'satori'
import { initWasm, Resvg } from '@resvg/resvg-wasm'

async function assets() {
  const [wasm, font, dan, dashaun] = await Promise.all([
    useStorage('assets:card').getItemRaw('index_bg.wasm'),
    useStorage('assets:card').getItemRaw('dm-sans-latin-800-normal.woff'),
    useStorage('assets:hosts').getItemRaw('dan_avatar.png'),
    useStorage('assets:hosts').getItemRaw('dashaun_avatar.png'),
  ])
  await initWasm(new Uint8Array(wasm))
  return { font: Buffer.from(font), dan: Buffer.from(dan), dashaun: Buffer.from(dashaun) }
}

let ready: ReturnType<typeof assets> | undefined

export async function renderCard(code: string, title: string, subtitle: string) {
  const { font, dan, dashaun } = await (ready ??= assets())
  const lime = '#bcfa91'
  const clean = title.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim()
  const size = clean.length > 85 ? 44 : clean.length > 56 ? 54 : clean.length > 32 ? 66 : 80
  function box(style: Record<string, string | number>, children: unknown) {
    return { type: 'div', props: { style: { display: 'flex', ...style }, children } }
  }
  function host(photo: Buffer, left: number, top: number, width: number) {
    return { type: 'img', props: {
      src: 'data:image/png;base64,' + photo.toString('base64'),
      style: { position: 'absolute', left, top, width, height: width, objectFit: 'contain' },
    } }
  }
  const card = box({
    width: 1200, height: 630, backgroundColor: '#092e21', color: '#ffffff',
    fontFamily: 'DM Sans', fontWeight: 800, flexDirection: 'column', padding: 60,
    overflow: 'hidden', justifyContent: 'space-between',
  }, [
    ...Array.from({ length: 11 }, (_, i) => box({
      position: 'absolute', left: 767 - i * 26, top: 139 - i * 26, width: 352 + i * 52,
      height: 352 + i * 52, borderRadius: '50%', border: '2px solid #276045',
      backgroundColor: i === 0 ? '#155338' : 'transparent',
    }, null)),
    host(dan, 685, 178, 242), host(dashaun, 844, 119, 368),
    box({ fontSize: 34, letterSpacing: -1, alignItems: 'center' }, [
      box({ background: lime, padding: '6px 14px', borderRadius: 10, color: '#092e21', marginRight: 20, fontSize: 26 }, code),
      'Spring Office Hours',
    ]),
    box({ width: 647, fontSize: size, letterSpacing: -2, lineHeight: 1.07, lineClamp: 4, overflow: 'hidden' }, clean),
    box({ color: lime, fontSize: 26, width: 1070, lineClamp: 1, overflow: 'hidden' }, subtitle),
  ])
  const svg = await satori(card as Parameters<typeof satori>[0], {
    width: 1200, height: 630, fonts: [{ name: 'DM Sans', weight: 800, data: font }],
  })
  const renderer = new Resvg(svg)
  try {
    const image = renderer.render()
    try { return Buffer.from(image.asPng()) } finally { image.free() }
  } finally { renderer.free() }
}
