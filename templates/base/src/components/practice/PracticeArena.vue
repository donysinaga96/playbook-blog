<!--
  Arena latihan soal (ADR-014) untuk halaman ber-viewKey 'practice'.

    menu      kartu setiap set + pemandunya; skor terbaik dari perangkat
    briefing  pemandu menjelaskan aturan; pilih mode Belajar / Simulasi
    quiz      Belajar: pembahasan langsung per soal, petunjuk dari pemandu
              Simulasi: batas waktu, tanda ragu-ragu, peta nomor soal (CAT)
    result    skor vs ambang batas proporsional, per topik, pembahasan,
              ulangi semua atau hanya yang belum tepat

  Server merender menu saja (tanpa acak, tanpa localStorage) agar hidrasi
  bersih; semua keadaan latihan hidup di browser.
-->
<script setup lang="ts">
import type { PracticeSetView, PracticeView } from '@framework/template-kit'
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { browser, isTypingTarget, prefersReducedMotion, type FocusLike, type KeyLike, type ScrollLike } from './browser'
import { LETTERS, formatClock, pickLine, prepareAttempt, readProgress, saveProgress, scoreAttempt, type AttemptQuestion, type AttemptResult, type GuideMood, type SetProgress } from './engine'
import GuideCharacter from './GuideCharacter.vue'
import PracticeGuide from './PracticeGuide.vue'

const props = defineProps<{ practice: PracticeView }>()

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

const line = ref('')
const mood = ref<GuideMood>('idle')
let turn = 0

const progress = ref<Record<string, SetProgress | null>>({})
/** Pemandu yang menyapa di menu: mengikuti kartu yang disorot, bergilir sendiri sampai pembaca berinteraksi. */
const spotlight = ref(0)
let cycle: ReturnType<typeof setInterval> | null = null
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

function say(text: string, next: GuideMood = 'idle') {
  line.value = text
  mood.value = next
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

function stopCycle() {
  if (cycle) clearInterval(cycle)
  cycle = null
}

function highlight(index: number) {
  stopCycle()
  spotlight.value = index
}

function choose(key: string) {
  stopCycle()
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
  if (got === q.best) say(pickLine(g.correct, turn++), 'happy')
  else say(`${pickLine(g.wrong, turn++)}${weighted.value ? ` Pilihanmu bernilai ${got}.` : ''}`, 'sad')
}

function askHint() {
  const q = question.value
  if (!q?.hint) return
  hintsUsed.value++
  say(q.hint, 'think')
}

function go(index: number) {
  if (index < 0 || index >= questions.value.length) return
  current.value = index
  confirmFinish.value = false
  if (mode.value === 'learn' && !revealed.value[index]) say(`Soal ${index + 1}: ${questions.value[index]!.topic}. Baca pelan-pelan, ya.`, 'idle')
  void settle(false)
}

function toggleFlag() {
  flagged.value[current.value] = !flagged.value[current.value]
}

function requestFinish() {
  if (mode.value === 'exam' && answeredCount.value < questions.value.length) {
    confirmFinish.value = true
    say(`Masih ada ${questions.value.length - answeredCount.value} soal kosong. Soal kosong bernilai 0. Yakin selesai?`, 'think')
    return
  }
  finish(false)
}

function finish(timeUp: boolean) {
  stopClock()
  const s = set.value!
  const r = scoreAttempt(s, questions.value, answers.value)
  result.value = r
  // Mengulang sebagian soal tidak dicatat sebagai skor set.
  if (!retryOnly.value) progress.value[s.key] = saveProgress(s.key, r.percent)
  const pass = r.passed ?? r.percent >= 70
  say(`${timeUp ? 'Waktu habis! ' : ''}${pass ? s.guide.finishPass : s.guide.finishFail}`, pass ? 'happy' : 'sad')
  confirmFinish.value = false
  stage.value = 'result'
  void settle()
}

/* ---------- Hasil ----------------------------------------------------- */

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
  if (stage.value !== 'quiz' || event.ctrlKey || event.metaKey || event.altKey) return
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
  if (!reducedMotion && props.practice.sets.length > 1) {
    cycle = setInterval(() => {
      spotlight.value = (spotlight.value + 1) % props.practice.sets.length
    }, 5000)
  }
  browser.addEventListener?.('keydown', onKey)
})

onBeforeUnmount(() => {
  stopCycle()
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
    <!-- ===== Menu ===== -->
    <template v-if="stage === 'menu'">
      <div class="practice__stage">
        <h2
          id="practice-title"
          ref="focusTarget"
          class="practice__title"
          tabindex="-1"
        >
          {{ practice.title }}
        </h2>
        <p class="practice__intro">
          {{ practice.intro }}
        </p>
        <PracticeGuide
          class="practice__host"
          :guide="menuGuide.guide"
          :message="menuGuide.guide.greeting"
          mood="wave"
          size="lg"
          :live="false"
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

      <ul class="practice__cards">
        <li
          v-for="(s, i) in practice.sets"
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
          <p
            v-if="progress[s.key]"
            class="practice-card__progress"
          >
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
        <h3 id="practice-facts">
          Ketentuan resmi SKD
        </h3>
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
      <h2
        id="practice-title"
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
          <span class="practice-mode__name">Belajar</span>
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
          <span class="practice-mode__name">Simulasi CAT</span>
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

      <div class="practice__play">
        <PracticeGuide
          class="practice__coach"
          :guide="set.guide"
          :message="line"
          :mood="mood"
          size="sm"
        />

        <div class="practice-q">
          <p class="practice-q__meta">
            <span>Soal {{ current + 1 }} dari {{ questions.length }}</span>
            <span class="practice-q__topic">{{ question.topic }}</span>
          </p>
          <h3
            ref="focusTarget"
            class="practice-q__prompt"
            tabindex="-1"
          >
            {{ question.prompt }}
          </h3>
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

          <div
            v-if="confirmFinish"
            class="practice-q__confirm"
            role="alertdialog"
            aria-labelledby="practice-confirm"
          >
            <p id="practice-confirm">
              Masih ada {{ questions.length - answeredCount }} soal kosong.
            </p>
            <button
              type="button"
              class="practice__button"
              @click="confirmFinish = false"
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
        </div>
      </div>

      <nav
        v-if="mode === 'exam' || questions.length > 1"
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
          {{ i + 1 }}
        </button>
        <button
          v-if="mode === 'exam'"
          type="button"
          class="practice__button practice__button--primary practice__grid-finish"
          @click="requestFinish"
        >
          Selesai
        </button>
      </nav>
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
      <h2
        id="practice-title"
        ref="focusTarget"
        class="practice__title practice__title--sub"
        tabindex="-1"
      >
        Hasil {{ set.code }}{{ retryOnly ? ' (ulang soal yang belum tepat)' : '' }}
      </h2>

      <div class="practice-result">
        <div
          v-if="result.passed"
          class="practice__confetti"
          aria-hidden="true"
        >
          <i
            v-for="n in 18"
            :key="n"
          />
        </div>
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
            {{ result.passed ? 'Melewati ambang batas (proporsional)' : 'Belum melewati ambang batas (proporsional)' }}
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
    </template>
  </section>
</template>
