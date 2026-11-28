<!--
  Buat dengan Claude tanpa API (jalur cadangan, docs/usulan-agent-cadangan.md):
  saat kredit Claude API habis, konten dibuat lewat Claude Chat atau Claude
  Code memakai langganan.
    1. Server menyusun prompt dari konteks site (sama dengan agent).
    2. Admin menyalinnya ke claude.ai atau sesi Claude Code.
    3. Admin menempel jawaban JSON. Server memeriksa (skema + pemeriksaan
       approval) lalu menyimpannya ke Antrian terbit; keputusan terbit tetap
       di layar antrian. Bila ada galat, tersedia prompt perbaikan.
  Isian disimpan di sessionStorage agar tidak hilang saat halaman dimuat ulang.
-->
<script setup lang="ts">
import type { GeneratedRecord, ReviewIssue } from '@framework/core'

definePageMeta({ layout: 'admin' })

interface BriefOptions {
  categories: { slug: string; name: string; parentSlug: string | null }[]
  authors: { slug: string; name: string }[]
}
interface ImportResult {
  ok: boolean
  issues: ReviewIssue[]
  title: string | null
  record: Json<GeneratedRecord> | null
  repairPrompt: string | null
}
type Source = 'CHAT' | 'CLAUDE_CODE'

const site = useAdminSite()

const { data: options, error: optionsError } = await useAsyncData(
  () => `brief-options-${site.value?.id}`,
  () => (site.value ? adminApi<BriefOptions>(site.value.id, 'generated/brief') : Promise.resolve(null)),
  { server: false },
)

const topic = ref('')
const category = ref('')
const prompt = ref('')
const source = ref<Source>('CHAT')
const author = ref('')
const answer = ref('')
const result = ref<ImportResult | null>(null)
const checked = ref(false)
const busy = ref<'prompt' | 'check' | 'save' | null>(null)
const message = ref<{ kind: 'ok' | 'error'; text: string } | null>(null)
const copied = ref<'prompt' | 'repair' | null>(null)

// Penulis bawaan: penulis aktif pertama (sama dengan agent contoh).
watch(options, (o) => {
  if (o && !author.value && o.authors[0]) author.value = o.authors[0].slug
}, { immediate: true })

// ---- Simpan isian per site di sessionStorage --------------------------
const storageKey = computed(() => (site.value ? `buat-claude:${site.value.id}` : null))
onMounted(() => {
  if (!storageKey.value) return
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey.value) ?? 'null') as Record<string, string> | null
    if (!saved) return
    topic.value = saved['topic'] ?? ''
    category.value = saved['category'] ?? ''
    prompt.value = saved['prompt'] ?? ''
    answer.value = saved['answer'] ?? ''
    if (saved['source'] === 'CHAT' || saved['source'] === 'CLAUDE_CODE') source.value = saved['source']
    if (saved['author'] !== undefined) author.value = saved['author']
  } catch {
    // isian lama rusak: abaikan
  }
})
watch([topic, category, prompt, answer, source, author], () => {
  if (!storageKey.value) return
  sessionStorage.setItem(storageKey.value, JSON.stringify({
    topic: topic.value, category: category.value, prompt: prompt.value, answer: answer.value, source: source.value, author: author.value,
  }))
})
// Jawaban berubah: hasil pemeriksaan lama tidak berlaku lagi.
watch([answer, source, author], () => {
  checked.value = false
})

function categoryLabel(c: BriefOptions['categories'][number]) {
  const parent = c.parentSlug ? options.value?.categories.find((p) => p.slug === c.parentSlug) : null
  return parent ? `${parent.name} › ${c.name}` : c.name
}

async function makePrompt() {
  if (!site.value) return
  busy.value = 'prompt'
  message.value = null
  try {
    const res = await adminApi<{ prompt: string }>(site.value.id, 'generated/brief', {
      method: 'POST',
      body: { topic: topic.value, category: category.value || undefined },
    })
    prompt.value = res.prompt
    result.value = null
  } catch (e) {
    message.value = { kind: 'error', text: apiErrorMessage(e) }
  } finally {
    busy.value = null
  }
}

async function copy(text: string, which: 'prompt' | 'repair', el?: HTMLTextAreaElement | null) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    // Tanpa izin clipboard (mis. bukan HTTPS): pilih teksnya agar bisa disalin manual.
    el?.focus()
    el?.select()
    message.value = { kind: 'error', text: 'Browser menolak menyalin otomatis. Teks sudah dipilih: tekan Ctrl+C.' }
    return
  }
  copied.value = which
  setTimeout(() => {
    if (copied.value === which) copied.value = null
  }, 2_000)
}

