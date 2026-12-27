// Vite resolves these separately for the network build and the portable single file.
const images = import.meta.glob('./media/*.webp', { eager: true, import: 'default' })
const image = (name) => images[`./media/${name}.webp`]

export const thumb = (id) => image(id + '-168')
export const cover = (id) => image(id + '-540')
export const phone = (id) => image(id + '-screen')
export const rooms = (language, small = false) => image((small ? 'rooms-' : 'rooms-wide-') + language)
