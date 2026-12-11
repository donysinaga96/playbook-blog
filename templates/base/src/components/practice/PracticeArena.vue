<!--
  Arena latihan soal (ADR-014) untuk halaman ber-viewKey 'practice'.

    menu      kartu setiap set + pemandunya; skor terbaik dari perangkat
    briefing  pemandu menjelaskan aturan; pilih mode Belajar / Simulasi
    quiz      Belajar: pembahasan langsung per soal, petunjuk dari pemandu
              Simulasi: batas waktu, tanda ragu-ragu, peta nomor soal (CAT)
    result    skor vs ambang batas proporsional, per topik, pembahasan,
              ulangi semua atau hanya yang belum tepat

  Satu h1 (judul halaman) di setiap tahap, satu wilayah aria-live di akar.
  Maskot site (chrome.mascot) hanya tampil di menu dan hasil; tanpa data itu
  menu memakai sapaan pemandu sebagai teks. Kartu set ber-id `set-<key>`
  sebagai sasaran tautan dalam dari artikel.

  Server merender menu saja (tanpa acak, tanpa localStorage) agar hidrasi
  bersih; semua keadaan latihan hidup di browser.
-->
<script setup lang="ts">
import type { PracticeSetView, PracticeView } from '@framework/template-kit'
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { CHROME_KEY } from '../../chrome'
import { mascotSlot } from '../../mascot'
import ArenaMascot from './ArenaMascot.vue'
import { browser, isTypingTarget, prefersReducedMotion, type DialogLike, type FocusLike, type KeyLike, type ScrollLike } from './browser'
import { LETTERS, formatClock, pickLine, prepareAttempt, readProgress, saveProgress, scoreAttempt, type AttemptQuestion, type AttemptResult, type GuideMood, type SetProgress } from './engine'
import GuideCharacter from './GuideCharacter.vue'
import PracticeGuide from './PracticeGuide.vue'

const props = defineProps<{
  practice: PracticeView
  /** Judul halaman (h1). Tanpa ini judul arena yang menjadi h1. */
  pageTitle?: string
}>()
const chrome = inject(CHROME_KEY, null)
const heading = computed(() => props.pageTitle || props.practice.title)

type Stage = 'menu' | 'briefing' | 'quiz' | 'result'
type Mode = 'learn' | 'exam'

const root = ref<ScrollLike | null>(null)
const focusTarget = ref<FocusLike | null>(null)

const stage = ref<Stage>('menu')
const activeKey = ref<string | null>(null)
const set = computed<PracticeSetView | null>(() => props.practice.sets.find((s) => s.key === activeKey.value) ?? null)
const mode = ref<Mode>('learn')
const briefingStep = ref(0)

const questions = ref<AttemptQuestion[]>([])
const answers = ref<(number | null)[]>([])
const flagged = ref<boolean[]>([])
const revealed = ref<boolean[]>([])
const hintsUsed = ref(0)
const current = ref(0)
const remaining = ref(0)
const elapsed = ref(0)
const confirmFinish = ref(false)
const result = ref<AttemptResult | null>(null)
const retryOnly = ref(false)
const dialog = ref<DialogLike | null>(null)
const dialogTitle = ref<FocusLike | null>(null)
let dialogTrigger: FocusLike | null = null
/** HP: balon pemandu penuh dibuka dari bilah ringkas. */
const coachOpen = ref(false)
/** Peta nomor terbuka di layar lebar, terlipat di HP. */
const mapOpen = ref(false)
/** Isi satu-satunya wilayah aria-live. */
const announcement = ref('')

const line = ref('')
const mood = ref<GuideMood>('idle')
let turn = 0

const progress = ref<Record<string, SetProgress | null>>({})
/** Pemandu yang disorot di menu: mengikuti kartu yang disentuh atau difokus. */
const spotlight = ref(0)
let clock: ReturnType<typeof setInterval> | null = null
let reducedMotion = false
/** true setelah komponen aktif di browser (tombol sudah bisa dipakai). */
const ready = ref(false)

const question = computed(() => questions.value[current.value] ?? null)
const answeredCount = computed(() => answers.value.filter((a) => a !== null).length)
const isRevealed = computed(() => mode.value === 'learn' && Boolean(revealed.value[current.value]))
const weighted = computed(() => set.value?.scoring === 'weighted')
const timeLow = computed(() => mode.value === 'exam' && remaining.value <= 60)
const menuGuide = computed(() => props.practice.sets[spotlight.value] ?? props.practice.sets[0]!)

