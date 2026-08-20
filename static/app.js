const config = window.__APP_CONFIG__ || {};

const HINDI_PHRASE_MAP = [
  ["good morning", "सुप्रभात"],
  ["good afternoon", "शुभ दोपहर"],
  ["good evening", "शुभ संध्या"],
  ["good night", "शुभ रात्रि"],
  ["thank you very much", "बहुत धन्यवाद"],
  ["thank you", "धन्यवाद"],
  ["my name is", "मेरा नाम है"],
  ["how are you", "आप कैसे हैं"],
  ["what is your name", "आपका नाम क्या है"],
  ["please help me", "कृपया मेरी मदद कीजिए"],
];

const HINDI_WORD_MAP = {
  a: "एक",
  about: "के बारे में",
  after: "के बाद",
  again: "फिर",
  and: "और",
  app: "ऐप",
  are: "हैं",
  as: "जैसे",
  at: "पर",
  audio: "ऑडियो",
  be: "होना",
  because: "क्योंकि",
  before: "से पहले",
  better: "बेहतर",
  by: "द्वारा",
  can: "सकना",
  cannot: "नहीं कर सकते",
  close: "बंद करें",
  copy: "कॉपी करें",
  dashboard: "डैशबोर्ड",
  database: "डेटाबेस",
  day: "दिन",
  delete: "हटाएँ",
  do: "करना",
  does: "करता है",
  english: "अंग्रेज़ी",
  email: "ईमेल",
  evening: "शाम",
  family: "परिवार",
  for: "के लिए",
  from: "से",
  good: "अच्छा",
  goodnight: "शुभ रात्रि",
  goodmorning: "सुप्रभात",
  hello: "नमस्ते",
  help: "मदद",
  hi: "नमस्ते",
  history: "इतिहास",
  home: "घर",
  how: "कैसे",
  i: "मैं",
  if: "यदि",
  in: "में",
  is: "है",
  it: "यह",
  language: "भाषा",
  last: "आख़िरी",
  later: "बाद में",
  listen: "सुनना",
  me: "मुझे",
  meeting: "बैठक",
  minute: "मिनट",
  my: "मेरा",
  name: "नाम",
  need: "ज़रूरत",
  no: "नहीं",
  not: "नहीं",
  now: "अभी",
  office: "ऑफ़िस",
  okay: "ठीक है",
  ok: "ठीक है",
  open: "खोलें",
  or: "या",
  our: "हमारा",
  please: "कृपया",
  problem: "समस्या",
  project: "प्रोजेक्ट",
  read: "पढ़ना",
  record: "रिकॉर्ड",
  save: "सहेजें",
  search: "खोज",
  second: "सेकंड",
  see: "देखना",
  she: "वह",
  should: "चाहिए",
  speak: "बोलना",
  start: "शुरू",
  stop: "रोकें",
  support: "सहायता",
  text: "पाठ",
  thank: "धन्यवाद",
  thanks: "धन्यवाद",
  that: "वह",
  the: "",
  this: "यह",
  those: "वे",
  time: "समय",
  today: "आज",
  tomorrow: "कल",
  transcript: "लिप्यंतरण",
  translate: "अनुवाद",
  transcribe: "लिप्यंतरण",
  transcription: "लिप्यंतरण",
  understand: "समझना",
  update: "अपडेट",
  user: "उपयोगकर्ता",
  video: "वीडियो",
  want: "चाहना",
  we: "हम",
  welcome: "स्वागत है",
  what: "क्या",
  when: "कब",
  where: "कहाँ",
  who: "कौन",
  why: "क्यों",
  with: "के साथ",
  work: "काम",
  world: "दुनिया",
  write: "लिखना",
  yes: "हाँ",
  you: "आप",
  your: "आपका",
};

const HINDI_CONSONANT_MAP = {
  b: "ब",
  c: "क",
  d: "द",
  f: "फ",
  g: "ग",
  h: "ह",
  j: "ज",
  k: "क",
  l: "ल",
  m: "म",
  n: "न",
  p: "प",
  q: "क",
  r: "र",
  s: "स",
  t: "त",
  v: "व",
  w: "व",
  x: "क्स",
  y: "य",
  z: "ज़",
};

