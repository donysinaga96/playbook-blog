// Definisi workflow n8n (node + sambungan). build.mjs menulisnya ke
// n8n/workflows/*.json. Tidak ada credential atau nama site di sini: kode site,
// chat Telegram, dan model diisi dari .env VPS saat impor (render.mjs).

/** ID tetap agar impor ulang memperbarui workflow/credential yang sama. */
export const IDS = {
  errorWorkflow: 'pbkErrorHandler0',
  pipeline: 'pbkContentPipe01',
  credAgentApi: 'pbkAgentApiCred0',
  credGemini: 'pbkGeminiApiKey0',
  credTelegram: 'pbkTelegramBot00',
}

export const CREDENTIALS = {
  agentApi: { httpHeaderAuth: { id: IDS.credAgentApi, name: 'Playbook Agent API' } },
  gemini: { httpHeaderAuth: { id: IDS.credGemini, name: 'Gemini API' } },
  telegram: { telegramApi: { id: IDS.credTelegram, name: 'Telegram Playbook' } },
}

const GEMINI_URL = '={{ $json.cfg.geminiBaseUrl }}/models/{{ $json.gemini.model }}:generateContent'
const AGENT_URL = (path) => `={{ $json.cfg.apiUrl }}/api/internal/agent/sites/{{ $json.siteCode }}${path}`

/** Respons lengkap (status + body) dan tidak pernah galat karena status HTTP. */
const fullResponse = (format = 'json', extra = {}) => ({ response: { response: { fullResponse: true, neverError: true, responseFormat: format, ...extra } } })

function code(name, key, position) {
  return { name, key, type: 'n8n-nodes-base.code', typeVersion: 2, position, parameters: {} }
}

function gemini(name, position) {
  return {
    name,
    type: 'n8n-nodes-base.httpRequest',
    typeVersion: 4.2,
    position,
    parameters: {
      method: 'POST',
      url: GEMINI_URL,
      authentication: 'genericCredentialType',
      genericAuthType: 'httpHeaderAuth',
      sendBody: true,
      specifyBody: 'json',
      jsonBody: '={{ JSON.stringify($json.gemini.request) }}',
      options: { timeout: 180_000 },
    },
    credentials: CREDENTIALS.gemini,
    // 429/5xx Gemini (kuota per menit): coba lagi dengan jeda.
    retryOnFail: true,
    maxTries: 4,
    waitBetweenTries: 5_000,
  }
}

function agentHttp(name, position, { method = 'GET', path, body, multipart, retry = false }) {
  const parameters = {
    method,
    url: AGENT_URL(path),
    authentication: 'genericCredentialType',
    genericAuthType: 'httpHeaderAuth',
    options: { timeout: 60_000, ...fullResponse() },
  }
  if (body) Object.assign(parameters, { sendBody: true, specifyBody: 'json', jsonBody: body })
  if (multipart) Object.assign(parameters, { sendBody: true, contentType: 'multipart-form-data', bodyParameters: { parameters: multipart } })
  return {
    name, type: 'n8n-nodes-base.httpRequest', typeVersion: 4.2, position, parameters,
    credentials: CREDENTIALS.agentApi,
    ...(retry ? { retryOnFail: true, maxTries: 3, waitBetweenTries: 5_000 } : {}),
  }
}

function switchNode(name, outputs, position) {
  return {
    name, type: 'n8n-nodes-base.switch', typeVersion: 3.2, position,
    parameters: { mode: 'expression', numberOutputs: outputs, output: '={{ $json.routeIndex }}' },
  }
}

function telegram(name, position, chatId) {
  return {
    name, type: 'n8n-nodes-base.telegram', typeVersion: 1.2, position,
    parameters: { chatId, text: '={{ $json.message }}', additionalFields: { appendAttribution: false, disable_web_page_preview: true } },
    credentials: CREDENTIALS.telegram,
  }
}

/** Sambungan: [dari, ke] atau [dari, ke, outputIndex]. */
function connect(pairs) {
  const out = {}
  for (const [from, to, index = 0] of pairs) {
    const main = (out[from] ??= { main: [] }).main
    while (main.length <= index) main.push([])
    main[index].push({ node: to, type: 'main', index: 0 })
  }
  return out
}