const hostEntry = computed(() => mascotSlot(chrome?.value.mascot, 'arenaMenu', 'welcoming'))
/** Maskot hasil hanya bila set punya ambang: kalimatnya menyebut ambang. */
const resultEntry = computed(() => {
  const passed = result.value?.passed
  if (passed === null || passed === undefined) return null
  return mascotSlot(chrome?.value.mascot, passed ? 'arenaPass' : 'arenaBelow', passed ? 'celebrating' : 'teaching')
})
const flaggedCount = computed(() => flagged.value.filter(Boolean).length)

function say(text: string, next: GuideMood = 'idle', prefix = '') {
  line.value = text
  mood.value = next
  announcement.value = `${prefix}${set.value ? `${set.value.guide.name}: ` : ''}${text}`
}

/** Pra-muat dua state hasil agar pergantian gambar tidak berkedip. */
function prefetchResultImages() {
  const bust = chrome?.value.mascot?.bust
  if (!bust || !browser.Image) return
  for (const image of [bust.celebrating, bust.teaching]) {
    if (image) new browser.Image().src = image.src
  }
}

function scoringLabel(s: PracticeSetView): string {
  return s.scoring === 'weighted' ? 'Setiap pilihan bernilai 1-5' : 'Benar 5, salah 0'
}

/* ---------- Menu ------------------------------------------------------ */

function loadProgress() {
  const next: Record<string, SetProgress | null> = {}
  for (const s of props.practice.sets) next[s.key] = readProgress(s.key)
  progress.value = next
}

function highlight(index: number) {
  spotlight.value = index
}

function choose(key: string) {
  activeKey.value = key
  briefingStep.value = 0
  stage.value = 'briefing'
  const s = set.value!
  say(s.guide.briefing[0] ?? s.guide.greeting, 'wave')
  void settle()
}

function nextBriefing() {
  const lines = set.value!.guide.briefing
  briefingStep.value = Math.min(lines.length - 1, briefingStep.value + 1)
  say(lines[briefingStep.value]!, briefingStep.value === lines.length - 1 ? 'happy' : 'idle')
}

function backToMenu() {
  stopClock()
  stage.value = 'menu'
  activeKey.value = null
  confirmFinish.value = false
  announcement.value = ''
  loadProgress()
  void settle()
}

/* ---------- Soal ------------------------------------------------------ */

function stopClock() {
  if (clock) clearInterval(clock)
  clock = null
}

function start(onlyIds: string[] | null = null) {
  const s = set.value!
  questions.value = prepareAttempt(s, onlyIds)
  const n = questions.value.length
  answers.value = Array.from({ length: n }, () => null)
  flagged.value = Array.from({ length: n }, () => false)
  revealed.value = Array.from({ length: n }, () => false)
  hintsUsed.value = 0
  current.value = 0
  elapsed.value = 0
  retryOnly.value = Boolean(onlyIds)
  // Waktu simulasi proporsional bila hanya mengulang sebagian soal.
  remaining.value = Math.max(60, Math.round((s.durationMinutes * 60 * n) / s.questions.length))
  confirmFinish.value = false
  result.value = null
  coachOpen.value = false
  mapOpen.value = browser.matchMedia?.('(min-width: 1000px)').matches ?? false
  prefetchResultImages()
  stage.value = 'quiz'
  say(mode.value === 'exam'
    ? `Waktumu ${formatClock(remaining.value)} untuk ${n} soal. Saya diam dulu, nanti saya ingatkan waktunya. Semangat!`
    : `Ada ${n} soal. Pilih jawabanmu, nanti langsung saya bahas.`, 'wave')
  stopClock()
  clock = setInterval(tick, 1000)
  void settle()
}

function tick() {
  elapsed.value++
  if (mode.value !== 'exam') return
  remaining.value--
  const total = Math.round((set.value!.durationMinutes * 60 * questions.value.length) / set.value!.questions.length)
  if (remaining.value === Math.floor(total / 2)) say('Waktu tinggal separuh. Soal yang sulit tandai ragu-ragu dulu, ya.', 'think')
  else if (remaining.value === 300 && total > 300) say('Lima menit lagi. Periksa soal yang masih kosong.', 'think')
  else if (remaining.value === 60) say('Satu menit lagi! Pastikan tidak ada soal yang kosong.', 'think')
  else if (remaining.value <= 0) finish(true)
}