const HINDI_CONSONANT_DIGRAPHS = [
  ["chh", "छ"],
  ["sh", "श"],
  ["ch", "च"],
  ["ph", "फ"],
  ["th", "थ"],
  ["kh", "ख"],
  ["gh", "घ"],
  ["bh", "भ"],
  ["dh", "ध"],
  ["jh", "झ"],
  ["wh", "व"],
  ["qu", "क्व"],
  ["ng", "ङ्ग"],
  ["ck", "क"],
];

const HINDI_VOWEL_DIGRAPHS = [
  ["aa", "ा", "आ"],
  ["ee", "ी", "ई"],
  ["ii", "ी", "ई"],
  ["oo", "ू", "ऊ"],
  ["ai", "ै", "ऐ"],
  ["au", "ौ", "औ"],
  ["oa", "ो", "ओ"],
  ["ea", "े", "ए"],
  ["ie", "ी", "ई"],
  ["ou", "ौ", "औ"],
];

const HINDI_VOWEL_START_MAP = {
  a: "अ",
  aa: "आ",
  e: "ए",
  ee: "ई",
  i: "इ",
  ii: "ई",
  o: "ओ",
  oo: "ऊ",
  u: "उ",
  ai: "ऐ",
  au: "औ",
};

const HINDI_MATRA_MAP = {
  a: "",
  aa: "ा",
  e: "े",
  ee: "ी",
  i: "ि",
  ii: "ी",
  o: "ो",
  oo: "ू",
  u: "ु",
  uu: "ू",
  ai: "ै",
  au: "ौ",
};

const state = {
  records: [],
  stats: config.initialStats || {},
  mediaStream: null,
  mediaRecorder: null,
  recognition: null,
  chunkQueue: Promise.resolve(),
  liveText: "",
  activeEditRecord: null,
  startedAt: null,
  timerHandle: null,
  isRecording: false,
  isSaving: false,
  isStopping: false,
  mode: "idle",
};

const elements = {};

document.addEventListener("DOMContentLoaded", () => {
  cacheElements();
  initTheme();
  bindEvents();
  syncStats(state.stats);
  syncLiveTranscript();
  loadDashboard();
});

function cacheElements() {
  elements.themeToggleBtn = document.getElementById("theme-toggle-btn");
  elements.themeIcon = document.getElementById("theme-icon");
  elements.themeText = document.getElementById("theme-text");
  elements.startBtn = document.getElementById("start-btn");
  elements.stopBtn = document.getElementById("stop-btn");
  elements.clearBtn = document.getElementById("clear-btn");
  elements.copyBtn = document.getElementById("copy-live-btn");
  elements.searchInput = document.getElementById("search-input");
  elements.titleInput = document.getElementById("session-title");
  elements.languageSelect = document.getElementById("language-select");
  elements.liveTranscript = document.getElementById("live-transcript");
  elements.historyBody = document.getElementById("history-body");
  elements.emptyState = document.getElementById("empty-state");
  elements.statusPill = document.getElementById("status-pill");
  elements.timerValue = document.getElementById("timer-value");
  elements.meterBar = document.getElementById("meter-bar");
  elements.toast = document.getElementById("toast");
  elements.statSessions = document.getElementById("stat-sessions");
  elements.statWords = document.getElementById("stat-words");
  elements.statLatestTitle = document.getElementById("stat-latest-title");
  elements.statLatestTime = document.getElementById("stat-latest-time");
  elements.editModal = document.getElementById("edit-modal");
  elements.editForm = document.getElementById("edit-form");
  elements.editId = document.getElementById("edit-id");
  elements.editTitle = document.getElementById("edit-title");
  elements.editLanguage = document.getElementById("edit-language");
  elements.editTranscript = document.getElementById("edit-transcript");
  elements.deleteRecordBtn = document.getElementById("delete-record-btn");
}

function bindEvents() {
  if (elements.themeToggleBtn) {
    elements.themeToggleBtn.addEventListener("click", toggleTheme);
  }
  elements.startBtn.addEventListener("click", startRecording);
  elements.stopBtn.addEventListener("click", stopRecording);
  elements.clearBtn.addEventListener("click", clearDraft);
  elements.copyBtn.addEventListener("click", copyLiveTranscript);
  elements.searchInput.addEventListener("input", renderHistory);
  elements.editForm.addEventListener("submit", saveEditedRecord);
  elements.deleteRecordBtn.addEventListener("click", deleteActiveRecord);
  elements.editModal.addEventListener("click", (event) => {
    if (event.target.matches("[data-close-modal]")) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !elements.editModal.classList.contains("hidden")) {
      closeModal();
    }
  });
}