async function submit(dryRun: boolean) {
  if (!site.value) return
  if (!answer.value.trim()) {
    message.value = { kind: 'error', text: 'Tempel jawaban Claude dulu.' }
    return
  }
  busy.value = dryRun ? 'check' : 'save'
  message.value = null
  try {
    const res = await adminApi<ImportResult>(site.value.id, 'generated/import', {
      method: 'POST',
      body: { text: answer.value, source: source.value, author: author.value || null, dryRun },
    })
    result.value = res
    checked.value = res.ok
    if (res.ok && !dryRun) {
      message.value = { kind: 'ok', text: `“${res.title}” masuk Antrian terbit.` }
      answer.value = ''
      await refreshQueueCount()
    }
  } catch (e) {
    const fields = apiFieldErrors(e)
    const detail = Object.entries(fields).map(([f, m]) => (f ? `${f}: ${m}` : m)).join('; ')
    message.value = { kind: 'error', text: detail || apiErrorMessage(e) }
  } finally {
    busy.value = null
  }
}

function startOver() {
  prompt.value = ''
  answer.value = ''
  result.value = null
  message.value = null
}

const promptBox = ref<HTMLTextAreaElement | null>(null)
const repairBox = ref<HTMLTextAreaElement | null>(null)
const errorsList = computed(() => (result.value?.issues ?? []).filter((i) => i.level === 'error'))
const warningsList = computed(() => (result.value?.issues ?? []).filter((i) => i.level === 'warning'))
</script>