function select(index: number) {
  const q = question.value
  if (!q || isRevealed.value) return
  answers.value[current.value] = index
  if (mode.value === 'exam') return
  revealed.value[current.value] = true
  const got = q.options[index]!.score
  const g = set.value!.guide
  const heard = `${verdict(q, index)}. `
  if (got === q.best) say(pickLine(g.correct, turn++), 'happy', heard)
  else say(`${pickLine(g.wrong, turn++)}${weighted.value ? ` Pilihanmu bernilai ${got}.` : ''}`, 'sad', heard)
}

function askHint() {
  const q = question.value
  if (!q?.hint) return
  hintsUsed.value++
  coachOpen.value = true
  say(q.hint, 'think')
}

function go(index: number) {
  if (index < 0 || index >= questions.value.length) return
  current.value = index
  confirmFinish.value = false
  coachOpen.value = false
  if (mode.value === 'learn' && !revealed.value[index]) say(`Soal ${index + 1}: ${questions.value[index]!.topic}. Baca pelan-pelan, ya.`, 'idle')
  void settle(false)
}

function toggleFlag() {
  flagged.value[current.value] = !flagged.value[current.value]
}

async function requestFinish(event: { currentTarget: unknown }) {
  if (mode.value === 'exam' && answeredCount.value < questions.value.length) {
    dialogTrigger = event.currentTarget as FocusLike
    confirmFinish.value = true
    say(`Masih ada ${questions.value.length - answeredCount.value} soal kosong. Soal kosong bernilai 0. Yakin selesai?`, 'think')
    await nextTick()
    dialog.value?.showModal?.()
    dialogTitle.value?.focus()
    return
  }
  finish(false)
}

/** "Kembali mengerjakan" dan Esc: tutup dialog, fokus kembali ke tombol pemicu. */
async function cancelFinish() {
  dialog.value?.close?.()
  confirmFinish.value = false
  await nextTick()
  dialogTrigger?.focus()
}

function finish(timeUp: boolean) {
  stopClock()
  const s = set.value!
  const r = scoreAttempt(s, questions.value, answers.value)
  result.value = r
  // Mengulang sebagian soal tidak dicatat sebagai skor set.
  if (!retryOnly.value) progress.value[s.key] = saveProgress(s.key, r.percent)
  const pass = r.passed ?? r.percent >= 70
  const label = r.passed === null ? '' : `${thresholdLabel(r.passed)}. `
  say(`${timeUp ? 'Waktu habis! ' : ''}${pass ? s.guide.finishPass : s.guide.finishFail}`, pass ? 'happy' : 'sad', `Skor ${r.percent} persen, ${r.score} dari ${r.max} poin. ${label}`)
  confirmFinish.value = false
  stage.value = 'result'
  void settle()
}

/* ---------- Hasil ----------------------------------------------------- */

/** Sengaja bukan "lolos": ini ambang latihan, bukan hasil seleksi. */
function thresholdLabel(passed: boolean): string {
  return passed ? 'Di atas ambang latihan (proporsional)' : 'Belum mencapai ambang latihan'
}

const ring = computed(() => {
  const circumference = 2 * Math.PI * 52
  const percent = result.value?.percent ?? 0
  return { circumference, offset: circumference * (1 - percent / 100) }
})

function optionState(q: AttemptQuestion, i: number, chosen: number | null): string {
  const reveal = stage.value === 'result' || isRevealed.value
  if (!reveal) return chosen === i ? 'is-chosen' : ''
  if (q.options[i]!.score === q.best) return 'is-best'
  if (chosen === i) return 'is-miss'
  return 'is-dim'
}

function verdict(q: AttemptQuestion, chosen: number | null): string {
  if (chosen === null) return 'Kosong'
  const got = q.options[chosen]!.score
  if (weighted.value) return `Nilai ${got} dari ${q.best}`
  return got === q.best ? 'Benar' : 'Salah'
}

/* ---------- Fokus, keyboard, siklus hidup ------------------------------ */

/** Setelah berganti tahap: fokus ke judul tahap; gulir arena ke atas bila judulnya di luar layar. */
async function settle(scroll = true) {
  await nextTick()
  focusTarget.value?.focus({ preventScroll: true })
  const el = root.value
  if (!scroll || !el) return
  const top = el.getBoundingClientRect().top
  if (top < 0 || top > (browser.innerHeight ?? 800) * 0.4) el.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' })
}