function getEffectiveTheme() {
  const currentAttr = document.documentElement.getAttribute("data-theme");
  if (currentAttr) {
    return currentAttr;
  }
  const saved = localStorage.getItem("theme");
  if (saved) {
    return saved;
  }
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function initTheme() {
  const theme = getEffectiveTheme();
  applyTheme(theme, false);

  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
      if (!localStorage.getItem("theme")) {
        applyTheme(e.matches ? "dark" : "light", false);
      }
    });
  }
}

function toggleTheme() {
  const currentTheme = getEffectiveTheme();
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(nextTheme, true);
  toast(`Switched to ${nextTheme} mode.`);
}

function applyTheme(theme, save = true) {
  document.documentElement.setAttribute("data-theme", theme);
  if (save) {
    localStorage.setItem("theme", theme);
  }
  updateThemeUi(theme);
}

function updateThemeUi(theme) {
  if (!elements.themeIcon || !elements.themeText) {
    return;
  }
  if (theme === "dark") {
    elements.themeIcon.textContent = "☀️";
    elements.themeText.textContent = "Light mode";
  } else {
    elements.themeIcon.textContent = "🌙";
    elements.themeText.textContent = "Dark mode";
  }
}

async function loadDashboard() {
  try {
    const response = await fetch("/api/transcriptions?limit=250");
    if (!response.ok) {
      throw new Error(await extractError(response));
    }
    const payload = await response.json();
    state.records = payload.items || [];
    syncStats(payload.stats || state.stats);
    renderHistory();
  } catch (error) {
    toast(error.message || "Unable to load history.");
  }
}

function syncStats(stats) {
  if (!stats) {
    return;
  }

  state.stats = stats;
  elements.statSessions.textContent = String(stats.total_sessions ?? 0);
  elements.statWords.textContent = String(stats.total_words ?? 0);
  elements.statLatestTitle.textContent = stats.latest_title || "None yet";
  elements.statLatestTime.textContent = stats.latest_created_at || "Waiting for first transcript";
}

function renderHistory() {
  const query = elements.searchInput.value.trim().toLowerCase();
  const filtered = query
    ? state.records.filter((record) => {
        const haystack = [record.title, record.transcript, record.language, record.preview]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      })
    : state.records;

  elements.historyBody.innerHTML = filtered.map((record) => historyRowMarkup(record)).join("");
  elements.emptyState.classList.toggle("hidden", filtered.length !== 0);
  elements.emptyState.textContent = query
    ? "No saved transcripts match your search."
    : "No saved transcripts yet. Record a sample to create the first history row.";

  elements.historyBody.querySelectorAll("[data-action='edit']").forEach((button) => {
    button.addEventListener("click", () => openEditModal(button.dataset.id));
  });
  elements.historyBody.querySelectorAll("[data-action='delete']").forEach((button) => {
    button.addEventListener("click", () => confirmDelete(button.dataset.id));
  });
  elements.historyBody.querySelectorAll("[data-action='copy']").forEach((button) => {
    button.addEventListener("click", () => copyTranscript(button.dataset.id));
  });
}

function historyRowMarkup(record) {
  return `
    <tr>
      <td>
        <strong>${escapeHtml(record.title || "Untitled transcription")}</strong>
        <span class="meta-line">ID ${record.id}</span>
      </td>
      <td>
        <span class="transcript-preview">${escapeHtml(record.preview || "")}</span>
        <span class="meta-line">${escapeHtml(record.source || "whisper")}</span>
      </td>
      <td>${escapeHtml(languageLabel(record.language))}</td>
      <td>${escapeHtml(String(record.word_count ?? 0))}</td>
      <td>${escapeHtml(formatDate(record.updated_at))}</td>
      <td>
        <div class="action-row">
          <button class="btn btn-ghost" type="button" data-action="copy" data-id="${record.id}">Copy</button>
          <button class="btn btn-ghost" type="button" data-action="edit" data-id="${record.id}">Edit</button>
          <button class="btn btn-danger" type="button" data-action="delete" data-id="${record.id}">Delete</button>
        </div>
      </td>
    </tr>
  `;
}

