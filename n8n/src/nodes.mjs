// Isi Code node workflow n8n. Setiap entri: `run`, badan node yang memakai
// variabel global n8n ($input, $, $json, $runIndex, $execution), dan
// `config: true` bila node memakai `cfg`. build.mjs menulisnya sebagai
// `<fungsi lib yang dipakai, transitif>\n<cfg>\nreturn (<run>)()`.
//
// State satu artikel dibawa di item JSON dari node ke node. Node HTTP
// mengganti isi item dengan respons, jadi Code node sesudahnya mengambil
// state dari node sebelum HTTP itu lewat $('Nama node').

/* global $input, $, $json, $runIndex, $execution, cfg */

/** Bawaan Config; nilai dari .env VPS masuk lewat OVERRIDES (n8n/render.mjs). */
export const DEFAULT_CONFIG = {
  siteCodes: [],
  apiUrl: 'http://app:3000',
  authorSlug: '',
  telegramChatId: '',
  geminiBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
  models: { research: 'gemini-flash-latest', writer: 'gemini-flash-latest', checker: 'gemini-flash-latest', editor: 'gemini-flash-latest' },
  minWords: 600,
  maxWords: 1200,
  maxFixAttempts: 2,
  maxSources: 6,
  image: { enabled: true, commonsApiUrl: 'https://commons.wikimedia.org/w/api.php', minWidth: 800 },
  userAgent: 'PlaybookContentBot/1.0 (otomasi redaksi; +n8n)',
}

