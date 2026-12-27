export const homePath = (language) => (language === 'ar' ? '/ar' : '/')
export const pagePath = (language, path) => (language === 'ar' ? '/ar/' : '/') + path
export const casePath = (language, id) => pagePath(language, 'work/' + id)
export const servicePath = (language, id) =>
  pagePath(language, 'services/' + (id === 'internal-tools' ? 'business-systems' : id))

export function projectClick(event, item, open) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button > 0) return
  event.preventDefault()
  open(item, event.currentTarget)
}