<template>
  <div>
    <p>
      <NuxtLink
        v-if="site"
        :to="`/admin/${site.code}/queue`"
      >
        ← Antrian terbit
      </NuxtLink>
    </p>
    <header class="adm-head">
      <h1>Buat dengan Claude (tanpa API)</h1>
    </header>
    <p class="muted lead">
      Untuk saat kredit Claude API habis. Prompt di bawah dijalankan di Claude Chat atau Claude Code dengan langganan Anda,
      lalu jawabannya ditempel kembali di sini. Hasilnya masuk Antrian terbit dan tetap perlu Anda setujui.
    </p>

    <p
      v-if="optionsError"
      class="notice notice--error"
    >
      {{ apiErrorMessage(optionsError) }}
    </p>
    <div
      v-if="message"
      class="notice"
      :class="{ 'notice--error': message.kind === 'error' }"
      role="status"
    >
      {{ message.text }}
      <NuxtLink
        v-if="message.kind === 'ok' && result?.record && site"
        :to="`/admin/${site.code}/queue/${result.record.id}`"
      >
        Buka untuk pratinjau dan keputusan
      </NuxtLink>
    </div>

    <template v-if="site && options">
      <section class="adm-panel stack">
        <h2>1. Buat prompt</h2>
        <label class="field">
          <span>Topik (opsional)</span>
          <textarea
            v-model="topic"
            rows="2"
            maxlength="2000"
            placeholder="mis. jadwal dan syarat pendaftaran CPNS 2027. Kosong = Claude memilih topik sendiri."
          />
        </label>
        <label class="field">
          <span>Kategori</span>
          <select v-model="category">
            <option value="">
              Semua kategori aktif (Claude memilih)
            </option>
            <option
              v-for="c in options.categories"
              :key="c.slug"
              :value="c.slug"
            >
              {{ categoryLabel(c) }}
            </option>
          </select>
        </label>
        <div class="row">
          <button
            type="button"
            class="btn btn--primary"
            :disabled="busy !== null || !options.categories.length"
            @click="makePrompt"
          >
            {{ busy === 'prompt' ? 'Menyusun…' : prompt ? 'Buat ulang prompt' : 'Buat prompt' }}
          </button>
          <button
            v-if="prompt || answer"
            type="button"
            class="btn"
            :disabled="busy !== null"
            @click="startOver"
          >
            Mulai dari awal
          </button>
        </div>
        <p
          v-if="!options.categories.length"
          class="field__hint"
        >
          Site ini belum punya kategori aktif.
        </p>
      </section>

      <section
        v-if="prompt"
        class="adm-panel stack"
      >
        <h2>2. Jalankan di Claude</h2>
        <ul class="steps">
          <li>
            <strong>Claude Chat:</strong> buka percakapan baru di
            <a
              href="https://claude.ai/new"
              target="_blank"
              rel="noopener noreferrer"
            >claude.ai</a>, pastikan pencarian web aktif, lalu tempel prompt.
          </li>
          <li><strong>Claude Code:</strong> tempel prompt ke sesi baru. Claude Code memakai WebSearch dan WebFetch untuk riset.</li>
          <li>Tunggu sampai Claude selesai, lalu salin seluruh jawabannya ke langkah 3.</li>
        </ul>
        <textarea
          ref="promptBox"
          class="mono prompt-box"
          :value="prompt"
          rows="12"
          readonly
          aria-label="Prompt"
        />
        <div class="row">
          <button
            type="button"
            class="btn btn--primary"
            @click="copy(prompt, 'prompt', promptBox)"
          >
            {{ copied === 'prompt' ? 'Tersalin' : 'Salin prompt' }}
          </button>
          <span class="field__hint">{{ prompt.length.toLocaleString('id-ID') }} karakter</span>
        </div>
      </section>

      <section
        v-if="prompt || answer"
        class="adm-panel stack"
      >
        <h2>3. Tempel jawaban</h2>
        <div class="row">
          <label class="field">
            <span>Dibuat di</span>
            <select v-model="source">
              <option value="CHAT">Claude Chat</option>
              <option value="CLAUDE_CODE">Claude Code</option>
            </select>
          </label>
          <label class="field">
            <span>Penulis</span>
            <select v-model="author">
              <option value="">Tanpa byline</option>
              <option
                v-for="a in options.authors"
                :key="a.slug"
                :value="a.slug"
              >
                {{ a.name }}
              </option>
            </select>
          </label>
        </div>
        <label class="field">
          <span>Jawaban Claude</span>
          <textarea
            v-model="answer"
            class="mono"
            rows="12"
            placeholder="Tempel seluruh jawaban di sini. Kalimat di luar blok ```json tidak apa-apa."
          />
        </label>
        <div class="row">
          <button
            type="button"
            class="btn"
            :disabled="busy !== null || !answer.trim()"
            @click="submit(true)"
          >
            {{ busy === 'check' ? 'Memeriksa…' : 'Periksa' }}
          </button>
          <button
            type="button"
            class="btn btn--primary"
            :disabled="busy !== null || !checked"
            :title="checked ? '' : 'Periksa dulu'"
            @click="submit(false)"
          >
            {{ busy === 'save' ? 'Menyimpan…' : 'Masukkan ke Antrian terbit' }}
          </button>
        </div>

        <template v-if="result">
          <p
            v-if="result.ok && !result.record"
            class="notice"
            role="status"
          >
            Lolos pemeriksaan: “{{ result.title }}”. Pratinjau lengkap tersedia di Antrian terbit setelah disimpan.
          </p>
          <ul
            v-if="errorsList.length || warningsList.length"
            class="issues"
          >
            <li
              v-for="(i, n) in errorsList"
              :key="`e${n}`"
              class="issues__error"
            >
              <strong>Galat</strong><span v-if="i.field"> · <span class="mono">{{ i.field }}</span></span>: {{ i.message }}
            </li>
            <li
              v-for="(i, n) in warningsList"
              :key="`w${n}`"
              class="issues__warning"
            >
              <strong>Peringatan</strong><span v-if="i.field"> · <span class="mono">{{ i.field }}</span></span>: {{ i.message }}
            </li>
          </ul>
          <template v-if="result.repairPrompt">
            <p class="field__hint">
              Tempel prompt perbaikan ini ke percakapan yang sama, lalu tempel jawaban barunya di atas.
            </p>
            <textarea
              ref="repairBox"
              class="mono prompt-box"
              :value="result.repairPrompt"
              rows="6"
              readonly
              aria-label="Prompt perbaikan"
            />
            <div class="row">
              <button
                type="button"
                class="btn"
                @click="copy(result.repairPrompt, 'repair', repairBox)"
              >
                {{ copied === 'repair' ? 'Tersalin' : 'Salin prompt perbaikan' }}
              </button>
            </div>
          </template>
        </template>
      </section>
    </template>
  </div>
</template>

<style scoped>
.lead {
  max-width: 70ch;
}
.steps {
  margin: 0;
  padding-left: 1.2rem;
}
.steps li + li {
  margin-top: 0.25rem;
}
.adm .prompt-box {
  width: 100%;
  max-height: 22rem;
  overflow: auto;
  field-sizing: fixed;
  font-size: 0.8rem;
}
</style>