function normalizeTranscriptForLanguage(text, language) {
  const cleanText = cleanTranscriptText(text);
  if (!cleanText || language !== "hi") {
    return cleanText;
  }

  if (!/[A-Za-z]/.test(cleanText)) {
    return cleanText;
  }

  return normalizeHindiTranscript(cleanText);
}

function normalizeHindiTranscript(text) {
  let output = cleanTextWithHindiPhrases(text);
  const segments = output.match(/[A-Za-z][A-Za-z'’-]*|[^A-Za-z]+/g) || [];

  output = segments
    .map((segment) => {
      if (!/[A-Za-z]/.test(segment)) {
        return segment;
      }
      return transliterateHindiToken(segment);
    })
    .join("");

  return cleanTranscriptText(output);
}

function cleanTextWithHindiPhrases(text) {
  let output = text;
  for (const [source, replacement] of HINDI_PHRASE_MAP) {
    const escaped = escapeRegExp(source);
    const pattern = new RegExp(`\\b${escaped.replace(/\s+/g, "\\s+")}\\b`, "gi");
    output = output.replace(pattern, replacement);
  }
  return output;
}

function transliterateHindiToken(token) {
  const cleaned = token.toLowerCase().replace(/[’']/g, "");
  if (!cleaned) {
    return token;
  }

  const direct = HINDI_WORD_MAP[cleaned];
  if (direct !== undefined) {
    return direct;
  }

  let output = [];
  let lastConsonantIndex = -1;
  let index = 0;

  while (index < cleaned.length) {
    const remaining = cleaned.slice(index);
    const consonantDigraph = matchPrefix(remaining, HINDI_CONSONANT_DIGRAPHS);
    if (consonantDigraph) {
      output.push(consonantDigraph[1]);
      lastConsonantIndex = output.length - 1;
      index += consonantDigraph[0].length;
      continue;
    }

    const vowelDigraph = matchPrefix(remaining, HINDI_VOWEL_DIGRAPHS);
    if (vowelDigraph) {
      if (lastConsonantIndex >= 0) {
        output[lastConsonantIndex] += vowelDigraph[1];
        lastConsonantIndex = -1;
      } else {
        output.push(vowelDigraph[2]);
      }
      index += vowelDigraph[0].length;
      continue;
    }

    const char = cleaned[index];
    if ("aeiou".includes(char)) {
      if (lastConsonantIndex >= 0) {
        const nextChar = cleaned[index + 1] || "";
        const shouldUseLongA = char === "a" && /[^aeiou]/.test(nextChar);
        output[lastConsonantIndex] += shouldUseLongA ? "ा" : (HINDI_MATRA_MAP[char] || "");
        lastConsonantIndex = -1;
      } else {
        output.push(HINDI_VOWEL_START_MAP[char] || char);
      }
      index += 1;
      continue;
    }

    const consonant = HINDI_CONSONANT_MAP[char];
    if (consonant) {
      output.push(consonant);
      lastConsonantIndex = output.length - 1;
      index += 1;
      continue;
    }

    output.push(token[index]);
    lastConsonantIndex = -1;
    index += 1;
  }

  return output.join("");
}

function matchPrefix(value, candidates) {
  for (const candidate of candidates) {
    if (value.startsWith(candidate[0])) {
      return candidate;
    }
  }
  return null;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function cleanTranscriptText(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

async function startRecording() {
  if (state.isRecording || state.isSaving) {
    return;
  }

  if (await startBrowserRecognition()) {
    return;
  }

  await startChunkRecording();
}

async function startBrowserRecognition() {
  const SpeechRecognitionCtor = getSpeechRecognitionCtor();
  if (!SpeechRecognitionCtor) {
    return false;
  }

  try {
    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = browserLanguageCode(elements.languageSelect.value);

    state.recognition = recognition;
    state.mediaStream = null;
    state.mediaRecorder = null;
    state.chunkQueue = Promise.resolve();
    state.liveText = "";
    state.startedAt = Date.now();
    state.isRecording = true;
    state.isStopping = false;
    state.mode = "browser";

    recognition.addEventListener("result", handleRecognitionResult);
    recognition.addEventListener("end", handleRecognitionEnd);
    recognition.addEventListener("error", handleRecognitionError);

    syncLiveTranscript();
    updateRecorderUi("recording");
    startTimer();
    recognition.start();
    toast("Browser speech recognition started.");
    return true;
  } catch (error) {
    cleanupRecorder();
    toast(error.message || "Unable to start browser speech recognition.");
    return false;
  }
}

async function startChunkRecording() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    toast("This browser does not support microphone capture.");
    return false;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mimeType = pickRecorderMimeType();
    const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

    state.mediaStream = stream;
    state.mediaRecorder = recorder;
    state.recognition = null;
    state.chunkQueue = Promise.resolve();
    state.liveText = "";
    state.startedAt = Date.now();
    state.isRecording = true;
    state.isStopping = false;
    state.mode = "chunk";
    syncLiveTranscript();
    updateRecorderUi("recording");
    startTimer();

    recorder.addEventListener("dataavailable", handleChunk);
    recorder.addEventListener("stop", handleStop);
    recorder.start(2500);
    toast("Recording started.");
    return true;
  } catch (error) {
    cleanupRecorder();
    toast(error.message || "Unable to access the microphone.");
    return false;
  }
}

function stopRecording() {
  if (!state.isRecording || state.isSaving) {
    return;
  }

  state.isStopping = true;

  if (state.mode === "browser" && state.recognition) {
    state.recognition.stop();
    setRecorderState("saving");
    return;
  }

  if (!state.mediaRecorder || state.mediaRecorder.state !== "recording") {
    return;
  }

  state.mediaRecorder.stop();
  setRecorderState("saving");
}

function handleChunk(event) {
  if (!event.data || event.data.size === 0) {
    return;
  }

  const language = elements.languageSelect.value;
  const context = tailWords(state.liveText, 30);

  state.chunkQueue = state.chunkQueue
    .then(() => transcribeChunk(event.data, language, context))
    .catch((error) => {
      toast(error.message || "A transcription chunk failed.");
    });
}

async function handleStop() {
  stopTimer();

  try {
    await state.chunkQueue;
  } catch (error) {
    toast(error.message || "One of the audio chunks failed to finish.");
  }

  stopStreamTracks();
  state.isRecording = false;
  state.isStopping = false;

  if (!state.liveText.trim()) {
    cleanupRecorder();
    updateRecorderUi("idle");
    toast("No transcript was captured.");
    return;
  }

  await saveRecording();
}

async function finalizeBrowserRecording() {
  stopTimer();
  state.isRecording = false;
  state.isStopping = false;

  if (!state.liveText.trim()) {
    cleanupRecorder();
    updateRecorderUi("idle");
    toast("No transcript was captured.");
    return;
  }

  await saveRecording();
}

function handleRecognitionResult(event) {
  let transcript = "";

  for (let index = 0; index < event.results.length; index += 1) {
    transcript += event.results[index][0].transcript;
  }

  state.liveText = normalizeTranscriptForLanguage(transcript, elements.languageSelect.value);
  syncLiveTranscript();
  pulseMeter(true);
}

async function handleRecognitionEnd() {
  if (state.isRecording && !state.isStopping) {
    try {
      state.recognition.start();
    } catch (error) {
      toast(error.message || "Speech recognition paused unexpectedly.");
    }
    return;
  }

  stopStreamTracks();
  await finalizeBrowserRecording();
}

function handleRecognitionError(event) {
  const message = event.error ? `Speech recognition error: ${event.error}` : "Speech recognition failed.";
  toast(message);
}

async function transcribeChunk(blob, language, context) {
  const formData = new FormData();
  formData.append("audio", blob, `chunk-${Date.now()}.webm`);
  formData.append("language", language || "auto");
  formData.append("context", context || "");

  const response = await fetch("/api/transcribe", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await extractError(response));
  }

  const payload = await response.json();
  if (payload.text) {
    appendLiveText(normalizeTranscriptForLanguage(payload.text, language));
  }
}

function appendLiveText(text) {
  const snippet = cleanTranscriptText(text);
  if (!snippet) {
    return;
  }

  state.liveText = state.liveText ? `${state.liveText} ${snippet}`.replace(/\s+/g, " ").trim() : snippet;
  syncLiveTranscript();
  pulseMeter(true);
}

function syncLiveTranscript() {
  if (state.liveText.trim()) {
    elements.liveTranscript.classList.remove("empty");
    elements.liveTranscript.textContent = state.liveText;
    return;
  }

  elements.liveTranscript.classList.add("empty");
  elements.liveTranscript.textContent = "Your spoken words will appear here.";
}

async function saveRecording() {
  state.isSaving = true;
  setRecorderState("saving");

  try {
    const language = elements.languageSelect.value;
    const payload = {
      title: elements.titleInput.value.trim(),
      transcript: normalizeTranscriptForLanguage(state.liveText, language),
      language,
      duration_seconds: getElapsedSeconds(),
    };

    const response = await fetch("/api/transcriptions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await extractError(response));
    }

    const result = await response.json();
    state.records = [result.item, ...state.records.filter((record) => record.id !== result.item.id)];
    syncStats(result.stats || state.stats);
    renderHistory();
    toast("Transcript saved to the dashboard.");
    clearDraft();
  } catch (error) {
    toast(error.message || "Failed to save the transcript.");
    updateRecorderUi("idle");
  } finally {
    state.isSaving = false;
    cleanupRecorder();
  }
}

function clearDraft() {
  if (state.isRecording) {
    toast("Stop recording before clearing the draft.");
    return;
  }

  state.liveText = "";
  state.startedAt = null;
  state.chunkQueue = Promise.resolve();
  elements.titleInput.value = "";
  syncLiveTranscript();
  updateRecorderUi("idle");
  stopTimer();
  pulseMeter(false);
}

async function copyLiveTranscript() {
  if (!state.liveText.trim()) {
    toast("Nothing to copy yet.");
    return;
  }

  try {
    await navigator.clipboard.writeText(state.liveText.trim());
    toast("Live transcript copied.");
  } catch (error) {
    toast(error.message || "Clipboard access was blocked.");
  }
}

async function copyTranscript(recordId) {
  const record = state.records.find((item) => String(item.id) === String(recordId));
  if (!record) {
    toast("Transcript not found.");
    return;
  }

  try {
    await navigator.clipboard.writeText(record.transcript || "");
    toast("Transcript copied.");
  } catch (error) {
    toast(error.message || "Clipboard access was blocked.");
  }
}

function openEditModal(recordId) {
  const record = state.records.find((item) => String(item.id) === String(recordId));
  if (!record) {
    toast("Transcript not found.");
    return;
  }

  state.activeEditRecord = record;
  elements.editId.value = record.id;
  elements.editTitle.value = record.title || "";
  elements.editLanguage.value = record.language || "auto";
  elements.editTranscript.value = record.transcript || "";
  elements.editModal.classList.remove("hidden");
  elements.editModal.setAttribute("aria-hidden", "false");
  setTimeout(() => elements.editTitle.focus(), 0);
}

function closeModal() {
  elements.editModal.classList.add("hidden");
  elements.editModal.setAttribute("aria-hidden", "true");
  state.activeEditRecord = null;
}

async function saveEditedRecord(event) {
  event.preventDefault();
  if (!state.activeEditRecord) {
    return;
  }

  const language = elements.editLanguage.value;
  const payload = {
    title: elements.editTitle.value.trim(),
    transcript: normalizeTranscriptForLanguage(elements.editTranscript.value, language),
    language,
    duration_seconds: state.activeEditRecord.duration_seconds || 0,
  };

  try {
    const response = await fetch(`/api/transcriptions/${state.activeEditRecord.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await extractError(response));
    }

    const result = await response.json();
    replaceRecord(result.item);
    syncStats(result.stats || state.stats);
    renderHistory();
    closeModal();
    toast("Transcript updated.");
  } catch (error) {
    toast(error.message || "Unable to save the changes.");
  }
}

async function deleteActiveRecord() {
  if (!state.activeEditRecord) {
    return;
  }

  const confirmed = window.confirm("Delete this transcript permanently?");
  if (!confirmed) {
    return;
  }

  await deleteRecord(state.activeEditRecord.id);
  closeModal();
}

async function confirmDelete(recordId) {
  const record = state.records.find((item) => String(item.id) === String(recordId));
  if (!record) {
    return;
  }

  const confirmed = window.confirm(`Delete "${record.title}"? This cannot be undone.`);
  if (!confirmed) {
    return;
  }

  await deleteRecord(record.id);
}

async function deleteRecord(recordId) {
  try {
    const response = await fetch(`/api/transcriptions/${recordId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(await extractError(response));
    }

    const result = await response.json();
    state.records = state.records.filter((item) => String(item.id) !== String(recordId));
    syncStats(result.stats || state.stats);
    renderHistory();
    toast("Transcript deleted.");
  } catch (error) {
    toast(error.message || "Unable to delete the record.");
  }
}

function replaceRecord(updatedRecord) {
  state.records = state.records.map((item) =>
    String(item.id) === String(updatedRecord.id) ? updatedRecord : item
  );
}

function setRecorderState(mode) {
  elements.statusPill.classList.remove("idle", "recording", "saving");
  if (mode === "recording") {
    elements.statusPill.classList.add("recording");
    elements.statusPill.textContent = "Recording";
    elements.stopBtn.disabled = false;
    elements.startBtn.disabled = true;
    pulseMeter(true);
    return;
  }

  if (mode === "saving") {
    elements.statusPill.classList.add("saving");
    elements.statusPill.textContent = "Saving";
    elements.stopBtn.disabled = true;
    elements.startBtn.disabled = true;
    pulseMeter(true);
    return;
  }

  elements.statusPill.classList.add("idle");
  elements.statusPill.textContent = "Idle";
  elements.stopBtn.disabled = true;
  elements.startBtn.disabled = false;
  pulseMeter(false);
}

function updateRecorderUi(mode = state.isRecording ? "recording" : "idle") {
  setRecorderState(mode);
}

function cleanupRecorder() {
  if (state.mediaRecorder) {
    state.mediaRecorder.ondataavailable = null;
    state.mediaRecorder.onstop = null;
  }

  if (state.recognition) {
    state.recognition.onresult = null;
    state.recognition.onend = null;
    state.recognition.onerror = null;
  }

  state.mediaRecorder = null;
  state.recognition = null;
  state.mode = "idle";
  stopStreamTracks();
}

function stopStreamTracks() {
  if (!state.mediaStream) {
    return;
  }

  state.mediaStream.getTracks().forEach((track) => track.stop());
  state.mediaStream = null;
}

function startTimer() {
  stopTimer();
  updateTimerDisplay();
  state.timerHandle = window.setInterval(updateTimerDisplay, 1000);
}

function stopTimer() {
  if (state.timerHandle) {
    window.clearInterval(state.timerHandle);
  }
  state.timerHandle = null;
  elements.timerValue.textContent = "00:00";
}

function updateTimerDisplay() {
  const elapsed = getElapsedSeconds();
  elements.timerValue.textContent = formatDuration(elapsed);
}

function getElapsedSeconds() {
  if (!state.startedAt) {
    return 0;
  }

  return Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
}

function pulseMeter(active) {
  elements.meterBar.style.width = active ? "100%" : "0%";
}

function pickRecorderMimeType() {
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
  ];

  if (!window.MediaRecorder) {
    return "";
  }

  return candidates.find((candidate) => MediaRecorder.isTypeSupported(candidate)) || "";
}

function getSpeechRecognitionCtor() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function browserLanguageCode(language) {
  switch (language) {
    case "hi":
      return "hi-IN";
    case "en":
      return "en-IN";
    default:
      return "en-IN";
  }
}

function tailWords(text, wordCount) {
  const words = (text || "").trim().split(/\s+/).filter(Boolean);
  return words.slice(Math.max(words.length - wordCount, 0)).join(" ");
}

function formatDuration(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function formatDate(value) {
  if (!value) {
    return "Unknown";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function languageLabel(code) {
  const option = (config.languageOptions || []).find((item) => item.value === code);
  if (option) {
    return option.label;
  }

  if (!code || code === "auto") {
    return "Auto detect";
  }

  return code.toUpperCase();
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return char;
    }
  });
}

async function extractError(response) {
  try {
    const payload = await response.json();
    if (payload?.detail) {
      return typeof payload.detail === "string" ? payload.detail : JSON.stringify(payload.detail);
    }
  } catch (error) {
    // Fall through to plain text.
  }

  try {
    const text = await response.text();
    if (text) {
      return text;
    }
  } catch (error) {
    // Ignore parsing errors.
  }

  return `Request failed with status ${response.status}`;
}

function toast(message) {
  if (!message) {
    return;
  }

  elements.toast.textContent = message;
  elements.toast.classList.add("show");

  window.clearTimeout(elements.toast.hideTimer);
  elements.toast.hideTimer = window.setTimeout(() => {
    elements.toast.classList.remove("show");
  }, 3200);
}
