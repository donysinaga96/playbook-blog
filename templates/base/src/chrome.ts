// Data chrome (identitas site, menu) untuk komponen di dalam view, mis.
// section beranda yang butuh alamat halaman cari. TemplateLayout
// menyediakannya; view tidak menerima chrome lewat props.
import type { ChromeView } from '@framework/template-kit'
import type { InjectionKey, Ref } from 'vue'
import type { BaseOptions } from './config'

export const CHROME_KEY: InjectionKey<Ref<ChromeView>> = Symbol('chrome')
/** Opsi tema aktif, untuk komponen jauh di dalam view (mis. ArticleCard). */
export const OPTIONS_KEY: InjectionKey<Ref<BaseOptions>> = Symbol('options')