export function errorHandler() {
  const nodes = [
    { name: 'Error Trigger', type: 'n8n-nodes-base.errorTrigger', typeVersion: 1, position: [0, 0], parameters: {} },
    code('Pesan galat', 'errorMessage', [220, 0]),
    switchNode('Telegram diatur?', 2, [440, 0]),
    telegram('Kabari galat', [660, -80], '={{ $json.chatId }}'),
    { name: 'Tanpa notifikasi', type: 'n8n-nodes-base.noOp', typeVersion: 1, position: [660, 80], parameters: {} },
  ]
  return {
    id: IDS.errorWorkflow,
    name: 'Playbook: notifikasi galat otomasi',
    nodes,
    connections: connect([
      ['Error Trigger', 'Pesan galat'],
      ['Pesan galat', 'Telegram diatur?'],
      ['Telegram diatur?', 'Kabari galat', 0],
      ['Telegram diatur?', 'Tanpa notifikasi', 1],
    ]),
    settings: { executionOrder: 'v1', timezone: 'Asia/Jakarta' },
  }
}

export function contentPipeline() {
  const nodes = [
    {
      name: 'Jadwal 06:00 & 15:00 WIB', type: 'n8n-nodes-base.scheduleTrigger', typeVersion: 1.2, position: [0, -160],
      parameters: { rule: { interval: [{ field: 'cronExpression', expression: '0 6,15 * * *' }] } },
    },
    { name: 'Jalankan manual', type: 'n8n-nodes-base.manualTrigger', typeVersion: 1, position: [0, 0], parameters: {} },
    {
      name: 'Form topik', type: 'n8n-nodes-base.formTrigger', typeVersion: 2.2, position: [0, 160],
      webhookId: '6f1d3c52-8a4e-4d1b-9f57-2b9c0e7a4d11',
      parameters: {
        formTitle: 'Buat artikel otomatis',
        formDescription: 'Hasilnya masuk Antrian terbit Playbook dan tetap perlu disetujui di admin.',
        formFields: {
          values: [
            { fieldLabel: 'Kode site', placeholder: 'kosong = bergiliran sesuai daftar siteCodes' },
            { fieldLabel: 'Topik', fieldType: 'textarea', placeholder: 'kosong = AI memilih topik sendiri' },
          ],
        },
        options: {},
      },
    },
    code('Config', 'config', [240, 0]),
    agentHttp('Ambil konteks', [460, 0], { path: '/context' }),
    code('Cek konteks', 'checkContext', [680, 0]),
    code('Prompt riset', 'researchRequest', [900, 0]),
    gemini('Gemini: riset', [1120, 0]),
    code('Hasil riset', 'researchResult', [1340, 0]),
    {
      name: 'Ambil sumber', type: 'n8n-nodes-base.httpRequest', typeVersion: 4.2, position: [1560, 0],
      parameters: {
        url: '={{ $json.url }}',
        sendHeaders: true,
        headerParameters: { parameters: [{ name: 'User-Agent', value: '={{ $json.userAgent }}' }, { name: 'Accept', value: 'text/html,application/xhtml+xml,text/plain;q=0.9' }] },
        options: { timeout: 20_000, redirect: { redirect: { maxRedirects: 5 } }, ...fullResponse('text') },
      },
      onError: 'continueRegularOutput',
    },
    code('Sumber terverifikasi', 'verifiedSources', [1780, 0]),
    code('Prompt penulis', 'writerRequest', [2000, 0]),
    gemini('Gemini: tulis', [2220, 0]),
    code('Draf', 'draft', [2440, 0]),
    agentHttp('Validasi Playbook', [2660, 0], { method: 'POST', path: '/generated', body: '={{ JSON.stringify($json.validation) }}' }),
    code('Gabung validasi', 'afterValidation', [2880, 0]),
    switchNode('Lolos format?', 3, [3100, 0]),
    code('Prompt cek fakta', 'factCheckRequest', [3320, -160]),
    gemini('Gemini: cek fakta', [3540, -160]),
    code('Hasil cek fakta', 'factCheckResult', [3760, -160]),
    switchNode('Lolos fakta?', 3, [3980, -160]),
    code('Prompt editor', 'editorRequest', [3320, 200]),
    gemini('Gemini: perbaiki', [3540, 200]),
    code('Gagal pemeriksaan', 'fail', [3320, 400]),
    code('Cari gambar', 'imageSearch', [4200, -160]),
    switchNode('Ada kata kunci gambar?', 2, [4420, -160]),
    {
      name: 'Wikimedia: cari', type: 'n8n-nodes-base.httpRequest', typeVersion: 4.2, position: [4640, -240],
      parameters: {
        url: '={{ $json.imageSearchUrl }}',
        sendHeaders: true,
        headerParameters: { parameters: [{ name: 'User-Agent', value: '={{ $json.cfg.userAgent }}' }] },
        options: { timeout: 30_000, ...fullResponse() },
      },
      onError: 'continueRegularOutput',
    },
    code('Pilih gambar', 'imagePick', [4860, -160]),
    switchNode('Ada gambar?', 2, [5080, -160]),
    {
      name: 'Unduh gambar', type: 'n8n-nodes-base.httpRequest', typeVersion: 4.2, position: [5300, -240],
      parameters: {
        url: '={{ $json.image.downloadUrl }}',
        sendHeaders: true,
        headerParameters: { parameters: [{ name: 'User-Agent', value: '={{ $json.cfg.userAgent }}' }] },
        options: { timeout: 60_000, response: { response: { responseFormat: 'file', outputPropertyName: 'data' } } },
      },
      onError: 'continueRegularOutput',
    },
    agentHttp('Unggah gambar', [5520, -240], {
      method: 'POST',
      path: '/media',
      multipart: [
        { parameterType: 'formBinaryData', name: 'file', inputDataFieldName: 'data' },
        { name: 'slugHint', value: "={{ $('Pilih gambar').first().json.answer.slug }}" },
      ],
    }),
    code('Siapkan kiriman', 'submission', [5740, -160]),
    agentHttp('Kirim ke Antrian terbit', [5960, -160], { method: 'POST', path: '/generated', body: '={{ JSON.stringify($json.submission) }}', retry: true }),
    code('Hasil kirim', 'submitResult', [6180, -160]),
    switchNode('Kabari?', 3, [6400, -160]),
    telegram('Kabari redaksi', [6620, -240], '={{ $json.cfg.telegramChatId }}'),
    { name: 'Selesai', type: 'n8n-nodes-base.noOp', typeVersion: 1, position: [6620, -80], parameters: {} },
  ]
  // "Unggah gambar" menerima item dari "Unduh gambar" yang tidak membawa state:
  // URL-nya dari $('Pilih gambar').
  const upload = nodes.find((n) => n.name === 'Unggah gambar')
  upload.parameters.url = "={{ $('Pilih gambar').first().json.cfg.apiUrl }}/api/internal/agent/sites/{{ $('Pilih gambar').first().json.siteCode }}/media"

  return {
    id: IDS.pipeline,
    name: 'Playbook: pipeline konten otomatis',
    nodes,
    connections: connect([
      ['Jadwal 06:00 & 15:00 WIB', 'Config'],
      ['Jalankan manual', 'Config'],
      ['Form topik', 'Config'],
      ['Config', 'Ambil konteks'],
      ['Ambil konteks', 'Cek konteks'],
      ['Cek konteks', 'Prompt riset'],
      ['Prompt riset', 'Gemini: riset'],
      ['Gemini: riset', 'Hasil riset'],
      ['Hasil riset', 'Ambil sumber'],
      ['Ambil sumber', 'Sumber terverifikasi'],
      ['Sumber terverifikasi', 'Prompt penulis'],
      ['Prompt penulis', 'Gemini: tulis'],
      ['Gemini: tulis', 'Draf'],
      ['Draf', 'Validasi Playbook'],
      ['Validasi Playbook', 'Gabung validasi'],
      ['Gabung validasi', 'Lolos format?'],
      ['Lolos format?', 'Prompt cek fakta', 0],
      ['Lolos format?', 'Prompt editor', 1],
      ['Lolos format?', 'Gagal pemeriksaan', 2],
      ['Prompt cek fakta', 'Gemini: cek fakta'],
      ['Gemini: cek fakta', 'Hasil cek fakta'],
      ['Hasil cek fakta', 'Lolos fakta?'],
      ['Lolos fakta?', 'Cari gambar', 0],
      ['Lolos fakta?', 'Prompt editor', 1],
      ['Lolos fakta?', 'Gagal pemeriksaan', 2],
      ['Prompt editor', 'Gemini: perbaiki'],
      ['Gemini: perbaiki', 'Draf'],
      ['Cari gambar', 'Ada kata kunci gambar?'],
      ['Ada kata kunci gambar?', 'Wikimedia: cari', 0],
      ['Ada kata kunci gambar?', 'Siapkan kiriman', 1],
      ['Wikimedia: cari', 'Pilih gambar'],
      ['Pilih gambar', 'Ada gambar?'],
      ['Ada gambar?', 'Unduh gambar', 0],
      ['Ada gambar?', 'Siapkan kiriman', 1],
      ['Unduh gambar', 'Unggah gambar'],
      ['Unggah gambar', 'Siapkan kiriman'],
      ['Siapkan kiriman', 'Kirim ke Antrian terbit'],
      ['Kirim ke Antrian terbit', 'Hasil kirim'],
      ['Hasil kirim', 'Kabari?'],
      ['Kabari?', 'Kabari redaksi', 0],
      ['Kabari?', 'Kirim ke Antrian terbit', 1],
      ['Kabari?', 'Selesai', 2],
    ]),
    settings: { executionOrder: 'v1', timezone: 'Asia/Jakarta', errorWorkflow: IDS.errorWorkflow, saveManualExecutions: true },
  }
}
