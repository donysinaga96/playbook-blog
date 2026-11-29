// Import CSS untuk efek samping (import './styles.css') diproses bundler
// (Vite/Nuxt), bukan TypeScript.
declare module '*.css'

// Import aset sebagai URL (Vite `?url`), mis. file font untuk preload.
declare module '*?url' {
  const src: string
  export default src
}