function onKey(event: KeyLike) {
  if (stage.value !== 'quiz' || confirmFinish.value || event.ctrlKey || event.metaKey || event.altKey) return
  if (isTypingTarget(event.target)) return
  const letter = LETTERS.indexOf(event.key.toUpperCase() as typeof LETTERS[number])
  if (letter >= 0 && question.value && letter < question.value.options.length) {
    event.preventDefault()
    select(letter)
  } else if (event.key === 'ArrowRight') {
    go(current.value + 1)
  } else if (event.key === 'ArrowLeft') {
    go(current.value - 1)
  }
}

onMounted(() => {
  ready.value = true
  reducedMotion = prefersReducedMotion()
  loadProgress()
  browser.addEventListener?.('keydown', onKey)
})

onBeforeUnmount(() => {
  stopClock()
  browser.removeEventListener?.('keydown', onKey)
})
</script>

<template>
  <section
    ref="root"
    class="practice"
    :class="[`practice--${stage}`, set ? `practice--${set.guide.character}` : null]"
    aria-labelledby="practice-title"
  >
    <p
      class="practice__live visually-hidden"
      aria-live="polite"
    >
      {{ announcement }}
    </p>

    <!-- ===== Menu ===== -->
    <template v-if="stage === 'menu'">
      <div class="practice__stage">
        <div class="practice__lead">
          <p
            v-if="pageTitle"
            class="practice__eyebrow"
          >
            {{ practice.title }}
          </p>
          <h1
            id="practice-title"
            ref="focusTarget"
            class="practice__title"
            tabindex="-1"
          >
            {{ heading }}
          </h1>
          <p class="practice__intro">
            {{ practice.intro }}
          </p>
        </div>
        <ArenaMascot
          v-if="hostEntry"
          class="practice__host"
          :entry="hostEntry"
        />
        <PracticeGuide
          v-else
          class="practice__host"
          :guide="menuGuide.guide"
          :message="menuGuide.guide.greeting"
          mood="wave"
          size="lg"
        />
        <ul
          class="practice__crew"
          aria-hidden="true"
        >
          <li
            v-for="(s, i) in practice.sets"
            :key="s.key"
            class="practice__crew-item"
            :class="{ 'is-spot': i === spotlight }"
          >
            <GuideCharacter
              :character="s.guide.character"
              :mood="i === spotlight ? 'wave' : 'idle'"
            />
            <span class="practice__crew-code">{{ s.code }}</span>
          </li>
        </ul>
      </div>

      <h2 class="visually-hidden">
        Pilih jenis tes
      </h2>
      <ul class="practice__cards">
        <li
          v-for="(s, i) in practice.sets"
          :id="`set-${s.key}`"
          :key="s.key"
          class="practice-card"
          :class="`practice-card--${s.guide.character}`"
          @mouseenter="highlight(i)"
          @focusin="highlight(i)"
        >
          <div class="practice-card__head">
            <div class="practice-card__avatar">
              <GuideCharacter
                :character="s.guide.character"
                :mood="i === spotlight ? 'wave' : 'idle'"
              />
            </div>
            <div>
              <p class="practice-card__code">
                {{ s.code }}
              </p>
              <h3 class="practice-card__title">
                {{ s.title }}
              </h3>
            </div>
          </div>
          <p class="practice-card__summary">
            {{ s.summary }}
          </p>
          <p class="practice-card__meta">
            {{ s.questions.length }} soal · {{ s.durationMinutes }} menit · {{ scoringLabel(s) }}
          </p>
          <!-- Ruang baris dipesan agar skor (hanya di perangkat) tidak menggeser tombol. -->
          <p class="practice-card__progress">
            <template v-if="progress[s.key]">
              Skor terbaik <strong>{{ progress[s.key]!.best }}%</strong> · {{ progress[s.key]!.attempts }} kali latihan
              <span
                class="practice-card__spark"
                aria-hidden="true"
              >
                <i
                  v-for="(h, hi) in progress[s.key]!.history"
                  :key="hi"
                  :style="{ height: `${Math.max(8, h)}%` }"
                />
              </span>
            </template>
          </p>
          <button
            type="button"
            class="practice__button practice__button--primary practice-card__go"
            @click="choose(s.key)"
          >
            Latihan dengan {{ s.guide.name }}
          </button>
        </li>
      </ul>

      <section
        v-if="practice.facts.length"
        class="practice__facts"
        aria-labelledby="practice-facts"
      >
        <h2 id="practice-facts">
          Ketentuan resmi SKD
        </h2>
        <dl>
          <template
            v-for="f in practice.facts"
            :key="f.label"
          >
            <dt>{{ f.label }}</dt>
            <dd>{{ f.value }}</dd>
          </template>
        </dl>
        <p
          v-if="practice.source"
          class="practice__source"
        >
          Sumber:
          <a
            :href="practice.source.url"
            target="_blank"
            rel="noopener noreferrer"
          >{{ practice.source.label }}</a>.
          Ketentuan bisa berubah setiap tahun; pastikan dengan pengumuman resmi.
        </p>
      </section>
      <section
        v-if="practice.reading?.length"
        class="practice__reading"
        aria-labelledby="practice-reading"
      >
        <h2 id="practice-reading">
          Bahan bacaan sebelum latihan
        </h2>
        <ul>
          <li
            v-for="item in practice.reading"
            :key="item.href"
          >
            <a :href="item.href">{{ item.label }}</a>
          </li>
        </ul>
      </section>
      <!-- Bukan <noscript>: isinya dibaca browser sebagai teks dan merusak hidrasi. -->
      <p
        v-if="!ready"
        class="practice__noscript"
      >
        Latihan soal membutuhkan JavaScript. Bila tombol belum bisa diketuk, tunggu sebentar atau aktifkan JavaScript di browser.
      </p>
    </template>

    <!-- ===== Pengarahan ===== -->
    <template v-else-if="stage === 'briefing' && set">
      <div class="practice__bar">
        <button
          type="button"
          class="practice__link"
          @click="backToMenu"
        >
          ← Pilih tes lain
        </button>
      </div>
      <h1
        id="practice-title"
        class="visually-hidden"
      >
        {{ heading }}
      </h1>
      <h2
        ref="focusTarget"
        class="practice__title practice__title--sub"
        tabindex="-1"
      >
        {{ set.code }}: {{ set.title }}
      </h2>
      <PracticeGuide
        :guide="set.guide"
        :message="line"
        :mood="mood"
        size="lg"
      />
      <div class="practice__brief-nav">
        <span class="practice__dots">
          <i
            v-for="(_, i) in set.guide.briefing"
            :key="i"
            :class="{ 'is-on': i <= briefingStep }"
          />
          <span class="visually-hidden">Penjelasan {{ briefingStep + 1 }} dari {{ set.guide.briefing.length }}</span>
        </span>
        <button
          v-if="briefingStep < set.guide.briefing.length - 1"
          type="button"
          class="practice__button"
          @click="nextBriefing"
        >
          Lanjut
        </button>
      </div>

      <dl class="practice__brief-facts">
        <div>
          <dt>Jumlah soal</dt>
          <dd>{{ set.questions.length }} soal</dd>
        </div>
        <div>
          <dt>Waktu simulasi</dt>
          <dd>{{ set.durationMinutes }} menit</dd>
        </div>
        <div>
          <dt>Penilaian</dt>
          <dd>{{ scoringLabel(set) }}</dd>
        </div>
      </dl>

      <fieldset class="practice__modes">
        <legend>Pilih mode</legend>
        <label
          class="practice-mode"
          :class="{ 'is-on': mode === 'learn' }"
        >
          <input
            v-model="mode"
            type="radio"
            name="practice-mode"
            value="learn"
          >
          <span class="practice-mode__name">Mode Belajar: pembahasan langsung</span>
          <span class="practice-mode__desc">Jawaban langsung dinilai di setiap soal, tanpa batas waktu.</span>
        </label>
        <label
          class="practice-mode"
          :class="{ 'is-on': mode === 'exam' }"
        >
          <input
            v-model="mode"
            type="radio"
            name="practice-mode"
            value="exam"
          >
          <span class="practice-mode__name">Simulasi: berwaktu</span>
          <span class="practice-mode__desc">Batas waktu {{ set.durationMinutes }} menit, tanda ragu-ragu, pembahasan di akhir.</span>
        </label>
      </fieldset>
      <button
        type="button"
        class="practice__button practice__button--primary practice__button--wide"
        @click="start()"
      >
        Mulai {{ set.questions.length }} soal
      </button>
    </template>

    <!-- ===== Soal ===== -->
    <template v-else-if="stage === 'quiz' && set && question">
      <h1
        id="practice-title"
        class="visually-hidden"
      >
        {{ heading }}
      </h1>
      <div class="practice__bar">
        <button
          type="button"
          class="practice__link"
          @click="backToMenu"
        >
          ← Keluar
        </button>
        <span class="practice__chip">{{ set.code }} · {{ mode === 'exam' ? 'Simulasi' : 'Belajar' }}</span>
        <span
          class="practice__clock"
          :class="{ 'is-low': timeLow }"
          role="timer"
          :aria-label="mode === 'exam' ? `Sisa waktu ${formatClock(remaining)}` : `Waktu berjalan ${formatClock(elapsed)}`"
        >
          {{ mode === 'exam' ? formatClock(remaining) : formatClock(elapsed) }}
        </span>
      </div>
      <div
        class="practice__progress"
        role="progressbar"
        :aria-valuenow="answeredCount"
        aria-valuemin="0"
        :aria-valuemax="questions.length"
        :aria-label="`${answeredCount} dari ${questions.length} soal dijawab`"
      >
        <span :style="{ width: `${(answeredCount / questions.length) * 100}%` }" />
      </div>

      <div class="practice__minibar">
        <span class="practice__minibar-face">
          <GuideCharacter
            :character="set.guide.character"
            :mood="mood"
          />
        </span>
        <p class="practice__minibar-text">
          <strong>{{ set.guide.name }}</strong> {{ line }}
        </p>
        <button
          type="button"
          class="practice__button"
          :aria-expanded="coachOpen || isRevealed"
          :disabled="isRevealed"
          @click="coachOpen = !coachOpen"
        >
          Lihat
        </button>
      </div>

      <div class="practice__play">
        <div class="practice__side">
          <PracticeGuide
            class="practice__coach"
            :guide="set.guide"
            :message="line"
            :mood="mood"
            size="sm"
          />
          <details
            v-if="mode === 'exam' || questions.length > 1"
            class="practice__map"
            :open="mapOpen"
          >
            <summary>
              Nomor soal ({{ answeredCount }}/{{ questions.length }} terjawab{{ mode === 'exam' ? `, ${flaggedCount} ragu` : '' }})
            </summary>
            <nav
              class="practice__grid"
              aria-label="Nomor soal"
            >
              <button
                v-for="(q, i) in questions"
                :key="q.id"
                type="button"
                class="practice__cell"
                :class="{
                  'is-current': i === current,
                  'is-answered': answers[i] !== null,
                  'is-flagged': flagged[i],
                }"
                :aria-current="i === current ? 'step' : undefined"
                :aria-label="`Soal ${i + 1}${answers[i] !== null ? ', dijawab' : ', kosong'}${flagged[i] ? ', ragu-ragu' : ''}`"
                :disabled="mode === 'learn' && i > current && !revealed[i - 1]"
                @click="go(i)"
              >
                {{ i + 1 }}<span
                  v-if="flagged[i] || answers[i] !== null"
                  class="practice__cell-mark"
                  aria-hidden="true"
                >{{ flagged[i] ? '?' : '✓' }}</span>
              </button>
            </nav>
          </details>
          <button
            v-if="mode === 'exam'"
            type="button"
            class="practice__button practice__grid-finish"
            @click="requestFinish"
          >
            Selesai
          </button>
        </div>

        <div class="practice-q">
          <p class="practice-q__meta">
            <span>Soal {{ current + 1 }} dari {{ questions.length }}</span>
            <span class="practice-q__topic">{{ question.topic }}</span>
          </p>
          <h2
            ref="focusTarget"
            class="practice-q__prompt"
            tabindex="-1"
          >
            {{ question.prompt }}
          </h2>
          <ol class="practice-q__options">
            <li
              v-for="(opt, i) in question.options"
              :key="`${question.id}-${i}`"
            >
              <button
                type="button"
                class="practice-opt"
                :class="optionState(question, i, answers[current] ?? null)"
                :aria-pressed="answers[current] === i"
                :disabled="isRevealed && answers[current] !== i && opt.score !== question.best"
                @click="select(i)"
              >
                <span class="practice-opt__letter">{{ LETTERS[i] }}</span>
                <span class="practice-opt__text">
                  {{ opt.text }}
                  <span
                    v-if="isRevealed && (weighted || opt.score === question.best || answers[current] === i)"
                    class="practice-opt__badge"
                  >{{ weighted ? `Nilai ${opt.score}` : opt.score === question.best ? 'Benar' : 'Pilihanmu' }}</span>
                </span>
              </button>
            </li>
          </ol>

          <PracticeGuide
            v-if="isRevealed || coachOpen"
            class="practice__reply"
            :guide="set.guide"
            :message="line"
            :mood="mood"
            size="sm"
          />

          <div
            v-if="isRevealed"
            class="practice-q__explain"
          >
            <p class="practice-q__verdict">
              {{ verdict(question, answers[current] ?? null) }}
            </p>
            <p v-if="question.explanation">
              {{ question.explanation }}
            </p>
            <p
              v-if="question.source"
              class="practice-q__source"
            >
              Dasar: {{ question.source }}
            </p>
          </div>

          <div class="practice-q__actions">
            <button
              v-if="mode === 'learn' && question.hint && !isRevealed"
              type="button"
              class="practice__button"
              @click="askHint"
            >
              Minta petunjuk {{ set.guide.name }}
            </button>
            <button
              v-if="mode === 'exam'"
              type="button"
              class="practice__button"
              :class="{ 'is-flagged': flagged[current] }"
              :aria-pressed="flagged[current]"
              @click="toggleFlag"
            >
              {{ flagged[current] ? 'Ditandai ragu-ragu' : 'Tandai ragu-ragu' }}
            </button>
            <span class="practice-q__spacer" />
            <button
              v-if="current > 0"
              type="button"
              class="practice__button"
              @click="go(current - 1)"
            >
              Sebelumnya
            </button>
            <button
              v-if="current < questions.length - 1"
              type="button"
              class="practice__button practice__button--primary"
              :disabled="mode === 'learn' && !isRevealed"
              @click="go(current + 1)"
            >
              Berikutnya
            </button>
            <button
              v-else
              type="button"
              class="practice__button practice__button--primary"
              :disabled="mode === 'learn' && !isRevealed"
              @click="requestFinish"
            >
              Lihat hasil
            </button>
          </div>

          <dialog
            v-if="confirmFinish"
            ref="dialog"
            class="practice__dialog"
            role="alertdialog"
            aria-labelledby="practice-confirm"
            aria-describedby="practice-confirm-text"
            @cancel.prevent="cancelFinish"
          >
            <h2
              id="practice-confirm"
              ref="dialogTitle"
              tabindex="-1"
            >
              Selesai sekarang?
            </h2>
            <p id="practice-confirm-text">
              Masih ada {{ questions.length - answeredCount }} soal kosong. Soal kosong bernilai 0.
            </p>
            <div class="practice__dialog-actions">
              <button
                type="button"
                class="practice__button"
                @click="cancelFinish"
              >
                Kembali mengerjakan
              </button>
              <button
                type="button"
                class="practice__button practice__button--primary"
                @click="finish(false)"
              >
                Selesai sekarang
              </button>
            </div>
          </dialog>
        </div>
      </div>

      <p class="practice__keys">
        Papan ketik: tekan A-{{ LETTERS[question.options.length - 1] }} untuk memilih, panah kiri/kanan untuk pindah soal.
      </p>
    </template>

    <!-- ===== Hasil ===== -->
    <template v-else-if="stage === 'result' && set && result">
      <div class="practice__bar">
        <button
          type="button"
          class="practice__link"
          @click="backToMenu"
        >
          ← Pilih tes lain
        </button>
      </div>
      <h1
        id="practice-title"
        class="visually-hidden"
      >
        {{ heading }}
      </h1>
      <h2
        ref="focusTarget"
        class="practice__title practice__title--sub"
        tabindex="-1"
      >
        Hasil {{ set.code }}{{ retryOnly ? ' (ulang soal yang belum tepat)' : '' }}
      </h2>

      <div class="practice-result">
        <div class="practice-result__score">
          <svg
            class="practice-result__ring"
            viewBox="0 0 120 120"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r="52"
              class="practice-result__track"
            />
            <circle
              cx="60"
              cy="60"
              r="52"
              class="practice-result__value"
              :class="{ 'is-pass': result.passed ?? result.percent >= 70 }"
              :stroke-dasharray="ring.circumference"
              :stroke-dashoffset="ring.offset"
            />
          </svg>
          <p class="practice-result__percent">
            <strong>{{ result.percent }}%</strong>
            <span>{{ result.score }} dari {{ result.max }} poin</span>
          </p>
        </div>
        <div class="practice-result__summary">
          <p
            v-if="result.passed !== null"
            class="practice-result__status"
            :class="result.passed ? 'is-pass' : 'is-fail'"
          >
            {{ thresholdLabel(result.passed) }}
          </p>
          <p
            v-if="result.passed"
            class="practice-result__stamp"
          >
            Latihan
          </p>
          <div
            v-if="result.thresholdPercent !== null"
            class="practice-result__meter"
          >
            <span
              class="practice-result__fill"
              :style="{ width: `${result.percent}%` }"
            />
            <span
              class="practice-result__mark"
              :style="{ left: `${result.thresholdPercent}%` }"
            />
          </div>
          <p
            v-if="set.threshold"
            class="practice-result__note"
          >
            {{ set.threshold.label }} (≈ {{ result.thresholdPercent }}%). Latihan ini lebih pendek dari ujian asli, jadi dibandingkan secara persentase.
          </p>
          <ul class="practice-result__stats">
            <li><strong>{{ result.best }}</strong> {{ weighted ? 'bernilai 5' : 'benar' }}</li>
            <li><strong>{{ result.wrong }}</strong> {{ weighted ? 'di bawah 5' : 'salah' }}</li>
            <li><strong>{{ result.empty }}</strong> kosong</li>
            <li><strong>{{ formatClock(elapsed) }}</strong> waktu</li>
            <li v-if="hintsUsed">
              <strong>{{ hintsUsed }}</strong> petunjuk
            </li>
          </ul>
        </div>
      </div>

      <PracticeGuide
        :guide="set.guide"
        :message="line"
        :mood="mood"
        size="md"
      />

      <ArenaMascot
        v-if="resultEntry"
        class="practice__host practice__host--result"
        :entry="resultEntry"
      />

      <section
        class="practice-topics"
        aria-labelledby="practice-topics"
      >
        <h3 id="practice-topics">
          Per topik (terlemah dulu)
        </h3>
        <ul>
          <li
            v-for="t in result.topics"
            :key="t.topic"
          >
            <span class="practice-topics__name">{{ t.topic }}</span>
            <span class="practice-topics__count">{{ t.best }}/{{ t.count }} soal</span>
            <span
              class="practice-topics__bar"
              aria-hidden="true"
            ><i :style="{ width: `${t.max ? (t.score / t.max) * 100 : 0}%` }" /></span>
          </li>
        </ul>
      </section>

      <div class="practice-result__actions">
        <button
          type="button"
          class="practice__button practice__button--primary"
          @click="start()"
        >
          Ulangi semua soal
        </button>
        <button
          v-if="result.missedIds.length"
          type="button"
          class="practice__button"
          @click="start(result.missedIds)"
        >
          Ulangi {{ result.missedIds.length }} soal yang belum tepat
        </button>
        <button
          type="button"
          class="practice__button"
          @click="backToMenu"
        >
          Coba tes lain
        </button>
      </div>

      <section
        class="practice-review"
        aria-labelledby="practice-review"
      >
        <h3 id="practice-review">
          Pembahasan
        </h3>
        <details
          v-for="(q, qi) in questions"
          :key="q.id"
          class="practice-review__item"
          :class="answers[qi] !== null && q.options[answers[qi]!]!.score === q.best ? 'is-ok' : 'is-miss'"
        >
          <summary>
            <span class="practice-review__no">{{ qi + 1 }}</span>
            <span class="practice-review__prompt">{{ q.prompt }}</span>
            <span class="practice-review__verdict">{{ verdict(q, answers[qi] ?? null) }}</span>
          </summary>
          <ol class="practice-q__options practice-q__options--review">
            <li
              v-for="(opt, i) in q.options"
              :key="i"
            >
              <span
                class="practice-opt"
                :class="optionState(q, i, answers[qi] ?? null)"
              >
                <span class="practice-opt__letter">{{ LETTERS[i] }}</span>
                <span class="practice-opt__text">
                  {{ opt.text }}
                  <span
                    v-if="weighted || opt.score === q.best || answers[qi] === i"
                    class="practice-opt__badge"
                  >{{ weighted ? `Nilai ${opt.score}` : opt.score === q.best ? 'Benar' : 'Pilihanmu' }}</span>
                </span>
              </span>
            </li>
          </ol>
          <p v-if="q.explanation">
            {{ q.explanation }}
          </p>
          <p
            v-if="q.source"
            class="practice-q__source"
          >
            Dasar: {{ q.source }}
          </p>
        </details>
      </section>

      <section
        v-if="practice.reading?.length"
        class="practice__reading"
        aria-labelledby="practice-more"
      >
        <h3 id="practice-more">
          Pelajari lagi
        </h3>
        <ul>
          <li
            v-for="item in practice.reading"
            :key="item.href"
          >
            <a :href="item.href">{{ item.label }}</a>
          </li>
        </ul>
      </section>
    </template>
  </section>
</template>
