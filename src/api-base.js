import { setPhotoBase } from '../tv/public/photos.js'

export const localPreview = ['127.0.0.1', 'localhost'].includes(location.hostname)
const edge = import.meta.env.VITE_EDGE === '1'
export const apiBase = edge ? location.origin + '/api' :
  import.meta.env.VITE_TERA_API ||
  (import.meta.env.DEV || localPreview ? 'http://127.0.0.1:8899' : 'https://tera-tv-tfy4.onrender.com')
export const viewerBase = edge ? location.origin + '/tv' : apiBase
setPhotoBase(apiBase)