export const CODE = {
  config: {
    config: true,
    run: function () {
      const input = $input.first()?.json ?? {}
      // Form trigger: field berlabel "Kode site" dan "Topik".
      const topic = String(input['Topik'] ?? input.topic ?? '').trim()
      const siteCode = pickSiteCode(cfg.siteCodes, new Date(), input['Kode site'] ?? input.siteCode)
      return [{ json: { cfg, siteCode, topic, trigger: input['formMode'] ? 'form' : (input.timestamp ? 'jadwal' : 'manual') } }]
    },
  },

  checkContext: {
    run: function () {
      const state = $('Config').first().json
      const res = $json
      if (res.statusCode !== 200) {
        throw new Error(`Konteks site ${state.siteCode} gagal diambil: HTTP ${res.statusCode} ${JSON.stringify(res.body ?? '').slice(0, 200)}`)
      }
      const ctx = res.body
      if (ctx.specBlocker) throw new Error(`Site ${state.siteCode} belum siap untuk otomasi: ${ctx.specBlocker}`)
      return [{ json: { ...state, ctx } }]
    },
  },

  researchRequest: {
    run: function () {
      const s = $json
      const { system, prompt } = researchPrompt(s.ctx, { topic: s.topic, now: new Date(), maxSources: s.cfg.maxSources })
      return [{ json: { ...s, gemini: { model: s.cfg.models.research, request: geminiRequest({ system, prompt, search: true, temperature: 0.3 }) } } }]
    },
  },

  researchResult: {
    run: function () {
      const s = $('Prompt riset').first().json
      const research = parseResearch(geminiText($json), s.ctx, { maxSources: s.cfg.maxSources })
      return research.sources.map((source) => ({ json: { url: source.url, source, research, userAgent: s.cfg.userAgent } }))
    },
  },

  verifiedSources: {
    run: function () {
      const { gemini, ...s } = $('Prompt riset').first().json
      void gemini
      const candidates = $('Hasil riset').all().map((i) => i.json.source)
      const research = $('Hasil riset').first().json.research
      const responses = $input.all().map((i) => i.json)
      const { verified, rejected } = verifySources(candidates, responses)
      if (!verified.length) {
        throw new Error(`Tidak ada sumber yang bisa dibuka untuk "${research.title}": ${rejected.map((r) => `${r.url} (${r.reason})`).join(', ')}`)
      }
      return [{ json: { ...s, research, sources: verified, rejected } }]
    },
  },

  writerRequest: {
    run: function () {
      const s = $json
      const { system, prompt } = writerPrompt(s.ctx, s.research, s.sources, { now: new Date(), minWords: s.cfg.minWords, maxWords: s.cfg.maxWords })
      return [{ json: { ...s, gemini: { model: s.cfg.models.writer, request: geminiRequest({ system, prompt, json: true, temperature: 0.5 }) } } }]
    },
  },

  // Dipanggil dari Writer (run 0) dan dari Editor (run 1, 2, ...).
  draft: {
    run: function () {
      const base = $('Sumber terverifikasi').first().json
      const attempt = $runIndex
      let answer = null
      let issues
      try {
        answer = parseJsonLoose(geminiText($json), 'draf')
        issues = precheckAnswer(answer, { sources: base.sources, minWords: base.cfg.minWords, maxWords: base.cfg.maxWords })
      } catch (error) {
        issues = [{ field: '', message: error.message }]
      }
      const payload = answer ? answerToPayload(answer, { author: base.cfg.authorSlug || null }) : { version: 1 }
      const validation = { externalId: externalIdFor($execution.id, `cek-${attempt}`), payload, dryRun: true }
      return [{ json: { ...base, attempt, answer, issues, validation } }]
    },
  },

  afterValidation: {
    run: function () {
      const d = $('Draf').item.json
      const issues = [...d.issues, ...(playbookIssues($json) ?? [])]
      // 0 = cek fakta, 1 = perbaiki, 2 = gagal
      const routeIndex = issues.length === 0 ? 0 : d.attempt < d.cfg.maxFixAttempts ? 1 : 2
      const { validation, ...rest } = d
      void validation
      return [{ json: { ...rest, issues, stage: 'format', routeIndex } }]
    },
  },

  factCheckRequest: {
    run: function () {
      const s = $json
      const { system, prompt } = factCheckPrompt(s.answer, s.sources)
      return [{ json: { ...s, gemini: { model: s.cfg.models.checker, request: geminiRequest({ system, prompt, json: true, temperature: 0.1 }) } } }]
    },
  },

  factCheckResult: {
    run: function () {
      const { gemini, ...d } = $('Prompt cek fakta').item.json
      void gemini
      const factCheck = parseFactCheck(geminiText($json))
      // 0 = gambar, 1 = perbaiki, 2 = gagal
      const routeIndex = factCheck.passed ? 0 : d.attempt < d.cfg.maxFixAttempts ? 1 : 2
      return [{ json: { ...d, factCheck, issues: factCheck.issues, stage: 'fakta', routeIndex } }]
    },
  },

  editorRequest: {
    run: function () {
      const s = $json
      const { system, prompt } = editorPrompt(s.ctx, s.answer ?? {}, s.issues, s.sources, { minWords: s.cfg.minWords, maxWords: s.cfg.maxWords })
      return [{ json: { ...s, gemini: { model: s.cfg.models.editor, request: geminiRequest({ system, prompt, json: true, temperature: 0.3 }) } } }]
    },
  },

  fail: {
    run: function () {
      const d = $json
      const list = d.issues.slice(0, 8).map((i) => `${i.field ? `[${i.field}] ` : ''}${i.message}`).join('; ')
      throw new Error(`Artikel "${d.answer?.title ?? d.research?.title}" untuk ${d.siteCode} TIDAK dikirim: masih gagal pemeriksaan ${d.stage === 'fakta' ? 'fakta' : 'format'} setelah ${d.attempt} perbaikan. Temuan: ${list}`)
    },
  },

  imageSearch: {
    run: function () {
      const { routeIndex, issues, ...s } = $json
      void routeIndex
      void issues
      const query = s.research.imageQuery
      let url = ''
      if (s.cfg.image.enabled && query) {
        // Query disusun manual: sandbox Code node tidak punya kelas query string bawaan.
        const params = {
          action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: '10',
          gsrsearch: `filetype:bitmap ${query}`, prop: 'imageinfo', iiprop: 'url|mime|size|extmetadata', iiurlwidth: '1600',
        }
        url = `${s.cfg.image.commonsApiUrl}?${Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`
      }
      return [{ json: { ...s, imageSearchUrl: url, routeIndex: url ? 0 : 1 } }]
    },
  },

  imagePick: {
    run: function () {
      const s = $('Cari gambar').first().json
      const res = $json
      const image = res.statusCode === 200 ? pickCommonsImage(res.body, { minWidth: s.cfg.image.minWidth }) : null
      const imageNote = image ? null : `Tanpa gambar sampul: tidak ada foto berlisensi bebas untuk "${s.research.imageQuery}" (pasang manual bila perlu).`
      return [{ json: { ...s, image, imageNote, routeIndex: image ? 0 : 1 } }]
    },
  },

  // Dari "Unggah gambar" (ada gambar) atau langsung dari "Pilih gambar" (tanpa gambar).
  submission: {
    run: function () {
      // "Pilih gambar" tidak jalan bila tidak ada kata kunci gambar.
      const s = $('Pilih gambar').isExecuted ? $('Pilih gambar').first().json : { ...$('Cari gambar').first().json, image: null, imageNote: 'Tanpa gambar sampul: pencarian gambar dimatikan atau tanpa kata kunci.' }
      const res = $json
      let cover = null
      let imageNote = s.imageNote
      if (s.image && res.statusCode === 201) {
        cover = {
          storageKey: res.body.storageKey,
          altText: (s.image.description || s.image.title || s.answer.title).slice(0, 500),
          credit: s.image.credit,
          sourceUrl: s.image.sourceUrl,
        }
      } else if (s.image) {
        imageNote = `Tanpa gambar sampul: unggah gambar ke Playbook gagal (HTTP ${res.statusCode ?? res.error?.message ?? '?'}).`
      }
      const models = [...new Set(Object.values(s.cfg.models))].join(', ')
      const payload = answerToPayload(s.answer, { author: s.cfg.authorSlug || null, image: cover })
      const agentNote = buildAgentNote({ answer: s.answer, factCheck: s.factCheck, sources: s.sources, rejected: s.rejected, models, attempts: s.attempt, imageNote })
      const submission = { externalId: externalIdFor($execution.id, s.answer.slug), payload, agentNote }
      return [{ json: { cfg: s.cfg, siteCode: s.siteCode, site: s.ctx.site, factCheck: s.factCheck, imageNote, submission } }]
    },
  },

  submitResult: {
    run: function () {
      const s = $('Siapkan kiriman').first().json
      const res = $json
      const status = res.statusCode
      if (status === 201 || status === 200) {
        const b = res.body
        const message = [
          `${b.duplicate ? 'Sudah ada di' : 'Masuk'} Antrian terbit ${s.site.name}: ${s.submission.payload.title}`,
          s.factCheck?.summary ? `Cek fakta: ${s.factCheck.summary}` : '',
          s.imageNote ?? '',
          b.warnings?.length ? `Peringatan: ${b.warnings.map((w) => w.message).join('; ')}` : '',
          `Tinjau: ${b.adminReviewUrl ?? b.adminReviewPath}`,
        ].filter(Boolean).join('\n')
        // 0 = kabari Telegram, 2 = selesai tanpa notifikasi
        return [{ json: { ...s, result: b, message, routeIndex: s.cfg.telegramChatId ? 0 : 2 } }]
      }
      if (status === 409 && $runIndex === 0) {
        // Slug baru saja dipakai artikel lain: coba sekali dengan akhiran -2.
        const payload = { ...s.submission.payload, slug: `${s.submission.payload.slug}-2`.slice(0, 120) }
        return [{ json: { ...s, submission: { ...s.submission, payload }, routeIndex: 1 } }]
      }
      throw new Error(`Kirim ke Antrian terbit ${s.siteCode} gagal: HTTP ${status} ${JSON.stringify(res.body ?? res.error ?? '').slice(0, 400)}`)
    },
  },

  errorMessage: {
    config: true,
    run: function () {
      const e = $json
      const exec = e.execution ?? {}
      const message = [
        `GAGAL: workflow "${e.workflow?.name ?? '?'}"`,
        exec.lastNodeExecuted ? `Node: ${exec.lastNodeExecuted}` : '',
        `Galat: ${exec.error?.message ?? e.trigger?.error?.message ?? 'tidak diketahui'}`.slice(0, 3_000),
        exec.id ? `Eksekusi: ${exec.id}${exec.url ? ` (${exec.url})` : ''}` : '',
      ].filter(Boolean).join('\n')
      return [{ json: { message, chatId: cfg.telegramChatId, routeIndex: cfg.telegramChatId ? 0 : 1 } }]
    },
  },
}
