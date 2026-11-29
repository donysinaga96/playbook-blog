// Data chrome (identitas site, menu) untuk komponen di dalam view, mis.
// section beranda yang butuh alamat halaman cari. TemplateLayout
// menyediakannya; view tidak menerima chrome lewat props.
import type { ChromeView } from '@framework/template-kit'
import type { InjectionKey, Ref } from 'vue'

export const CHROME_KEY: InjectionKey<Ref<ChromeView>> = Symbol('chrome')
