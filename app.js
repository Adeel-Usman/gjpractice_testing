/**
 * GJ Practice - Psychological Testing Suite Engine
 * Handles WAT, Picture Story (4 stories/session, non-repeating), and Pointer Story (2 stories/session, non-repeating).
 */

/**
 * Safely resolves environment configuration in browser and runtime environments.
 * Precedence:
 * 1. window.__ENV__ (Injected at runtime via deployment, config.js, or CI/CD)
 * 2. window.ENV
 * 3. process.env (Vite, Webpack, Next.js, Create-React-App, or Node environments)
 */
function getEnvironmentVariable(key, fallback = '') {
  if (typeof window !== 'undefined') {
    if (window.__ENV__ && typeof window.__ENV__[key] !== 'undefined' && window.__ENV__[key] !== '') {
      return window.__ENV__[key];
    }
    if (window.ENV && typeof window.ENV[key] !== 'undefined' && window.ENV[key] !== '') {
      return window.ENV[key];
    }
  }
  if (typeof process !== 'undefined' && process.env) {
    return (
      process.env[key] ||
      process.env[`NEXT_PUBLIC_${key}`] ||
      process.env[`REACT_APP_${key}`] ||
      process.env[`VITE_${key}`] ||
      fallback
    );
  }
  return fallback;
}

// EmailJS Configuration - Dynamically resolved from environment variables
const EMAILJS_CONFIG = {
  publicKey: getEnvironmentVariable('EMAILJS_PUBLIC_KEY', ''),
  templateId: getEnvironmentVariable('EMAILJS_TEMPLATE_ID', ''),
  serviceId: getEnvironmentVariable('EMAILJS_SERVICE_ID', '')
};

/**
 * Security & Privacy Governance Module
 * Enforces log sanitization, PII redaction, secure storage, and API response filtering.
 * Debug mode strictly defaults to OFF for production deployment.
 */
const SecurityPrivacy = {
  // Production Debug Switch (Strictly defaults to OFF)
  DEBUG_MODE: false,

  // Diagnostic error ring buffer (Stores sanitized incidents in-memory without client console exposure)
  _errorBuffer: [],

  // 1. Log Sanitization & PII Redaction
  sanitizeForLog(input) {
    if (input === null || input === undefined) return '[REDACTED]';
    let str = typeof input === 'object' ? (input.message || input.text || '') : String(input);
    // Redact potential auth tokens / api keys (long alphanumeric strings 20+)
    str = str.replace(/[A-Za-z0-9_-]{20,}/g, '[REDACTED_TOKEN]');
    // Redact emails
    str = str.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED_EMAIL]');
    // Redact phone numbers (7+ consecutive digits/symbols)
    str = str.replace(/(\+?\d[\d\s-]{7,}\d)/g, '[REDACTED_PHONE]');
    return str || '[REDACTED]';
  },

  // 2. Safe Logging Methods (Suppressed when DEBUG_MODE is false)
  log(...args) {
    if (!this.DEBUG_MODE) return;
    const sanitized = args.map(a => this.sanitizeForLog(a));
    console.log(...sanitized);
  },
  warn(...args) {
    if (!this.DEBUG_MODE) return;
    const sanitized = args.map(a => this.sanitizeForLog(a));
    console.warn(...sanitized);
  },
  error(...args) {
    const sanitized = args.map(a => this.sanitizeForLog(a));
    this._errorBuffer.push({ timestamp: Date.now(), msg: sanitized.join(' ') });
    if (this._errorBuffer.length > 25) this._errorBuffer.shift();
    if (!this.DEBUG_MODE) return;
    console.error(...sanitized);
  },

  // 3. HTML & Attribute Escaping to prevent XSS data exfiltration
  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  },
  escapeAttr(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  },
  isSafeUrl(url) {
    if (!url || typeof url !== 'string') return false;
    const trimmed = url.trim();
    if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) return true;
    if (/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(trimmed)) return true;
    if (/^https?:\/\//i.test(trimmed)) {
      try {
        const parsed = new URL(trimmed, window.location.origin);
        return ['http:', 'https:'].includes(parsed.protocol);
      } catch (e) {
        return false;
      }
    }
    return false;
  },

  // 4. SVG Sanitization to neutralize SVG-based XSS attacks
  sanitizeSvg(svgStr) {
    if (!svgStr || typeof svgStr !== 'string') return '';
    try {
      if (typeof DOMParser === 'undefined') return '';
      const parser = new DOMParser();
      const doc = parser.parseFromString(svgStr, 'image/svg+xml');
      const svg = doc.querySelector('svg');
      if (!svg || doc.querySelector('parsererror')) return '';
      
      // Strip potentially dangerous executable elements
      const dangerousTags = svg.querySelectorAll('script, foreignObject, iframe, embed, object, audio, video');
      dangerousTags.forEach(el => el.remove());

      // Strip inline event handlers and javascript: attributes from all elements
      const allElements = svg.querySelectorAll('*');
      allElements.forEach(el => {
        Array.from(el.attributes).forEach(attr => {
          const name = attr.name.toLowerCase();
          const val = attr.value.toLowerCase().replace(/\s+/g, '');
          if (name.startsWith('on') || val.includes('javascript:') || val.includes('vbscript:') || val.includes('data:text/html')) {
            el.removeAttribute(attr.name);
          }
        });
      });
      return svg.outerHTML;
    } catch (e) {
      return '';
    }
  },

  // 5. Safe Storage Guard (Prevents PII from entering localStorage / sessionStorage)
  SafeStorage: {
    ALLOWED_KEYS: ['gj_practice_theme', 'gj_contact_rate_limit'],
    setItem(key, value) {
      if (!this.ALLOWED_KEYS.includes(key)) {
        if (SecurityPrivacy.DEBUG_MODE) {
          console.warn(`[Security Alert] Blocked write of unapproved key to localStorage. PII in localStorage is strictly prohibited.`);
        }
        return false;
      }
      try {
        localStorage.setItem(key, value);
        return true;
      } catch (e) {
        return false;
      }
    },
    getItem(key, fallback = null) {
      try {
        const val = localStorage.getItem(key);
        return val !== null ? val : fallback;
      } catch (e) {
        return fallback;
      }
    },
    clear() {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (e) {}
    }
  },

  // 5. API Response & Data Filtering (Field-Level Allowlisting & Denylisting)
  filterApiResponse(data, allowedFields = null) {
    if (!data || typeof data !== 'object') return data;
    
    // Explicit security denylist of fields that must NEVER be returned to or consumed by clients
    const FORBIDDEN_FIELDS = [
      'password', 'password_hash', 'passwordhash', 'hash', 'salt',
      'token', 'accesstoken', 'refreshtoken', 'secret', 'jwt',
      'internal_id', 'internalid', 'ssn', 'tax_id',
      'credit_card', 'cardnumber', 'cvv', 'bank_account',
      'service_role_key', 'private_key', 'apikey'
    ];

    if (Array.isArray(data)) {
      return data.map(item => this.filterApiResponse(item, allowedFields));
    }

    const filtered = {};
    for (const [key, value] of Object.entries(data)) {
      const lowerKey = key.toLowerCase();
      // Exclude forbidden fields
      if (FORBIDDEN_FIELDS.includes(lowerKey) || FORBIDDEN_FIELDS.some(f => lowerKey.includes(f))) {
        continue;
      }
      // If an allowlist is provided, enforce it
      if (allowedFields && Array.isArray(allowedFields) && !allowedFields.includes(key)) {
        continue;
      }
      // Recursively sanitize nested objects
      if (value && typeof value === 'object') {
        filtered[key] = this.filterApiResponse(value, allowedFields);
      } else {
        filtered[key] = value;
      }
    }
    return filtered;
  },

  // 6. Password Security Standard & Governance Rules
  PasswordStandards: {
    MIN_LENGTH: 12,
    ALLOWED_HASHING_ALGORITHMS: ['bcrypt', 'argon2id', 'scrypt'],
    FORBIDDEN_HASHING_ALGORITHMS: ['md5', 'sha1', 'sha256', 'sha512', 'plaintext'],
    
    assertSecureHashScheme(algorithm) {
      const lower = String(algorithm).toLowerCase();
      if (this.FORBIDDEN_HASHING_ALGORITHMS.includes(lower)) {
        throw new Error(`[Security Violation] Hashing algorithm "${algorithm}" is insecure. Plaintext or MD5/SHA256 alone is forbidden. Use bcrypt (work factor >= 12), Argon2id, or scrypt.`);
      }
      return this.ALLOWED_HASHING_ALGORITHMS.includes(lower);
    }
  },

  // 7. SQL Injection Prevention & Parameterization Governance
  assertParameterizedQuery(query, params = []) {
    if (typeof query !== 'string') {
      throw new Error('[Security Violation] Query must be a valid SQL string.');
    }
    const dangerousPatterns = [
      /(--\s*|\/\*|\*\/)/, // Raw SQL comments
      /;\s*(DROP|DELETE|UPDATE|INSERT|ALTER|CREATE|EXEC)\b/i // Statement chaining
    ];
    if (dangerousPatterns.some(pattern => pattern.test(query))) {
      throw new Error('[Security Violation] Unparameterized or dangerous SQL pattern detected. All dynamic SQL inputs must use parameterized placeholders (? or $1).');
    }
    return true;
  },

  // 8. File Upload Validation Standards (For server & client file intake)
  FileUploadSecurity: {
    MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024, // 5 MB max limit
    ALLOWED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
    ALLOWED_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.webp'],

    validate(file) {
      if (!file) return { valid: false, error: 'No file provided.' };
      if (file.size > this.MAX_FILE_SIZE_BYTES) {
        return { valid: false, error: 'File size exceeds 5MB limit.' };
      }
      if (!this.ALLOWED_MIME_TYPES.includes(file.type)) {
        return { valid: false, error: `Invalid file type "${file.type}". Only JPG, PNG, and WebP images are permitted.` };
      }
      const ext = '.' + (file.name ? file.name.split('.').pop().toLowerCase() : '');
      if (!this.ALLOWED_EXTENSIONS.includes(ext)) {
        return { valid: false, error: `Invalid file extension "${ext}". Executable or script files are strictly prohibited.` };
      }
      return { valid: true };
    }
  }
};

/**
 * Anti-Abuse Rate Limiter for Client Submissions
 * Throttles form submissions (max 3 messages per 10 minutes, min 30s cooldown between attempts).
 */
const SubmissionRateLimiter = {
  WINDOW_MS: 10 * 60 * 1000, // 10 minutes
  MAX_ATTEMPTS: 3,
  COOLDOWN_MS: 30 * 1000,    // 30 seconds
  _storageKey: 'gj_contact_rate_limit',

  _getHistory() {
    try {
      const raw = SecurityPrivacy.SafeStorage.getItem(this._storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const now = Date.now();
        return parsed.filter(ts => typeof ts === 'number' && now - ts < this.WINDOW_MS);
      }
    } catch (e) {}
    return [];
  },

  _saveHistory(history) {
    try {
      SecurityPrivacy.SafeStorage.setItem(this._storageKey, JSON.stringify(history));
    } catch (e) {}
  },

  check() {
    const now = Date.now();
    const history = this._getHistory();
    if (history.length > 0) {
      const lastAttempt = history[history.length - 1];
      if (now - lastAttempt < this.COOLDOWN_MS) {
        const waitSec = Math.ceil((this.COOLDOWN_MS - (now - lastAttempt)) / 1000);
        return { allowed: false, error: `Please wait ${waitSec} second(s) before sending another message.` };
      }
    }
    if (history.length >= this.MAX_ATTEMPTS) {
      const oldest = history[0];
      const waitMin = Math.ceil((this.WINDOW_MS - (now - oldest)) / 60000);
      return { allowed: false, error: `Submission rate limit reached (maximum ${this.MAX_ATTEMPTS} messages per 10 minutes). Please wait ${waitMin} minute(s) before sending another message.` };
    }
    return { allowed: true };
  },

  record() {
    const history = this._getHistory();
    history.push(Date.now());
    this._saveHistory(history);
  }
};

// Application State
const state = {
  activeTestType: 'wat', // 'wat', 'picture', 'pointer'
  
  // WAT State
  watTab: 'presetTab',
  selectedPresetKey: 'issb-endless',
  isEndlessMode: true,
  extractedWords: [],
  activeWords: [],
  
  // Picture & Pointer State
  activePictures: [],
  activePointers: [],
  storyPhase: 'observe', // 'observe' (30s) or 'write' (210s)
  observeSeconds: 30,
  writeSeconds: 210,

  // Settings & Chip Selections
  watDuration: 10,
  watMode: 'paper',
  selectedPicSet: 'set-1',
  picMode: 'paper',
  selectedPtrSet: 'ptr-set-1',
  ptrMode: 'paper',

  // Mechanical Aptitude Test (MAT)
  selectedMatSet: 'mat-set-1',
  matMode: 'paper',
  matDuration: 20,
  activeMatQuestions: [],
  matUserAnswers: {},
  matTimer: null,

  // Unified SCT State (2 English Pairs + 2 Urdu Pairs)
  selectedSctSet: 'sct-set-1',
  sctPairOption: 'all',
  sctMode: 'paper',
  sctExecutionQueue: [],
  sctQueueIndex: 0,
  sctCompletedPairs: [],
  sctActiveStep: null,
  sctActiveSentences: [],
  sctCurrentResponses: {},
  sctPairSecondsRemaining: 360,
  sctSentenceTimer: null,
  sctTransitionTimer: null,

  // Common Test Engine State
  currentIndex: 0,
  durationSeconds: 10,
  timeRemaining: 10,
  soundEnabled: true,
  practiceMode: 'paper', // 'paper' or 'typing'
  userResponses: {}, // index -> candidate text
  timerInterval: null,
  testStartTime: null,
  testEndTime: null,
  audioCtx: null
};

// DOM Elements
const elements = {
  // Views
  setupView: document.getElementById('setupView'),
  testView: document.getElementById('testView'),
  reviewView: document.getElementById('reviewView'),
  aboutView: document.getElementById('aboutView'),
  contactView: document.getElementById('contactView'),
  termsView: document.getElementById('termsView'),

  // Header & Navigation
  mainNav: document.getElementById('mainNav'),
  logoHomeBtn: document.getElementById('logoHomeBtn'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  fullscreenToggleBtn: document.getElementById('fullscreenToggleBtn'),
  mobileMenuToggleBtn: document.getElementById('mobileMenuToggleBtn'),
  mobileNavBackdrop: document.getElementById('mobileNavBackdrop'),

  // Test Type Selectors
  testTypeBtns: document.querySelectorAll('.test-type-btn'),
  watSetupSection: document.getElementById('watSetupSection'),
  pictureSetupSection: document.getElementById('pictureSetupSection'),
  pointerSetupSection: document.getElementById('pointerSetupSection'),

  // WAT Tabs & Presets
  watTabs: document.querySelectorAll('.tab-btn'),
  tabContents: document.querySelectorAll('.tab-content'),
  presetSetsContainer: document.getElementById('presetSetsContainer'),
  customWordsInput: document.getElementById('customWordsInput'),
  customWordCountLabel: document.getElementById('customWordCountLabel'),
  validationAlert: document.getElementById('validationAlert'),
  validationAlertMsg: document.getElementById('validationAlertMsg'),

  // WAT Settings
  durationSelect: document.getElementById('durationSelect'),
  practiceModeSelect: document.getElementById('practiceModeSelect'),

  // Picture & Pointer Settings
  picSetSelect: document.getElementById('picSetSelect'),
  picPracticeModeSelect: document.getElementById('picPracticeModeSelect'),
  ptrPracticeModeSelect: document.getElementById('ptrPracticeModeSelect'),

  // Start Button
  startTestBtn: document.getElementById('startTestBtn'),

  // Active Test Hall
  testTypeBadge: document.getElementById('testTypeBadge'),
  testItemCountWrap: document.getElementById('testItemCountWrap'),
  itemLabelText: document.getElementById('itemLabelText'),
  phaseIndicatorBadge: document.getElementById('phaseIndicatorBadge'),
  currentWordNum: document.getElementById('currentWordNum'),
  totalWordsNum: document.getElementById('totalWordsNum'),
  testAudioToggleBtn: document.getElementById('testAudioToggleBtn'),
  testEndEarlyBtn: document.getElementById('testEndEarlyBtn'),
  wordCard: document.getElementById('wordCard'),
  
  // Test Displays
  timerCircleWrapper: document.querySelector('.timer-circle-wrapper'),
  timerSecondsText: document.getElementById('timerSecondsText'),
  timerSvgCircle: document.getElementById('timerSvgCircle'),
  currentWordDisplay: document.getElementById('currentWordDisplay'),
  pictureDisplayContainer: document.getElementById('pictureDisplayContainer'),
  pictureSvgBox: document.getElementById('pictureSvgBox'),
  pictureTitleText: document.getElementById('pictureTitleText'),
  pointerDisplayContainer: document.getElementById('pointerDisplayContainer'),
  pointerPromptText: document.getElementById('pointerPromptText'),
  writingTimeContainer: document.getElementById('writingTimeContainer'),
  writingTimeHeading: document.getElementById('writingTimeHeading'),
  writingTimeAlertMsg: document.getElementById('writingTimeAlertMsg'),
  writingTimeSubtext: document.getElementById('writingTimeSubtext'),

  // Typing Inputs
  typingArea: document.getElementById('typingArea'),
  sentenceInput: document.getElementById('sentenceInput'),
  storyTextInput: document.getElementById('storyTextInput'),
  typingHintText: document.getElementById('typingHintText'),

  // Review Screen
  testSessionSummaryCard: document.getElementById('testSessionSummaryCard'),
  statTotalWords: document.getElementById('statTotalWords'),
  statTotalTitle: document.getElementById('statTotalTitle'),
  statTimeElapsed: document.getElementById('statTimeElapsed'),
  statTypedCount: document.getElementById('statTypedCount'),
  statTypedTitle: document.getElementById('statTypedTitle'),
  statTypedCardContainer: document.getElementById('statTypedCardContainer'),
  reviewTableHeading: document.getElementById('reviewTableHeading'),
  reviewTableHead: document.getElementById('reviewTableHead'),
  thPrompt: document.getElementById('thPrompt'),
  thResponse: document.getElementById('thResponse'),
  reviewTableBody: document.getElementById('reviewTableBody'),
  copyWordListBtn: document.getElementById('copyWordListBtn'),
  downloadPdfBtn: document.getElementById('downloadPdfBtn'),
  clearDataReviewBtn: document.getElementById('clearDataReviewBtn'),
  newSetupBtn: document.getElementById('newSetupBtn'),
  navDeleteDataBtn: document.getElementById('navDeleteDataBtn'),
  footerDeleteDataBtn: document.getElementById('footerDeleteDataBtn'),
  termsDeleteDataBtn: document.getElementById('termsDeleteDataBtn'),

  // Unified SCT Elements (2 English Pairs + 2 Urdu Pairs)
  testTypeBtnSct: document.getElementById('testTypeBtnSct'),
  sctSetupSection: document.getElementById('sctSetupSection'),

  // Mechanical Aptitude Test (MAT)
  testTypeBtnMat: document.getElementById('testTypeBtnMat'),
  matSetupSection: document.getElementById('matSetupSection'),
  matSetGrid: document.getElementById('matSetGrid'),
  matModeGroup: document.getElementById('matModeGroup'),
  matDurationGroup: document.getElementById('matDurationGroup'),
  matDisplayContainer: document.getElementById('matDisplayContainer'),
  matImageBox: document.getElementById('matImageBox'),
  matQuestionImg: document.getElementById('matQuestionImg'),
  matQuestionPrompt: document.getElementById('matQuestionPrompt'),
  matOptionsGrid: document.getElementById('matOptionsGrid'),
  matNavControls: document.getElementById('matNavControls'),
  matPrevBtn: document.getElementById('matPrevBtn'),
  matNextBtn: document.getElementById('matNextBtn'),
  matQuestionCounterPill: document.getElementById('matQuestionCounterPill'),
  matCurrentIndexNum: document.getElementById('matCurrentIndexNum'),
  matTotalCountNum: document.getElementById('matTotalCountNum'),
  sctSetGrid: document.getElementById('sctSetGrid'),
  sctPairGroup: document.getElementById('sctPairGroup'),
  sctModeGroup: document.getElementById('sctModeGroup'),
  sctDownloadPdfSheetBtn: document.getElementById('sctDownloadPdfSheetBtn'),
  sctUrduDownloadPdfSheetBtn: document.getElementById('sctUrduDownloadPdfSheetBtn'),
  sctIndexNavBar: document.getElementById('sctIndexNavBar'),
  sctPairBadge: document.getElementById('sctPairBadge'),
  sctHeaderPrevBtn: document.getElementById('sctHeaderPrevBtn'),
  sctHeaderNextBtn: document.getElementById('sctHeaderNextBtn'),
  sctIndexChips: document.getElementById('sctIndexChips'),
  sctDisplayContainer: document.getElementById('sctDisplayContainer'),
  sctSentenceText: document.getElementById('sctSentenceText'),
  sctGuidanceText: document.getElementById('sctGuidanceText'),
  sctNavControls: document.getElementById('sctNavControls'),
  sctPrevBtn: document.getElementById('sctPrevBtn'),
  sctNextBtn: document.getElementById('sctNextBtn'),
  sctSentenceCounterPill: document.getElementById('sctSentenceCounterPill'),
  sctCurrentIndexNum: document.getElementById('sctCurrentIndexNum'),
  sctTotalPairNum: document.getElementById('sctTotalPairNum'),
  sctPairModal: document.getElementById('sctPairModal'),
  sctPairModalTitle: document.getElementById('sctPairModalTitle'),
  sctPairModalDesc: document.getElementById('sctPairModalDesc'),
  sctTransitionCountdown: document.getElementById('sctTransitionCountdown'),
  sctStartPair2Btn: document.getElementById('sctStartPair2Btn'),
  sctFinishTestEarlyBtn: document.getElementById('sctFinishTestEarlyBtn'),

  // Pre-test Pen & Paper Readiness Modal
  prepModal: document.getElementById('prepModal'),
  confirmStartBtn: document.getElementById('confirmStartBtn'),
  cancelStartBtn: document.getElementById('cancelStartBtn'),

  // Candidate Data Deletion Confirmation Modal
  dataDeletionModal: document.getElementById('dataDeletionModal'),
  confirmDeleteDataBtn: document.getElementById('confirmDeleteDataBtn'),
  cancelDeleteDataBtn: document.getElementById('cancelDeleteDataBtn')
};

// Web Audio API Sound Synthesizer
class SoundController {
  constructor() {
    this.ctx = null;
    this.cachedVoice = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  loadVoices() {
    if (!('speechSynthesis' in window)) return;
    try {
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        this.cachedVoice = voices.find(v => v.lang.startsWith('en') && (
          v.name.includes('Natural') ||
          v.name.includes('Google') ||
          v.name.includes('Online') ||
          v.name.includes('Samantha') ||
          v.name.includes('David') ||
          v.name.includes('Zira') ||
          v.name.includes('Jenny')
        )) || voices.find(v => v.lang.startsWith('en')) || voices[0];
      }
    } catch (e) {}
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if ('speechSynthesis' in window) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      if (!this.cachedVoice) {
        this.loadVoices();
      }
    }
  }

  primeVoice() {
    this.init();
    if ('speechSynthesis' in window) {
      try {
        if (!this.cachedVoice) this.loadVoices();
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        // Micro utterance keeps the OS speech engine warm and loaded in memory
        const dummy = new SpeechSynthesisUtterance(' ');
        dummy.volume = 0.01;
        dummy.rate = 10;
        if (this.cachedVoice) dummy.voice = this.cachedVoice;
        window.speechSynthesis.speak(dummy);
      } catch (e) {}
    }
  }

  playBeep(freq = 880, duration = 0.18, type = 'triangle', vol = 0.45) {
    if (!state.soundEnabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      SecurityPrivacy.warn("Audio synthesizer error: [REDACTED]");
    }
  }

  playTransition() {
    // Louder, clear dual-tone transition chime for word changes & phase shifts
    this.playBeep(1046.50, 0.16, 'triangle', 0.55);
    setTimeout(() => this.playBeep(1318.51, 0.22, 'sine', 0.50), 65);
  }

  playPhaseShift() {
    this.playBeep(587.33, 0.14, 'sine', 0.45);
    setTimeout(() => this.playBeep(880, 0.25, 'triangle', 0.45), 130);
  }

  playTick() {
    this.playBeep(440, 0.05, 'sine', 0.25);
  }

  speakVoice(text, onComplete) {
    if (!state.soundEnabled) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }
    try {
      this.init();
      if (!('speechSynthesis' in window)) {
        this.playPhaseShift();
        if (typeof onComplete === 'function') setTimeout(onComplete, 350);
        return;
      }

      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      // Only cancel previous speech if active to prevent Chromium IPC lockup
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }

      if (!this.cachedVoice) {
        this.loadVoices();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      utterance.lang = 'en-US';
      if (this.cachedVoice) {
        utterance.voice = this.cachedVoice;
      }

      let completed = false;
      const handleComplete = () => {
        if (completed) return;
        completed = true;
        if (typeof onComplete === 'function') onComplete();
      };

      utterance.onend = handleComplete;
      utterance.onerror = () => {
        SecurityPrivacy.warn("Speech error, fallback sound triggered: [REDACTED]");
        this.playPhaseShift();
        handleComplete();
      };

      // Fallback timer so flow always proceeds even if browser TTS engine drops onend
      const safeDuration = Math.max(1200, text.length * 110);
      setTimeout(handleComplete, safeDuration);

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      SecurityPrivacy.warn("SpeechSynthesis error: [REDACTED]");
      this.playPhaseShift();
      if (typeof onComplete === 'function') onComplete();
    }
  }
}

const sounds = new SoundController();

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  renderPresetSets();
  setupEventListeners();
  preloadPictureImages();
  initUrlNavigation();
});

function preloadPictureImages() {
  if (typeof ISSB_PICTURE_SETS !== 'undefined') {
    Object.values(ISSB_PICTURE_SETS).forEach(set => {
      if (set && Array.isArray(set.items)) {
        set.items.forEach(item => {
          if (item.image) {
            const img = new Image();
            img.src = item.image;
          }
        });
      }
    });
  }
}

function initTheme() {
  const savedTheme = SecurityPrivacy.SafeStorage.getItem('gj_practice_theme', 'dark');
  document.documentElement.setAttribute('data-theme', savedTheme);
  if (elements.themeToggleBtn) {
    elements.themeToggleBtn.textContent = savedTheme === 'dark' ? '🌙' : '☀️';
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  SecurityPrivacy.SafeStorage.setItem('gj_practice_theme', next);
  if (elements.themeToggleBtn) {
    elements.themeToggleBtn.textContent = next === 'dark' ? '🌙' : '☀️';
  }
}

// 1. Render WAT Preset Sets
function renderPresetSets() {
  elements.presetSetsContainer.innerHTML = '';
  
  // Set default selection if none selected
  if (!state.selectedPresetKey || !ISSB_WORD_SETS[state.selectedPresetKey]) {
    state.selectedPresetKey = 'wat-set-1';
  }

  // Separate Standard Sets and Negative Sets
  const standardKeys = Object.keys(ISSB_WORD_SETS).filter(k => ISSB_WORD_SETS[k].category === 'standard');
  const negativeKeys = Object.keys(ISSB_WORD_SETS).filter(k => ISSB_WORD_SETS[k].category === 'negative');

  // Standard Sets
  const stdHeader = document.createElement('div');
  stdHeader.className = 'set-group-title';
  stdHeader.innerHTML = '<span>Standard Sets (100 Words Each)</span>';
  elements.presetSetsContainer.appendChild(stdHeader);

  const stdGrid = document.createElement('div');
  stdGrid.className = 'chip-grid-small';

  standardKeys.forEach((key) => {
    const item = ISSB_WORD_SETS[key];
    const isSelected = key === state.selectedPresetKey;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip-btn ${isSelected ? 'active' : ''}`;
    btn.dataset.key = key;
    btn.textContent = item.name;

    btn.addEventListener('click', () => {
      elements.presetSetsContainer.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedPresetKey = key;
      hideValidationAlert();
    });

    stdGrid.appendChild(btn);
  });

  // Dynamic Random Set for WAT
  const randomWatBtn = document.createElement('button');
  randomWatBtn.type = 'button';
  randomWatBtn.className = `chip-btn chip-random ${state.selectedPresetKey === 'wat-random' ? 'active' : ''}`;
  randomWatBtn.dataset.key = 'wat-random';
  randomWatBtn.textContent = '🎲 Random Set (100 Words)';
  randomWatBtn.addEventListener('click', () => {
    elements.presetSetsContainer.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
    randomWatBtn.classList.add('active');
    state.selectedPresetKey = 'wat-random';
    hideValidationAlert();
  });
  stdGrid.appendChild(randomWatBtn);

  elements.presetSetsContainer.appendChild(stdGrid);

  // Negative Sets Section
  if (negativeKeys.length > 0) {
    const negHeader = document.createElement('div');
    negHeader.className = 'set-group-title negative-title';
    negHeader.innerHTML = '<span>⚡ Negative Words Sets (100 Words Each)</span>';
    elements.presetSetsContainer.appendChild(negHeader);

    const negGrid = document.createElement('div');
    negGrid.className = 'chip-grid-small';

    negativeKeys.forEach((key) => {
      const item = ISSB_WORD_SETS[key];
      const isSelected = key === state.selectedPresetKey;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chip-btn chip-highlight ${isSelected ? 'active' : ''}`;
      btn.dataset.key = key;
      btn.textContent = item.name;

      btn.addEventListener('click', () => {
        elements.presetSetsContainer.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.selectedPresetKey = key;
        hideValidationAlert();
      });

      negGrid.appendChild(btn);
    });
    elements.presetSetsContainer.appendChild(negGrid);
  }
}

function showValidationAlert(msg) {
  if (elements.validationAlert && elements.validationAlertMsg) {
    const cleanMsg = typeof msg === 'string' ? msg.replace(/^⚠️\s*/, '') : msg;
    elements.validationAlertMsg.textContent = cleanMsg;
    elements.validationAlert.style.display = 'flex';

    // Ensure layout reflow has taken place before smooth scrolling to prevent top clipping behind sticky nav
    requestAnimationFrame(() => {
      elements.validationAlert.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    });
  }
}

function hideValidationAlert() {
  if (elements.validationAlert) {
    elements.validationAlert.style.display = 'none';
  }
}

// Mobile Hamburger Navigation Controls
function closeMobileMenu() {
  if (elements.mainNav) {
    elements.mainNav.classList.remove('is-open');
  }
  if (elements.mobileMenuToggleBtn) {
    elements.mobileMenuToggleBtn.classList.remove('is-active');
    elements.mobileMenuToggleBtn.setAttribute('aria-expanded', 'false');
  }
  if (elements.mobileNavBackdrop) {
    elements.mobileNavBackdrop.classList.remove('is-open');
  }
  document.body.classList.remove('mobile-menu-active');
}

function openMobileMenu() {
  if (elements.mainNav) {
    elements.mainNav.classList.add('is-open');
  }
  if (elements.mobileMenuToggleBtn) {
    elements.mobileMenuToggleBtn.classList.add('is-active');
    elements.mobileMenuToggleBtn.setAttribute('aria-expanded', 'true');
  }
  if (elements.mobileNavBackdrop) {
    elements.mobileNavBackdrop.classList.add('is-open');
  }
  document.body.classList.add('mobile-menu-active');
}

function toggleMobileMenu() {
  const isOpen = elements.mainNav && elements.mainNav.classList.contains('is-open');
  if (isOpen) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
}

// Setup Event Listeners
function setupEventListeners() {
  elements.themeToggleBtn.addEventListener('click', toggleTheme);
  elements.fullscreenToggleBtn.addEventListener('click', toggleFullscreen);

  // Switch between WAT, Picture Story (4 stories), and Pointer Story (2 stories)
  elements.testTypeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.testTypeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const testType = btn.dataset.test;
      state.activeTestType = testType;
      hideValidationAlert();

      elements.watSetupSection.style.display = testType === 'wat' ? 'block' : 'none';
      elements.pictureSetupSection.style.display = testType === 'picture' ? 'block' : 'none';
      elements.pointerSetupSection.style.display = testType === 'pointer' ? 'block' : 'none';
      if (elements.sctSetupSection) elements.sctSetupSection.style.display = testType === 'sct' ? 'block' : 'none';
      if (elements.matSetupSection) elements.matSetupSection.style.display = testType === 'mat' ? 'block' : 'none';
    });
  });

  // Chip Group Helper
  function bindChipGroup(groupId, onChange) {
    const group = document.getElementById(groupId);
    if (!group) return;
    const buttons = group.querySelectorAll('.chip-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const val = btn.dataset.value;
        onChange(val);
      });
    });
  }

  // Bind Selection Chip Groups
  bindChipGroup('watDurationGroup', (val) => { state.watDuration = parseInt(val, 10) || 10; });
  bindChipGroup('watModeGroup', (val) => { state.watMode = val; });
  bindChipGroup('picSetGroup', (val) => { state.selectedPicSet = val; });
  bindChipGroup('picModeGroup', (val) => { state.picMode = val; });
  bindChipGroup('ptrSetGroup', (val) => { state.selectedPtrSet = val; });
  bindChipGroup('ptrModeGroup', (val) => { state.ptrMode = val; });

  // Unified SCT Chip Groups & Set Selection Binding
  if (elements.sctPairGroup) {
    bindChipGroup('sctPairGroup', (val) => { state.sctPairOption = val; });
  } else {
    state.sctPairOption = 'all';
  }
  bindChipGroup('sctModeGroup', (val) => { state.sctMode = val; });

  if (elements.sctSetGrid) {
    const sctChips = elements.sctSetGrid.querySelectorAll('[data-sct-set]');
    sctChips.forEach(btn => {
      btn.addEventListener('click', () => {
        sctChips.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.selectedSctSet = btn.dataset.sctSet;
      });
    });
  }

  // Blank PDF Exam Sheets download from setup screen
  if (elements.sctDownloadPdfSheetBtn) {
    elements.sctDownloadPdfSheetBtn.addEventListener('click', () => {
      downloadSctPdf(true);
    });
  }
  if (elements.sctUrduDownloadPdfSheetBtn) {
    elements.sctUrduDownloadPdfSheetBtn.addEventListener('click', () => {
      downloadUrduSctPdf(true);
    });
  }

  // SCT Sentence Navigation Controls
  if (elements.sctPrevBtn) {
    elements.sctPrevBtn.addEventListener('click', goToPreviousSctSentence);
  }
  if (elements.sctNextBtn) {
    elements.sctNextBtn.addEventListener('click', goToNextSctSentence);
  }

  // MAT Setup & Selection Bindings
  if (elements.matSetGrid) {
    const matChips = elements.matSetGrid.querySelectorAll('[data-mat-set]');
    matChips.forEach(btn => {
      btn.addEventListener('click', () => {
        matChips.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.selectedMatSet = btn.dataset.matSet;
      });
    });
  }
  bindChipGroup('matModeGroup', (val) => { state.matMode = val; });
  bindChipGroup('matDurationGroup', (val) => { state.matDuration = parseInt(val, 10) || 20; });

  // MAT Navigation Controls
  if (elements.matPrevBtn) {
    elements.matPrevBtn.addEventListener('click', goToPreviousMatQuestion);
  }
  if (elements.matNextBtn) {
    elements.matNextBtn.addEventListener('click', goToNextMatQuestion);
  }
  if (elements.sctHeaderPrevBtn) {
    elements.sctHeaderPrevBtn.addEventListener('click', goToPreviousSctSentence);
  }
  if (elements.sctHeaderNextBtn) {
    elements.sctHeaderNextBtn.addEventListener('click', goToNextSctSentence);
  }

  // SCT Pair Transition Modal Actions
  if (elements.sctStartPair2Btn) {
    elements.sctStartPair2Btn.addEventListener('click', () => {
      if (state.sctTransitionTimer) clearInterval(state.sctTransitionTimer);
      if (elements.sctPairModal) elements.sctPairModal.style.display = 'none';
      startSctQueueStep(state.sctQueueIndex + 1);
    });
  }
  if (elements.sctFinishTestEarlyBtn) {
    elements.sctFinishTestEarlyBtn.addEventListener('click', () => {
      if (state.sctTransitionTimer) clearInterval(state.sctTransitionTimer);
      if (elements.sctPairModal) elements.sctPairModal.style.display = 'none';
      endTest(false);
    });
  }

  // Urdu Phonetic Typing Auto-Mapper (Urdu writing automatically picked in Urdu typing mode)
  const URDU_PHONETIC_MAP = {
    'a': 'ا', 'A': 'آ',
    'b': 'ب', 'B': 'ؓ',
    'p': 'پ', 'P': 'ُ',
    't': 'ت', 'T': 'ٹ',
    'c': 'چ', 'C': 'ث',
    'j': 'ج', 'J': 'ض',
    'k': 'ک', 'K': 'خ',
    'g': 'گ', 'G': 'غ',
    'd': 'د', 'D': 'ڈ',
    'z': 'ز', 'Z': 'ذ',
    'r': 'ر', 'R': 'ڑ',
    's': 'س', 'S': 'ص',
    'x': 'ش', 'X': 'ژ',
    'f': 'ف', 'F': 'ف',
    'q': 'ق', 'Q': 'ق',
    'v': 'ط', 'V': 'ظ',
    'w': 'و', 'W': 'ؐ',
    'e': 'ع', 'E': 'ؑ',
    'y': 'ے', 'Y': 'ئ',
    'i': 'ی', 'I': 'ٰ',
    'o': 'ہ', 'O': 'ۃ',
    'u': 'ء', 'U': 'ء',
    'h': 'ح', 'H': 'ھ',
    'l': 'ل', 'L': 'ؒ',
    'm': 'م', 'M': 'ّ',
    'n': 'ن', 'N': 'ں',
    '?': '؟', ',': '،', ';': '؛'
  };

  if (elements.sentenceInput) {
    elements.sentenceInput.addEventListener('keydown', (e) => {
      const isUrduActive = (state.activeTestType === 'sct' && state.sctActiveStep && state.sctActiveStep.lang === 'urdu');
      if (isUrduActive && !e.ctrlKey && !e.altKey && !e.metaKey && e.key && e.key.length === 1) {
        if (URDU_PHONETIC_MAP[e.key]) {
          e.preventDefault();
          const char = URDU_PHONETIC_MAP[e.key];
          const start = elements.sentenceInput.selectionStart;
          const end = elements.sentenceInput.selectionEnd;
          const val = elements.sentenceInput.value;
          elements.sentenceInput.value = val.slice(0, start) + char + val.slice(end);
          elements.sentenceInput.selectionStart = elements.sentenceInput.selectionEnd = start + char.length;
          elements.sentenceInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
    });

    elements.sentenceInput.addEventListener('input', () => {
      if (state.activeTestType === 'sct' && state.practiceMode === 'typing') {
        const val = elements.sentenceInput.value.trim();
        state.sctCurrentResponses[state.currentIndex] = val;
        updateSctTypingStatus(state.currentIndex);
      }
    });
  }

  // Global Keyboard Navigation for SCT
  window.addEventListener('keydown', (e) => {
    if (state.activeTestType === 'sct' && elements.testView && elements.testView.classList.contains('active')) {
      if (e.target && e.target.tagName === 'INPUT' && e.key !== 'Enter') {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPreviousSctSentence();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        goToNextSctSentence();
      }
    }
  });

  // WAT Tabs
  elements.watTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.watTabs.forEach(b => b.classList.remove('active'));
      elements.tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const target = btn.dataset.tab;
      const targetEl = document.getElementById(target);
      if (targetEl) targetEl.classList.add('active');
      state.watTab = target;
      hideValidationAlert();

      // Smoothly move the tabs-header container to show the current tab option text completely
      if (btn.parentElement && typeof btn.parentElement.scrollTo === 'function') {
        const parent = btn.parentElement;
        const targetScrollLeft = btn.offsetLeft - (parent.clientWidth - btn.clientWidth) / 2;
        parent.scrollTo({ left: Math.max(0, targetScrollLeft), behavior: 'smooth' });
      }
    });
  });

  // Custom Words Input Listener for live count
  if (elements.customWordsInput) {
    elements.customWordsInput.addEventListener('input', () => {
      const raw = elements.customWordsInput.value.trim();
      const matches = raw.match(/[a-zA-Z]{2,}/g) || [];
      if (elements.customWordCountLabel) {
        const count = Math.min(matches.length, 300);
        elements.customWordCountLabel.textContent = matches.length > 300
          ? `300 words (capped from ${matches.length})`
          : `${count} word${count === 1 ? '' : 's'} entered`;
      }
      if (matches.length > 0) {
        hideValidationAlert();
      }
    });
  }

  // Audio Toggle in Test Hall
  elements.testAudioToggleBtn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    elements.testAudioToggleBtn.textContent = state.soundEnabled ? '🔊' : '🔇';
  });

  // Start & Readiness Modal Trigger Buttons
  elements.startTestBtn.addEventListener('click', () => {
    sounds.primeVoice();
    validateAndPromptReadiness();
  });
  
  if (elements.confirmStartBtn) {
    elements.confirmStartBtn.addEventListener('click', () => {
      sounds.primeVoice();
      hidePrepModal();
      launchTestSession();
    });
  }
  if (elements.cancelStartBtn) {
    elements.cancelStartBtn.addEventListener('click', hidePrepModal);
  }
  if (elements.prepModal) {
    elements.prepModal.addEventListener('click', (e) => {
      if (e.target === elements.prepModal) hidePrepModal();
    });
  }

  // Mobile Hamburger Menu Listeners
  if (elements.mobileMenuToggleBtn) {
    elements.mobileMenuToggleBtn.addEventListener('click', toggleMobileMenu);
  }
  if (elements.mobileNavBackdrop) {
    elements.mobileNavBackdrop.addEventListener('click', closeMobileMenu);
  }
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) {
      closeMobileMenu();
    }
  });

  // Candidate Data Deletion Listeners
  if (elements.navDeleteDataBtn) {
    elements.navDeleteDataBtn.addEventListener('click', showDataDeletionModal);
  }
  if (elements.clearDataReviewBtn) {
    elements.clearDataReviewBtn.addEventListener('click', showDataDeletionModal);
  }
  if (elements.footerDeleteDataBtn) {
    elements.footerDeleteDataBtn.addEventListener('click', showDataDeletionModal);
  }
  if (elements.termsDeleteDataBtn) {
    elements.termsDeleteDataBtn.addEventListener('click', showDataDeletionModal);
  }
  if (elements.confirmDeleteDataBtn) {
    elements.confirmDeleteDataBtn.addEventListener('click', () => {
      hideDataDeletionModal();
      executeFullDataDeletion();
    });
  }
  if (elements.cancelDeleteDataBtn) {
    elements.cancelDeleteDataBtn.addEventListener('click', hideDataDeletionModal);
  }
  if (elements.dataDeletionModal) {
    elements.dataDeletionModal.addEventListener('click', (e) => {
      if (e.target === elements.dataDeletionModal) hideDataDeletionModal();
    });
  }

  elements.testEndEarlyBtn.addEventListener('click', () => {
    if (confirm('End test session early and view summary log?')) {
      endTest(true);
    }
  });

  // Global Keydown (Escape to exit test or close modal)
  document.addEventListener('keydown', (e) => {
    if (elements.mainNav && elements.mainNav.classList.contains('is-open') && e.code === 'Escape') {
      closeMobileMenu();
      return;
    }
    if (elements.prepModal && elements.prepModal.style.display === 'flex' && e.code === 'Escape') {
      hidePrepModal();
      return;
    }
    if (elements.dataDeletionModal && elements.dataDeletionModal.style.display === 'flex' && e.code === 'Escape') {
      hideDataDeletionModal();
      return;
    }
    if (elements.testView.classList.contains('active') && e.code === 'Escape') {
      if (confirm('End test session early and view summary log?')) {
        endTest(true);
      }
    }
  });

  // Review Screen Actions
  if (elements.copyWordListBtn) {
    elements.copyWordListBtn.addEventListener('click', copyPracticeLog);
  }
  if (elements.downloadPdfBtn) {
    elements.downloadPdfBtn.addEventListener('click', downloadWordsPDF);
  }
  if (elements.newSetupBtn) {
    elements.newSetupBtn.addEventListener('click', () => {
      showView('setup');
    });
  }

  // Navigation Tab Switching
  document.querySelectorAll('.nav-tab-btn[data-nav]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      switchNavTab(btn.dataset.nav);
    });
  });

  // Footer Navigation Link Switching
  document.querySelectorAll('.footer-link-btn[data-nav]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      switchNavTab(btn.dataset.nav);
    });
  });

  // Logo Click
  if (elements.logoHomeBtn) {
    elements.logoHomeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      switchNavTab('home');
    });
  }

  // In-page navigation CTA buttons
  document.querySelectorAll('button[data-nav]').forEach(btn => {
    if (!btn.classList.contains('nav-tab-btn') && !btn.classList.contains('footer-link-btn')) {
      btn.addEventListener('click', () => {
        switchNavTab(btn.dataset.nav);
      });
    }
  });

  // Footer Quick Test Triggers
  document.querySelectorAll('[data-quick-test]').forEach(btn => {
    btn.addEventListener('click', () => {
      const testType = btn.dataset.quickTest;
      switchNavTab('home');
      const targetBtn = document.querySelector(`.test-type-btn[data-test="${testType}"]`);
      if (targetBtn) {
        targetBtn.click();
      }
    });
  });

  // Contact Form Handling
  initContactForm();
}

function getActivePracticeMode() {
  if (state.activeTestType === 'wat') {
    return state.watMode || 'paper';
  } else if (state.activeTestType === 'picture') {
    return state.picMode || 'paper';
  } else if (state.activeTestType === 'pointer') {
    return state.ptrMode || 'paper';
  } else if (state.activeTestType === 'sct') {
    return state.sctMode || 'paper';
  }
  return 'paper';
}

function proceedToStartModalOrLaunch() {
  const currentMode = getActivePracticeMode();
  if (currentMode === 'typing') {
    launchTestSession();
  } else {
    showPrepModal();
  }
}

function validatePictureSetAvailability(onSuccess) {
  const selectedSetKey = state.selectedPicSet || 'set-1';
  let pictures = [];
  if (selectedSetKey === 'random') {
    pictures = (typeof ISSB_PICTURE_STORIES !== 'undefined') ? ISSB_PICTURE_STORIES.slice(0, 4) : [];
  } else if (typeof ISSB_PICTURE_SETS !== 'undefined' && ISSB_PICTURE_SETS[selectedSetKey]) {
    pictures = [...ISSB_PICTURE_SETS[selectedSetKey].items];
  } else if (typeof ISSB_PICTURE_STORIES !== 'undefined') {
    pictures = ISSB_PICTURE_STORIES.slice(0, 4);
  }

  if (!pictures || pictures.length === 0) {
    showValidationAlert('⚠️ Cannot start test: Selected Picture Story set is unavailable.');
    return;
  }

  const firstPic = pictures[0];
  let firstSrc = '';
  if (typeof PICTURE_STORY_BASE64 !== 'undefined' && firstPic && firstPic.num && PICTURE_STORY_BASE64[firstPic.num]) {
    firstSrc = PICTURE_STORY_BASE64[firstPic.num].data || PICTURE_STORY_BASE64[firstPic.num];
  } else if (firstPic && firstPic.image) {
    firstSrc = encodeURI(firstPic.image);
  }

  if (!firstSrc && !firstPic.svg) {
    showValidationAlert('⚠️ Cannot start test: Picture sketch data is missing. Please refresh the page or contact contact.gjpractice@gmail.com');
    return;
  }

  if (firstPic.svg) {
    onSuccess();
    return;
  }

  // Pre-test image loading check before allowing the test to start
  const testImg = new Image();
  let done = false;

  const startBtn = elements.startTestBtn;
  const originalText = startBtn ? startBtn.innerHTML : '';
  if (startBtn) {
    startBtn.disabled = true;
    startBtn.innerHTML = '<span>⏳ Checking Picture Loading...</span>';
  }

  function cleanup() {
    if (startBtn) {
      startBtn.disabled = false;
      startBtn.innerHTML = originalText;
    }
  }

  const timeoutId = setTimeout(() => {
    if (done) return;
    done = true;
    cleanup();
    showValidationAlert('⚠️ Cannot start test: Image loading timed out. Please check your connection or contact contact.gjpractice@gmail.com');
  }, 4000);

  testImg.onload = () => {
    if (done) return;
    done = true;
    clearTimeout(timeoutId);
    cleanup();
    onSuccess();
  };

  testImg.onerror = () => {
    if (done) return;
    done = true;
    clearTimeout(timeoutId);
    cleanup();
    showValidationAlert('⚠️ Cannot start test: Picture failed to load. Please refresh the page or contact us at contact.gjpractice@gmail.com so we can solve it as soon as possible.');
  };

  testImg.src = firstSrc;
  if (testImg.complete && testImg.naturalWidth > 0) {
    testImg.onload();
  }
}

function validateAndPromptReadiness() {
  hideValidationAlert();

  // Validate WAT custom words or OCR tab
  if (state.activeTestType === 'wat') {
    if (state.watTab === 'imageTab') {
      showValidationAlert('Image word scanner feature is currently in development. Please select "Standard Word Sets" or "Custom Word List".');
      return;
    }

    if (state.watTab === 'customTab') {
      const raw = elements.customWordsInput.value.trim();
      const matches = raw.match(/[a-zA-Z]{2,}/g) || [];
      if (matches.length === 0) {
        showValidationAlert('No custom words provided. Please enter or paste words in the textarea before starting.');
        elements.customWordsInput.focus({ preventScroll: true });
        return;
      }
    }
    proceedToStartModalOrLaunch();
    return;
  }

  // Validate Picture Story: Test will not start if there is an error loading the picture
  if (state.activeTestType === 'picture') {
    validatePictureSetAvailability(() => {
      proceedToStartModalOrLaunch();
    });
    return;
  }

  proceedToStartModalOrLaunch();
}

function showPrepModal() {
  if (elements.prepModal) {
    elements.prepModal.style.display = 'flex';
  } else {
    launchTestSession();
  }
}

function hidePrepModal() {
  if (elements.prepModal) {
    elements.prepModal.style.display = 'none';
  }
}

function showDataDeletionModal() {
  closeMobileMenu();
  if (elements.dataDeletionModal) {
    elements.dataDeletionModal.style.display = 'flex';
  } else if (confirm('Permanently delete all candidate personal data, session responses, and stored preferences from this device?')) {
    executeFullDataDeletion();
  }
}

function hideDataDeletionModal() {
  if (elements.dataDeletionModal) {
    elements.dataDeletionModal.style.display = 'none';
  }
}

function executeFullDataDeletion() {
  // 1. Wipe in-memory candidate responses & test state
  state.userResponses = {};
  state.extractedWords = [];
  state.activeWords = [];
  state.activePictures = [];
  state.activePointers = [];
  state.lastCompletedList = null;
  state.currentIndex = 0;
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }

  // 2. Clear all input fields and textareas across the DOM
  if (elements.sentenceInput) elements.sentenceInput.value = '';
  if (elements.storyTextInput) elements.storyTextInput.value = '';
  if (elements.customWordsInput) {
    elements.customWordsInput.value = '';
    const customCountLabel = document.getElementById('customWordCountLabel');
    if (customCountLabel) customCountLabel.textContent = '0 words entered';
  }
  const contactName = document.getElementById('contactName');
  const contactEmail = document.getElementById('contactEmail');
  const contactMessage = document.getElementById('contactMessage');
  if (contactName) contactName.value = '';
  if (contactEmail) contactEmail.value = '';
  if (contactMessage) contactMessage.value = '';

  // 3. Clear Review Table DOM
  if (elements.reviewTableBody) elements.reviewTableBody.innerHTML = '';
  if (elements.statTotalWords) elements.statTotalWords.textContent = '0';
  if (elements.statTimeElapsed) elements.statTimeElapsed.textContent = '0s';
  if (elements.statTypedCount) elements.statTypedCount.textContent = '0';

  // 4. Wipe client localStorage and sessionStorage
  SecurityPrivacy.SafeStorage.clear();

  // Reset theme to default dark
  document.documentElement.setAttribute('data-theme', 'dark');
  document.body.setAttribute('data-theme', 'dark');
  if (elements.themeToggleBtn) elements.themeToggleBtn.textContent = '🌙';

  // 5. Hide active views and return to setup view
  showView('setup');
  switchNavTab('home', true);

  // 6. Show clean confirmation notice to user
  showValidationAlert('✓ All candidate personal data, session history, and preferences have been permanently deleted.');
  const alertEl = document.getElementById('validationAlert');
  if (alertEl) {
    alertEl.style.backgroundColor = 'rgba(16, 185, 129, 0.15)';
    alertEl.style.borderColor = 'rgba(16, 185, 129, 0.4)';
    alertEl.style.color = '#34d399';
    setTimeout(() => {
      hideValidationAlert();
      alertEl.style.backgroundColor = '';
      alertEl.style.borderColor = '';
      alertEl.style.color = '';
    }, 5000);
  }
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    if (document.exitFullscreen) document.exitFullscreen();
  }
}

// Start Test Lifecycle
function launchTestSession() {
  sounds.init();
  state.currentIndex = 0;
  state.userResponses = {};
  state.testStartTime = new Date();

  // In SCT mode, hide item count wrap in top bar; show in other test types
  if (elements.testItemCountWrap) {
    elements.testItemCountWrap.style.display = (state.activeTestType === 'sct') ? 'none' : 'inline';
  }

  // Instantly scroll window and document to top
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;

  if (state.activeTestType === 'wat') {
    startWATTest();
  } else if (state.activeTestType === 'picture') {
    startPictureTest();
  } else if (state.activeTestType === 'pointer') {
    startPointerTest();
  } else if (state.activeTestType === 'sct') {
    startSCTTest();
  } else if (state.activeTestType === 'mat') {
    startMatTest();
  }
}

// 1. Start WAT Test
function startWATTest() {
  let words = [];

  if (state.watTab === 'presetTab') {
    if (state.selectedPresetKey === 'wat-random') {
      const pool = (typeof ALL_AUTHENTIC_ISSB_WORDS !== 'undefined' && ALL_AUTHENTIC_ISSB_WORDS.length > 0)
        ? [...ALL_AUTHENTIC_ISSB_WORDS]
        : [...ISSB_WORD_SETS['wat-set-1'].words];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      words = pool.slice(0, 100);
    } else {
      const selected = ISSB_WORD_SETS[state.selectedPresetKey] || ISSB_WORD_SETS['wat-set-1'];
      words = [...selected.words];
    }
  } else if (state.watTab === 'customTab') {
    const raw = elements.customWordsInput.value.trim();
    const matches = raw.match(/[a-zA-Z]{2,}/g) || [];
    words = matches.slice(0, 300).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
    
    if (words.length === 0) {
      showValidationAlert('No custom words provided. Please enter words in the custom box.');
      return;
    }
  } else {
    // Default fallback to standard set 1
    words = [...ISSB_WORD_SETS['wat-set-1'].words];
  }

  state.activeWords = words;
  state.durationSeconds = state.watDuration || 10;
  state.practiceMode = state.watMode || 'paper';

  elements.testTypeBadge.textContent = 'WAT';
  if (elements.testItemCountWrap) elements.testItemCountWrap.style.display = 'inline';
  elements.itemLabelText.textContent = 'Word';
  elements.phaseIndicatorBadge.style.display = 'none';
  elements.currentWordDisplay.style.display = 'block';
  elements.pictureDisplayContainer.style.display = 'none';
  elements.pointerDisplayContainer.style.display = 'none';
  if (elements.writingTimeContainer) elements.writingTimeContainer.style.display = 'none';
  document.body.classList.remove('story-writing-active');
  document.documentElement.classList.remove('story-writing-active');

  if (elements.wordCard) {
    elements.wordCard.classList.remove('story-card-transparent');
  }

  // Timer counting display is hidden in WAT (runs in background)
  if (elements.timerCircleWrapper) {
    elements.timerCircleWrapper.style.display = 'none';
  }

  if (state.practiceMode === 'typing') {
    elements.typingArea.style.display = 'block';
    elements.sentenceInput.style.display = 'block';
    elements.storyTextInput.style.display = 'none';
    elements.typingHintText.textContent = `Type sentence within ${state.durationSeconds}s (Auto-saves on advance)`;
  } else {
    elements.typingArea.style.display = 'none';
  }

  elements.totalWordsNum.textContent = state.activeWords.length;

  showView('test');
  runWATSlide();
}

function runWATSlide() {
  clearInterval(state.timerInterval);

  if (state.currentIndex >= state.activeWords.length) {
    endTest(false);
    return;
  }

  const currentWord = state.activeWords[state.currentIndex];
  state.timeRemaining = state.durationSeconds;

  elements.currentWordNum.textContent = state.currentIndex + 1;
  elements.currentWordDisplay.textContent = currentWord;
  elements.timerSecondsText.textContent = state.timeRemaining;
  updateTimerSvg(state.timeRemaining, state.durationSeconds);

  if (elements.timerCircleWrapper) {
    elements.timerCircleWrapper.style.display = 'none';
  }

  elements.wordCard.classList.remove('transition-flash', 'warning-tick');
  void elements.wordCard.offsetWidth;
  elements.wordCard.classList.add('transition-flash');

  // Louder, prominent dual-tone chime when word changes
  sounds.playTransition();

  if (state.practiceMode === 'typing') {
    elements.sentenceInput.value = state.userResponses[state.currentIndex] || '';
    elements.sentenceInput.focus({ preventScroll: true });
  }

  state.timerInterval = setInterval(() => {
    state.timeRemaining -= 0.1;
    const wholeSec = Math.ceil(state.timeRemaining);

    if (state.timeRemaining <= 0) {
      clearInterval(state.timerInterval);
      saveWATSentence();
      state.currentIndex++;
      runWATSlide();
      return;
    }

    elements.timerSecondsText.textContent = Math.max(1, wholeSec);
    updateTimerSvg(state.timeRemaining, state.durationSeconds);
  }, 100);
}

function saveWATSentence() {
  if (state.practiceMode === 'typing') {
    const val = elements.sentenceInput.value.trim();
    if (val) state.userResponses[state.currentIndex] = val;
  }
}

// 7-Second Intermission Gap Between Stories
function runGapPhase(nextCallback) {
  state.storyPhase = 'gap';
  state.timeRemaining = 7;

  document.body.classList.remove('story-writing-active');
  document.documentElement.classList.remove('story-writing-active');
  if (elements.writingTimeContainer) elements.writingTimeContainer.style.display = 'none';

  if (elements.timerCircleWrapper) elements.timerCircleWrapper.style.display = 'none';
  elements.pictureDisplayContainer.style.display = 'none';
  elements.pointerDisplayContainer.style.display = 'none';
  elements.typingArea.style.display = 'none';
  elements.currentWordDisplay.style.display = 'block';
  elements.currentWordDisplay.innerHTML = `<span style="font-size: clamp(1.4rem, 4.5vw, 2.2rem); color: #38bdf8; font-weight: 800;">⏳ Next Story in 7s...</span>`;

  elements.phaseIndicatorBadge.style.display = 'inline-block';
  elements.phaseIndicatorBadge.className = 'phase-badge observing';
  elements.phaseIndicatorBadge.textContent = '⏳ Get Ready for Next Story (7s)';
  elements.timerSecondsText.textContent = '7';
  updateTimerSvg(7, 7);

  clearInterval(state.timerInterval);
  let gapSec = 7;

  state.timerInterval = setInterval(() => {
    state.timeRemaining -= 0.1;
    const wholeSec = Math.ceil(state.timeRemaining);

    if (wholeSec > 0 && wholeSec !== gapSec) {
      gapSec = wholeSec;
      sounds.playTick();
      elements.currentWordDisplay.innerHTML = `<span style="font-size: clamp(1.4rem, 4.5vw, 2.2rem); color: #38bdf8; font-weight: 800;">⏳ Next Story in ${gapSec}s...</span>`;
    }

    if (state.timeRemaining <= 0) {
      clearInterval(state.timerInterval);
      elements.currentWordDisplay.style.display = 'none';
      nextCallback();
      return;
    }

    elements.timerSecondsText.textContent = Math.max(1, wholeSec);
    updateTimerSvg(state.timeRemaining, 7);
  }, 100);
}

// Preload picture sketches in memory for instant 0ms switching
function preloadPicture(idx) {
  if (!state.activePictures || !state.activePictures[idx]) return;
  const p = state.activePictures[idx];
  const url = p.image || p.imagePath || (p.num ? `picture_stories/PS-${p.num}.webp` : null);
  if (url) {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  }
}

// 2. Start Picture Story (12 Standard 4-Story Sets + PS-24 Final Single Image + Random Set)
function startPictureTest() {
  const selectedSetKey = state.selectedPicSet || 'set-1';
  if (selectedSetKey === 'random') {
    const pool = (typeof ISSB_PICTURE_STORIES !== 'undefined') ? [...ISSB_PICTURE_STORIES] : [];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    state.activePictures = pool.slice(0, 4);
  } else if (typeof ISSB_PICTURE_SETS !== 'undefined' && ISSB_PICTURE_SETS[selectedSetKey]) {
    state.activePictures = [...ISSB_PICTURE_SETS[selectedSetKey].items];
  } else {
    state.activePictures = pictureStoryDeck.draw(4);
  }

  // Preload initial sketches
  preloadPicture(0);
  preloadPicture(1);

  state.observeSeconds = 30; // 30s observe
  state.writeSeconds = 210; // 3 min 30s write
  state.practiceMode = state.picMode || 'paper';

  elements.testTypeBadge.textContent = 'PICTURE STORY';
  if (elements.testItemCountWrap) elements.testItemCountWrap.style.display = 'inline';
  elements.itemLabelText.textContent = 'Story';
  elements.currentWordDisplay.style.display = 'none';
  elements.pointerDisplayContainer.style.display = 'none';
  elements.pictureDisplayContainer.style.display = 'flex';
  elements.phaseIndicatorBadge.style.display = 'inline-block';
  elements.typingArea.style.display = 'none';

  if (elements.wordCard) {
    elements.wordCard.classList.add('story-card-transparent');
  }

  if (elements.timerCircleWrapper) {
    elements.timerCircleWrapper.style.display = 'none';
  }

  elements.totalWordsNum.textContent = String(state.activePictures.length);

  showView('test');
  runPictureStoryItem();
}

function renderPictureErrorUI(container) {
  if (!container) return;
  container.innerHTML = `
    <div class="picture-error-card" role="alert">
      <div class="picture-error-icon">⚠️</div>
      <div class="picture-error-title">Picture Failed to Load</div>
      <p class="picture-error-msg">
        The test is paused. Please refresh the page or contact us at <a href="mailto:contact.gjpractice@gmail.com" class="picture-error-link">contact.gjpractice@gmail.com</a> so we can solve it as soon as possible.
      </p>
      <div style="display: flex; gap: 8px; justify-content: center; flex-wrap: wrap;">
        <button type="button" class="btn-retry-pic" id="btnRetryPicLoad">
          <span>🔄 Retry Loading</span>
        </button>
        <button type="button" class="btn-retry-pic" id="btnReloadPagePicError" style="background: rgba(239, 68, 68, 0.15); border-color: rgba(239, 68, 68, 0.4); color: #fca5a5;">
          <span>🔄 Refresh Page</span>
        </button>
      </div>
    </div>
  `;

  // Attach safe DOM event listeners without inline HTML attributes to enforce CSP compliance
  const retryBtn = container.querySelector('#btnRetryPicLoad');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      runPictureStoryItem();
    });
  }
  const reloadBtn = container.querySelector('#btnReloadPagePicError');
  if (reloadBtn) {
    reloadBtn.addEventListener('click', () => {
      window.location.reload();
    });
  }
}

window.retryCurrentPictureStory = function() {
  runPictureStoryItem();
};

function runPictureStoryItem() {
  if (state.currentIndex >= state.activePictures.length) {
    endTest(false);
    return;
  }

  // Clear any existing timer interval immediately
  clearInterval(state.timerInterval);

  // Ensure view stays at top
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;

  const currentPic = state.activePictures[state.currentIndex];
  elements.currentWordNum.textContent = state.currentIndex + 1;
  state.storyPhase = 'loading';

  // 1. Initial Loading State — Observation timer is NOT started yet
  elements.currentWordDisplay.style.display = 'none';
  elements.pointerDisplayContainer.style.display = 'none';
  elements.pictureDisplayContainer.style.display = 'flex';
  elements.typingArea.style.display = 'none';
  if (elements.writingTimeContainer) elements.writingTimeContainer.style.display = 'none';
  document.body.classList.remove('story-writing-active');
  document.documentElement.classList.remove('story-writing-active');
  if (elements.wordCard) {
    elements.wordCard.classList.add('story-card-transparent');
  }
  elements.phaseIndicatorBadge.style.display = 'inline-block';
  elements.phaseIndicatorBadge.className = 'phase-badge observing';
  elements.phaseIndicatorBadge.style.borderColor = '';
  elements.phaseIndicatorBadge.style.color = '';
  elements.phaseIndicatorBadge.textContent = '⏳ Loading Sketch...';

  if (elements.timerCircleWrapper) elements.timerCircleWrapper.style.display = 'none';
  elements.timerSecondsText.textContent = '30';
  updateTimerSvg(30, 30);

  elements.storyTextInput.value = state.userResponses[state.currentIndex] || '';
  elements.storyTextInput.disabled = true;

  if (elements.pictureTitleText) {
    elements.pictureTitleText.textContent = '';
  }

  // Placeholder while loading
  elements.pictureSvgBox.innerHTML = `
    <div style="padding: 2rem 1.5rem; text-align: center; color: var(--text-secondary);">
      <div style="font-size: 2.2rem; margin-bottom: 0.5rem;">🖼️</div>
      <div style="font-weight: 700; font-size: 0.95rem; color: #38bdf8;">Loading Picture Story ${state.currentIndex + 1}...</div>
    </div>
  `;

  // 2. Resolve image source (direct from picture_data.js in memory, or relative file path)
  let imgSrc = '';
  if (typeof PICTURE_STORY_BASE64 !== 'undefined' && currentPic && currentPic.num && PICTURE_STORY_BASE64[currentPic.num]) {
    const b64Entry = PICTURE_STORY_BASE64[currentPic.num];
    imgSrc = b64Entry.data || b64Entry;
  } else if (currentPic.image) {
    imgSrc = encodeURI(currentPic.image);
  }

  if (currentPic.svg) {
    const cleanSvg = SecurityPrivacy.sanitizeSvg(currentPic.svg);
    if (cleanSvg) {
      elements.pictureSvgBox.innerHTML = cleanSvg;
      startPictureObservationTimer();
      return;
    }
  }

  if (!imgSrc) {
    handlePictureLoadError();
    return;
  }

  // 3. Preload image and ONLY start the 30-second observation timer when image has loaded successfully
  let isHandled = false;
  // Helper to safely render image element without innerHTML string interpolation
  const renderSafePicture = (src) => {
    elements.pictureSvgBox.textContent = '';
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Picture failed to load. Please refresh the page or contact us at contact.gjpractice@gmail.com so we can solve it as soon as possible.';
    img.className = 'picture-story-image';
    elements.pictureSvgBox.appendChild(img);
  };

  const loader = new Image();

  loader.onload = () => {
    if (isHandled) return;
    isHandled = true;

    // Display image in DOM safely
    renderSafePicture(imgSrc);

    // START OBSERVING COUNTDOWN ONLY AFTER SUCCESSFUL IMAGE LOAD
    startPictureObservationTimer();
  };

  loader.onerror = () => {
    if (isHandled) return;
    isHandled = true;

    // Try base64 fallback if not already using it
    const fallbackB64 = (typeof PICTURE_STORY_BASE64 !== 'undefined' && currentPic.num && PICTURE_STORY_BASE64[currentPic.num])
      ? (PICTURE_STORY_BASE64[currentPic.num].data || PICTURE_STORY_BASE64[currentPic.num])
      : '';

    if (fallbackB64 && imgSrc !== fallbackB64) {
      imgSrc = fallbackB64;
      const retryLoader = new Image();
      retryLoader.onload = () => {
        renderSafePicture(imgSrc);
        startPictureObservationTimer();
      };
      retryLoader.onerror = () => {
        handlePictureLoadError();
      };
      retryLoader.src = fallbackB64;
    } else {
      handlePictureLoadError();
    }
  };

  loader.src = imgSrc;

  // If already cached and complete immediately
  if (loader.complete && loader.naturalWidth > 0) {
    loader.onload();
  }
}

function handlePictureLoadError() {
  clearInterval(state.timerInterval);
  state.storyPhase = 'error';

  // Timer does NOT run when image loading fails
  if (elements.timerCircleWrapper) elements.timerCircleWrapper.style.display = 'none';

  elements.phaseIndicatorBadge.className = 'phase-badge observing';
  elements.phaseIndicatorBadge.style.borderColor = 'rgba(239, 68, 68, 0.5)';
  elements.phaseIndicatorBadge.style.color = '#f87171';
  elements.phaseIndicatorBadge.textContent = '⚠️ Test Paused — Image Error';

  renderPictureErrorUI(elements.pictureSvgBox);
}

function startPictureObservationTimer() {
  state.storyPhase = 'observe';
  state.timeRemaining = state.observeSeconds;

  document.body.classList.remove('story-writing-active');
  document.documentElement.classList.remove('story-writing-active');
  if (elements.writingTimeContainer) elements.writingTimeContainer.style.display = 'none';

  elements.phaseIndicatorBadge.className = 'phase-badge observing';
  elements.phaseIndicatorBadge.style.borderColor = '';
  elements.phaseIndicatorBadge.style.color = '';
  elements.phaseIndicatorBadge.textContent = '🔍 Observing (30s)';

  if (elements.timerCircleWrapper) elements.timerCircleWrapper.style.display = 'none';

  elements.wordCard.classList.remove('transition-flash', 'warning-tick');
  void elements.wordCard.offsetWidth;
  elements.wordCard.classList.add('transition-flash');

  sounds.playTransition();
  updateTimerSvg(state.timeRemaining, state.observeSeconds);

  let lastSec = -1;
  clearInterval(state.timerInterval);

  state.timerInterval = setInterval(() => {
    state.timeRemaining -= 0.1;
    const wholeSec = Math.ceil(state.timeRemaining);

    if (wholeSec <= 3 && wholeSec > 0 && wholeSec !== lastSec) {
      lastSec = wholeSec;
      sounds.playTick();
      if (wholeSec === 1) {
        // Pre-warm speech synthesis engine 1s before writing begins
        sounds.primeVoice();
      }
    }

    if (state.timeRemaining <= 0) {
      clearInterval(state.timerInterval);
      runPictureWritingPhase();
      return;
    }

    elements.timerSecondsText.textContent = Math.max(1, wholeSec);
    updateTimerSvg(state.timeRemaining, state.observeSeconds);
  }, 100);
}

function runPictureWritingPhase() {
  state.storyPhase = 'write';
  state.timeRemaining = state.writeSeconds;

  // Pure white background during writing phase (no army_bg)
  document.body.classList.add('story-writing-active');
  document.documentElement.classList.add('story-writing-active');

  // Picture hides when observation phase ends (for both writing and typing modes)
  elements.pictureDisplayContainer.style.display = 'none';
  elements.pointerDisplayContainer.style.display = 'none';
  elements.currentWordDisplay.style.display = 'none';

  if (elements.timerCircleWrapper) elements.timerCircleWrapper.style.display = 'none';

  // Display Writing Time Container
  if (elements.writingTimeContainer) {
    elements.writingTimeContainer.style.display = 'flex';
    elements.writingTimeHeading.textContent = 'Writing Time';
    elements.writingTimeAlertMsg.style.display = 'none';
    elements.writingTimeAlertMsg.textContent = '';
    if (elements.writingTimeSubtext) {
      elements.writingTimeSubtext.textContent = (state.practiceMode === 'typing')
        ? 'Type your story narrative in the box below'
        : 'Write your story narrative in your notebook';
    }
  }

  elements.phaseIndicatorBadge.className = 'phase-badge writing';
  elements.phaseIndicatorBadge.textContent = '✍️ Writing Time';

  // Announce "Start Writing" instantaneously with zero latency
  sounds.speakVoice('Start Writing');

  // Preload next picture in background during writing time
  preloadPicture(state.currentIndex + 1);

  if (state.practiceMode === 'typing') {
    elements.typingArea.style.display = 'block';
    elements.sentenceInput.style.display = 'none';
    elements.storyTextInput.style.display = 'block';
    elements.typingHintText.textContent = 'Write your 3m 30s story (Background, Action, Outcome) — auto-saves on advance';
    elements.storyTextInput.disabled = false;
    elements.storyTextInput.focus({ preventScroll: true });
  } else {
    elements.typingArea.style.display = 'none';
  }

  updateTimerSvg(state.timeRemaining, state.writeSeconds);
  let lastSec = -1;
  let halfTimeAnnounced = false;
  let oneMinAnnounced = false;

  state.timerInterval = setInterval(() => {
    state.timeRemaining -= 0.1;
    const wholeSec = Math.ceil(state.timeRemaining);

    // Audio & written cue when 1.5 min passed (90s elapsed, 120s remaining of 210s)
    const halfTimeThreshold = Math.max(0, state.writeSeconds - 90);
    if (!halfTimeAnnounced && state.timeRemaining <= halfTimeThreshold && state.timeRemaining > 60) {
      halfTimeAnnounced = true;
      sounds.speakVoice('More than half time passed');
      if (elements.writingTimeAlertMsg) {
        elements.writingTimeAlertMsg.textContent = '⚠️ More than half time passed';
        elements.writingTimeAlertMsg.style.display = 'inline-flex';
      }
    }

    // Audio & written cue when 59 sec remain
    if (!oneMinAnnounced && state.timeRemaining <= 59) {
      oneMinAnnounced = true;
      sounds.speakVoice('Less than one minute is remaining');
      if (elements.writingTimeAlertMsg) {
        elements.writingTimeAlertMsg.textContent = '⚠️ Less than one minute is remaining';
        elements.writingTimeAlertMsg.style.display = 'inline-flex';
      }
    }

    if (wholeSec <= 5 && wholeSec > 0 && wholeSec !== lastSec) {
      lastSec = wholeSec;
      sounds.playTick();
    }

    if (state.timeRemaining <= 0) {
      clearInterval(state.timerInterval);
      state.timeRemaining = 0;

      // 1. Immediately indicate Stop Writing on screen
      if (elements.writingTimeHeading) elements.writingTimeHeading.textContent = 'Stop Writing';
      if (elements.writingTimeAlertMsg) {
        elements.writingTimeAlertMsg.textContent = '🛑 Time Expired — Stop Writing';
        elements.writingTimeAlertMsg.style.display = 'inline-flex';
      }
      elements.phaseIndicatorBadge.textContent = '🛑 Stop Writing';

      // 2. Immediately save candidate input and disable typing
      saveStoryText();
      if (state.practiceMode === 'typing') {
        elements.storyTextInput.disabled = true;
      }

      // 3. Announce "Stop Writing" and advance ONLY once the speech finishes
      sounds.speakVoice('Stop Writing', () => {
        document.body.classList.remove('story-writing-active');
        document.documentElement.classList.remove('story-writing-active');
        if (elements.writingTimeContainer) elements.writingTimeContainer.style.display = 'none';

        state.currentIndex++;
        if (state.currentIndex >= state.activePictures.length) {
          endTest(false);
        } else {
          runGapPhase(() => {
            runPictureStoryItem();
          });
        }
      });
      return;
    }

    const mins = Math.floor(wholeSec / 60);
    const secs = wholeSec % 60;
    elements.timerSecondsText.textContent = mins > 0 ? `${mins}:${secs < 10 ? '0' : ''}${secs}` : `${wholeSec}s`;
    updateTimerSvg(state.timeRemaining, state.writeSeconds);
  }, 100);
}

// 3. Start Pointer Story (13 Standard Sets + Random Set)
function startPointerTest() {
  const selectedSetKey = state.selectedPtrSet || 'ptr-set-1';
  if (selectedSetKey === 'random') {
    const pool = (typeof ISSB_POINTER_STORIES !== 'undefined') ? [...ISSB_POINTER_STORIES] : [];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    state.activePointers = pool.slice(0, 2);
  } else if (typeof ISSB_POINTER_SETS !== 'undefined' && ISSB_POINTER_SETS[selectedSetKey]) {
    state.activePointers = [...ISSB_POINTER_SETS[selectedSetKey].items];
  } else {
    state.activePointers = pointerStoryDeck.draw(2);
  }

  state.observeSeconds = 30; // 30s observe
  state.writeSeconds = 210; // 3 min 30s write
  state.practiceMode = state.ptrMode || 'paper';

  elements.testTypeBadge.textContent = 'POINTER STORY';
  if (elements.testItemCountWrap) elements.testItemCountWrap.style.display = 'inline';
  elements.itemLabelText.textContent = 'Story';
  elements.currentWordDisplay.style.display = 'none';
  elements.pictureDisplayContainer.style.display = 'none';
  elements.pointerDisplayContainer.style.display = 'block';
  elements.phaseIndicatorBadge.style.display = 'inline-block';
  elements.typingArea.style.display = 'none';

  if (elements.wordCard) {
    elements.wordCard.classList.add('story-card-transparent');
  }

  if (elements.timerCircleWrapper) {
    elements.timerCircleWrapper.style.display = 'none';
  }

  elements.totalWordsNum.textContent = String(state.activePointers.length);

  showView('test');
  runPointerStoryItem();
}

function runPointerStoryItem() {
  if (state.currentIndex >= state.activePointers.length) {
    endTest(false);
    return;
  }

  // Ensure view stays at top
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;

  const currentPtr = state.activePointers[state.currentIndex];
  elements.currentWordNum.textContent = state.currentIndex + 1;
  elements.pointerPromptText.textContent = currentPtr.starter;
  elements.currentWordDisplay.style.display = 'none';
  elements.pictureDisplayContainer.style.display = 'none';
  elements.pointerDisplayContainer.style.display = 'block';
  elements.typingArea.style.display = 'none';
  if (elements.writingTimeContainer) elements.writingTimeContainer.style.display = 'none';
  document.body.classList.remove('story-writing-active');
  document.documentElement.classList.remove('story-writing-active');
  if (elements.wordCard) {
    elements.wordCard.classList.add('story-card-transparent');
  }
  elements.phaseIndicatorBadge.style.display = 'inline-block';

  if (elements.timerCircleWrapper) elements.timerCircleWrapper.style.display = 'none';

  // Phase 1: 30s Reading (Hide typing text box while reading starter situation)
  state.storyPhase = 'observe';
  state.timeRemaining = state.observeSeconds;
  elements.phaseIndicatorBadge.className = 'phase-badge observing';
  elements.phaseIndicatorBadge.textContent = '🔍 Reading Starter (30s)';

  elements.storyTextInput.value = state.userResponses[state.currentIndex] || '';
  elements.storyTextInput.disabled = true;

  elements.wordCard.classList.remove('transition-flash', 'warning-tick');
  void elements.wordCard.offsetWidth;
  elements.wordCard.classList.add('transition-flash');

  sounds.playTransition();
  updateTimerSvg(state.timeRemaining, state.observeSeconds);

  let lastSec = -1;
  clearInterval(state.timerInterval);

  state.timerInterval = setInterval(() => {
    state.timeRemaining -= 0.1;
    const wholeSec = Math.ceil(state.timeRemaining);

    if (wholeSec <= 3 && wholeSec > 0 && wholeSec !== lastSec) {
      lastSec = wholeSec;
      sounds.playTick();
      if (wholeSec === 1) {
        // Pre-warm speech synthesis engine 1s before writing begins
        sounds.primeVoice();
      }
    }

    if (state.timeRemaining <= 0) {
      clearInterval(state.timerInterval);
      runPointerWritingPhase();
      return;
    }

    elements.timerSecondsText.textContent = Math.max(1, wholeSec);
    updateTimerSvg(state.timeRemaining, state.observeSeconds);
  }, 100);
}

function runPointerWritingPhase() {
  state.storyPhase = 'write';
  state.timeRemaining = state.writeSeconds;

  const currentPtr = state.activePointers[state.currentIndex];

  // Pure white background during writing phase (no army_bg)
  document.body.classList.add('story-writing-active');
  document.documentElement.classList.add('story-writing-active');

  // Starter card hides when reading ends
  elements.pointerDisplayContainer.style.display = 'none';
  elements.pictureDisplayContainer.style.display = 'none';
  elements.currentWordDisplay.style.display = 'none';

  if (elements.timerCircleWrapper) elements.timerCircleWrapper.style.display = 'none';

  // Display Writing Time Container
  if (elements.writingTimeContainer) {
    elements.writingTimeContainer.style.display = 'flex';
    elements.writingTimeHeading.textContent = 'Writing Time';
    elements.writingTimeAlertMsg.style.display = 'none';
    elements.writingTimeAlertMsg.textContent = '';
    if (elements.writingTimeSubtext) {
      elements.writingTimeSubtext.textContent = (state.practiceMode === 'typing')
        ? 'Type your story completion in the box below'
        : 'Write your story narrative in your notebook';
    }
  }

  elements.phaseIndicatorBadge.className = 'phase-badge writing';
  elements.phaseIndicatorBadge.textContent = '✍️ Writing Time';

  // Announce "Start Writing" instantaneously with zero latency
  sounds.speakVoice('Start Writing');

  if (state.practiceMode === 'typing') {
    elements.typingArea.style.display = 'block';
    elements.sentenceInput.style.display = 'none';
    elements.storyTextInput.style.display = 'block';
    elements.typingHintText.textContent = 'Write your 3m 30s story completion — auto-saves on advance';
    elements.storyTextInput.disabled = false;
    // In typing mode, pre-write the initial line in the textbox if empty
    if (!elements.storyTextInput.value || elements.storyTextInput.value.trim() === '') {
      elements.storyTextInput.value = (currentPtr.starter ? currentPtr.starter + ' ' : '');
    }
    elements.storyTextInput.focus({ preventScroll: true });
    const len = elements.storyTextInput.value.length;
    elements.storyTextInput.setSelectionRange(len, len);
  } else {
    elements.typingArea.style.display = 'none';
  }

  updateTimerSvg(state.timeRemaining, state.writeSeconds);
  let lastSec = -1;
  let halfTimeAnnounced = false;
  let oneMinAnnounced = false;

  state.timerInterval = setInterval(() => {
    state.timeRemaining -= 0.1;
    const wholeSec = Math.ceil(state.timeRemaining);

    // Audio & written cue when 1.5 min passed (90s elapsed, 120s remaining of 210s)
    const halfTimeThreshold = Math.max(0, state.writeSeconds - 90);
    if (!halfTimeAnnounced && state.timeRemaining <= halfTimeThreshold && state.timeRemaining > 60) {
      halfTimeAnnounced = true;
      sounds.speakVoice('More than half time passed');
      if (elements.writingTimeAlertMsg) {
        elements.writingTimeAlertMsg.textContent = '⚠️ More than half time passed';
        elements.writingTimeAlertMsg.style.display = 'inline-flex';
      }
    }

    // Audio & written cue when 59 sec remain
    if (!oneMinAnnounced && state.timeRemaining <= 59) {
      oneMinAnnounced = true;
      sounds.speakVoice('Less than one minute is remaining');
      if (elements.writingTimeAlertMsg) {
        elements.writingTimeAlertMsg.textContent = '⚠️ Less than one minute is remaining';
        elements.writingTimeAlertMsg.style.display = 'inline-flex';
      }
    }

    if (wholeSec <= 5 && wholeSec > 0 && wholeSec !== lastSec) {
      lastSec = wholeSec;
      sounds.playTick();
    }

    if (state.timeRemaining <= 0) {
      clearInterval(state.timerInterval);
      state.timeRemaining = 0;

      // 1. Immediately indicate Stop Writing on screen
      if (elements.writingTimeHeading) elements.writingTimeHeading.textContent = 'Stop Writing';
      if (elements.writingTimeAlertMsg) {
        elements.writingTimeAlertMsg.textContent = '🛑 Time Expired — Stop Writing';
        elements.writingTimeAlertMsg.style.display = 'inline-flex';
      }
      elements.phaseIndicatorBadge.textContent = '🛑 Stop Writing';

      // 2. Immediately save candidate input and disable typing
      saveStoryText();
      if (state.practiceMode === 'typing') {
        elements.storyTextInput.disabled = true;
      }

      // 3. Announce "Stop Writing" and advance ONLY once the speech finishes
      sounds.speakVoice('Stop Writing', () => {
        document.body.classList.remove('story-writing-active');
        document.documentElement.classList.remove('story-writing-active');
        if (elements.writingTimeContainer) elements.writingTimeContainer.style.display = 'none';

        state.currentIndex++;
        if (state.currentIndex >= state.activePointers.length) {
          endTest(false);
        } else {
          runGapPhase(() => {
            runPointerStoryItem();
          });
        }
      });
      return;
    }

    const mins = Math.floor(wholeSec / 60);
    const secs = wholeSec % 60;
    elements.timerSecondsText.textContent = mins > 0 ? `${mins}:${secs < 10 ? '0' : ''}${secs}` : `${wholeSec}s`;
    updateTimerSvg(state.timeRemaining, state.writeSeconds);
  }, 100);
}

function saveStoryText() {
  if (state.practiceMode === 'typing') {
    const val = elements.storyTextInput.value.trim();
    if (state.activeTestType === 'pointer') {
      const currentPtr = state.activePointers[state.currentIndex];
      const starter = currentPtr ? currentPtr.starter.trim() : '';
      const addedText = val.replace(starter, '').trim();
      if (addedText.length > 0) {
        state.userResponses[state.currentIndex] = val;
      } else {
        delete state.userResponses[state.currentIndex];
      }
    } else {
      if (val.length > 0) {
        state.userResponses[state.currentIndex] = val;
      } else {
        delete state.userResponses[state.currentIndex];
      }
    }
  }
}

function updateTimerSvg(remaining, total) {
  const circle = elements.timerSvgCircle;
  if (!circle || circle.offsetParent === null) return;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  
  const fraction = Math.max(0, remaining / total);
  const offset = circumference * (1 - fraction);

  circle.style.strokeDasharray = `${circumference}`;
  circle.style.strokeDashoffset = `${offset}`;

  if (fraction < 0.25) {
    circle.style.stroke = '#ef4444';
  } else if (fraction < 0.5) {
    circle.style.stroke = '#f59e0b';
  } else {
    circle.style.stroke = '#38bdf8';
  }
}

function showView(viewName) {
  elements.setupView.style.display = viewName === 'setup' ? 'flex' : 'none';
  elements.testView.classList.toggle('active', viewName === 'test');
  elements.testView.style.display = viewName === 'test' ? 'flex' : 'none';
  elements.reviewView.classList.toggle('active', viewName === 'review');
  elements.reviewView.style.display = viewName === 'review' ? 'flex' : 'none';

  if (viewName !== 'test') {
    document.body.classList.remove('story-writing-active');
    document.documentElement.classList.remove('story-writing-active');
    if (elements.writingTimeContainer) elements.writingTimeContainer.style.display = 'none';
    if (elements.wordCard) {
      elements.wordCard.classList.remove('story-card-transparent');
    }
  }

  if (elements.aboutView) elements.aboutView.style.display = viewName === 'about' ? 'block' : 'none';
  if (elements.contactView) elements.contactView.style.display = viewName === 'contact' ? 'block' : 'none';
  if (elements.termsView) elements.termsView.style.display = viewName === 'terms' ? 'block' : 'none';

  // Toggle zero-scrollbar class on both html and body
  document.body.classList.toggle('in-test-mode', viewName === 'test');
  document.documentElement.classList.toggle('in-test-mode', viewName === 'test');

  // Update navigation tab highlights
  const activeNav = (viewName === 'setup' || viewName === 'test' || viewName === 'review') ? 'home' : viewName;
  document.querySelectorAll('.nav-tab-btn, .footer-link-btn[data-nav]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.nav === activeNav);
  });

  // Immediately scroll to the very top (never scroll down)
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

function updatePageMetadata(targetNav) {
  const metaConfig = {
    home: {
      title: "GJ Practice — ISSB Psychological Test Preparation (WAT & Stories)",
      description: "Prepare and qualify for Pakistan Armed Forces (Pakistan Army, PAF, Navy). Master ISSB psychological testing with GJ Practice: authentic Word Association Test (WAT), 48 Picture Stories (TAT/PPDT), and Pointer Stories with realistic 3m 30s timers, audio chimes, and instant review logs.",
      url: "https://gjpractice.com/",
      ogTitle: "GJ Practice — Pakistan Armed Forces Preparation & ISSB Psychological Test Simulator"
    },
    about: {
      title: "About GJ Practice — Pakistan Armed Forces & ISSB Preparation",
      description: "Learn about GJ Practice, the premier ISSB psychological preparation platform for Pakistan Army, PAF, and Navy candidates. Featuring authentic WAT, Picture Stories, and Pointer Stories.",
      url: "https://gjpractice.com/?page=about",
      ogTitle: "About GJ Practice — Pakistan Armed Forces & ISSB Preparation"
    },
    contact: {
      title: "Contact Support — GJ Practice ISSB Portal",
      description: "Get in touch with the GJ Practice team for candidate support, feedback, test suggestions, and technical inquiries regarding ISSB psychological test preparation.",
      url: "https://gjpractice.com/?page=contact",
      ogTitle: "Contact Support — GJ Practice ISSB Portal"
    },
    terms: {
      title: "Terms of Service — GJ Practice",
      description: "Read the Terms of Service and user guidelines for GJ Practice, the psychological test preparation simulator for Pakistan Armed Forces aspirants.",
      url: "https://gjpractice.com/?page=terms",
      ogTitle: "Terms of Service — GJ Practice"
    }
  };

  const current = metaConfig[targetNav] || metaConfig.home;

  // 1. Document Title
  document.title = current.title;

  // 2. Meta Description
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', current.description);

  // 3. Canonical Tag
  let canonicalTag = document.querySelector('link[rel="canonical"]');
  if (!canonicalTag) {
    canonicalTag = document.createElement('link');
    canonicalTag.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalTag);
  }
  canonicalTag.setAttribute('href', current.url);

  // 4. OpenGraph Tags
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', current.ogTitle);

  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', current.description);

  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.setAttribute('content', current.url);

  // 5. Twitter Tags
  const twTitle = document.querySelector('meta[name="twitter:title"]');
  if (twTitle) twTitle.setAttribute('content', current.ogTitle);

  const twDesc = document.querySelector('meta[name="twitter:description"]');
  if (twDesc) twDesc.setAttribute('content', current.description);
}

function initUrlNavigation() {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const pageParam = urlParams.get('page') || urlParams.get('tab');
    const hashParam = window.location.hash ? window.location.hash.replace('#', '') : null;
    const initialNav = pageParam || hashParam;

    if (['about', 'contact', 'terms'].includes(initialNav)) {
      switchNavTab(initialNav, false);
    }

    // Support browser Back and Forward navigation
    window.addEventListener('popstate', (e) => {
      const p = new URLSearchParams(window.location.search);
      const target = p.get('page') || p.get('tab') || 'home';
      if (['home', 'about', 'contact', 'terms'].includes(target)) {
        switchNavTab(target, false);
      }
    });
  } catch (err) {
    SecurityPrivacy.warn('URL navigation init fallback: [REDACTED]');
  }
}

function switchNavTab(targetNav, updateHistory = true) {
  closeMobileMenu();
  if (elements.testView && elements.testView.classList.contains('active')) {
    const confirmLeave = confirm('A test session is currently in progress. Leaving will cancel the active session. Do you want to continue?');
    if (!confirmLeave) return;
    clearInterval(state.timerInterval);
    document.body.classList.remove('in-test-mode', 'picture-active', 'sct-active');
    if (elements.navToggleBtn) { elements.navToggleBtn.disabled = false; elements.navToggleBtn.removeAttribute('aria-disabled'); }
    document.documentElement.classList.remove('in-test-mode');
  }

  // Update document title, canonical link, and meta tags dynamically
  updatePageMetadata(targetNav);

  // Update browser URL history if supported (without full page reload)
  if (updateHistory && typeof window !== 'undefined' && window.history && window.history.pushState) {
    try {
      const isFileProtocol = window.location.protocol === 'file:';
      if (!isFileProtocol) {
        const newUrl = targetNav === 'home'
          ? window.location.pathname
          : `${window.location.pathname}?page=${targetNav}`;
        window.history.pushState({ nav: targetNav }, '', newUrl);
      }
    } catch (e) {
      // Graceful fallback for restricted browser security contexts
    }
  }

  if (targetNav === 'home') {
    showView('setup');
  } else if (targetNav === 'about') {
    showView('about');
  } else if (targetNav === 'contact') {
    showView('contact');
  } else if (targetNav === 'terms') {
    showView('terms');
  }
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  // Initialize EmailJS with configured public key
  if (typeof emailjs !== 'undefined' && EMAILJS_CONFIG.publicKey) {
    try {
      emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
    } catch (e) {
      SecurityPrivacy.warn('EmailJS initialization: skipped/unconfigured [REDACTED]');
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('contactName');
    const emailInput = document.getElementById('contactEmail');
    const categoryInput = document.getElementById('contactCategory');
    const messageInput = document.getElementById('contactMessage');
    const submitBtn = document.getElementById('contactSubmitBtn');

    const nameErr = document.getElementById('contactNameError');
    const emailErr = document.getElementById('contactEmailError');
    const messageErr = document.getElementById('contactMessageError');
    const successBanner = document.getElementById('contactSuccessAlert');
    const successMsg = document.getElementById('contactSuccessMsg');
    const errorBanner = document.getElementById('contactErrorAlert');
    const errorMsg = document.getElementById('contactErrorMsg');

    if (errorBanner) errorBanner.style.display = 'none';
    if (successBanner) successBanner.style.display = 'none';

    let valid = true;
    if (!nameInput || !nameInput.value.trim()) {
      if (nameErr) nameErr.style.display = 'block';
      valid = false;
    } else if (nameErr) {
      nameErr.style.display = 'none';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailInput || !emailInput.value.trim() || !emailRegex.test(emailInput.value.trim())) {
      if (emailErr) emailErr.style.display = 'block';
      valid = false;
    } else if (emailErr) {
      emailErr.style.display = 'none';
    }

    if (!messageInput || !messageInput.value.trim() || messageInput.value.trim().length < 8) {
      if (messageErr) messageErr.style.display = 'block';
      valid = false;
    } else if (messageErr) {
      messageErr.style.display = 'none';
    }

    if (!valid) return;

    // 0. Anti-bot honeypot check (Traps automated scripts and spam bots without consuming EmailJS quota)
    const hpInput = document.getElementById('contactWebsiteHp');
    if (hpInput && hpInput.value.trim().length > 0) {
      SecurityPrivacy.warn('Automated bot submission trapped by honeypot.');
      form.reset();
      if (successBanner && successMsg) {
        successMsg.textContent = 'Thank you! Your message has been sent successfully. We will respond promptly.';
        successBanner.style.display = 'flex';
        requestAnimationFrame(() => {
          successBanner.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        setTimeout(() => {
          successBanner.style.display = 'none';
        }, 9000);
      }
      return;
    }

    // 1. Anti-abuse client rate-limit enforcement
    const rateCheck = SubmissionRateLimiter.check();
    if (!rateCheck.allowed) {
      if (errorBanner && errorMsg) {
        const correlationId = 'RATE-' + Date.now().toString(36).toUpperCase();
        errorMsg.innerHTML = `<strong>Submission Throttled:</strong> ${rateCheck.error} (Reference: <code>${correlationId}</code>). For immediate assistance, email us at <a href="mailto:contact.gjpractice@gmail.com" style="color: #38bdf8; text-decoration: underline;">contact.gjpractice@gmail.com</a>.`;
        errorBanner.style.display = 'flex';
        requestAnimationFrame(() => {
          errorBanner.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      return;
    }

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const categoryVal = categoryInput ? categoryInput.value : 'General';
    const messageVal = messageInput.value.trim();

    // Check if EmailJS configuration is provided
    if (!EMAILJS_CONFIG.serviceId || !EMAILJS_CONFIG.publicKey || !EMAILJS_CONFIG.templateId) {
      if (errorBanner && errorMsg) {
        errorMsg.innerHTML = '<strong>Contact Service Notice:</strong> The contact messaging service is not configured. Please configure <code>EMAILJS_SERVICE_ID</code>, <code>EMAILJS_TEMPLATE_ID</code>, and <code>EMAILJS_PUBLIC_KEY</code> via environment variables. In the meantime, you can reach us directly at <a href="mailto:contact.gjpractice@gmail.com" style="color: #38bdf8; text-decoration: underline;">contact.gjpractice@gmail.com</a>.';
        errorBanner.style.display = 'flex';
        requestAnimationFrame(() => {
          errorBanner.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      return;
    }

    // Button loading state
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '<span>📨 Submit Message</span>';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>⏳ Sending Message...</span>';
    }

    const recipientEmail = getEnvironmentVariable('CONTACT_EMAIL', 'contact.gjpractice@gmail.com');

    // Minimized parameters: strip redundant/unneeded fields (no duplicate name, email, reply_to, subject, to_email)
    const templateParams = {
      from_name: nameVal.slice(0, 100),
      from_email: emailVal.slice(0, 100),
      category: categoryVal,
      message: messageVal.slice(0, 5000)
    };

    emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, templateParams, EMAILJS_CONFIG.publicKey)
      .then((response) => {
        // Record timestamp for rate limit enforcement
        SubmissionRateLimiter.record();

        // Enforce field-level response filtering
        SecurityPrivacy.filterApiResponse({
          status: response?.status,
          text: response?.text
        }, ['status', 'text']);

        form.reset();
        if (successBanner && successMsg) {
          successMsg.textContent = `Thank you! Your message has been sent successfully. We will respond promptly.`;
          successBanner.style.display = 'flex';
          requestAnimationFrame(() => {
            successBanner.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
          setTimeout(() => {
            successBanner.style.display = 'none';
          }, 9000);
        }
      })
      .catch(() => {
        // Redact any user email or server connection tokens from error logging and provide correlation ID
        const correlationId = 'ERR-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
        SecurityPrivacy.error(`EmailJS transmission error [${correlationId}]: [REDACTED]`);
        if (errorBanner && errorMsg) {
          errorMsg.innerHTML = `Unable to send message at this time (Incident ID: <code>${correlationId}</code>). Please try again later or reach us directly at <a href="mailto:${recipientEmail}" style="color: #38bdf8; text-decoration: underline;">${recipientEmail}</a>.`;
          errorBanner.style.display = 'flex';
          requestAnimationFrame(() => {
            errorBanner.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
      })
      .finally(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      });
  });
}

// Helper for word dictionary lookup
function getWordDict(w) {
  if (typeof WAT_DICTIONARY === 'undefined' || !WAT_DICTIONARY) {
    return { en: 'Key quality', ur: 'اہم صفت', olq: 'Shows discipline' };
  }
  const cap = w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  return WAT_DICTIONARY[w] || WAT_DICTIONARY[cap] || WAT_DICTIONARY[w.toLowerCase()] || WAT_DICTIONARY[w.toUpperCase()] || {
    en: 'Positive trait',
    ur: 'اہم صفت',
    olq: 'Always stays active'
  };
}

// Summary Review Screen
function endTest(wasEndedEarly = false) {
  clearInterval(state.timerInterval);
  if (state.sctSentenceTimer) {
    clearTimeout(state.sctSentenceTimer);
    state.sctSentenceTimer = null;
  }
  if (state.sctTransitionTimer) {
    clearInterval(state.sctTransitionTimer);
    state.sctTransitionTimer = null;
  }
  if (state.matTimer) {
    clearInterval(state.matTimer);
    state.matTimer = null;
  }
  if (wasEndedEarly && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  state.testEndTime = new Date();

  document.body.classList.remove('story-writing-active');
  document.body.classList.remove('sct-active');
  document.documentElement.classList.remove('story-writing-active');
  if (elements.writingTimeContainer) elements.writingTimeContainer.style.display = 'none';

  if (elements.wordCard) {
    elements.wordCard.classList.remove('story-card-transparent');
  }

  // Ensure End Test button is visible in test controls
  if (elements.testEndEarlyBtn) {
    elements.testEndEarlyBtn.style.display = 'inline-flex';
  }
  if (elements.testItemCountWrap) {
    elements.testItemCountWrap.style.display = 'inline';
  }

  if (state.activeTestType === 'wat') {
    saveWATSentence();
  } else if (state.activeTestType === 'sct') {
    saveSCTSentence();
  } else {
    saveStoryText();
  }

  const elapsedMs = (state.testEndTime - state.testStartTime) || 0;
  const totalSec = Math.round(elapsedMs / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

  // Calculate actual typed count
  let validTypedCount = 0;
  if (state.practiceMode === 'typing') {
    if (state.activeTestType === 'pointer') {
      state.activePointers.forEach((ptr, idx) => {
        const resp = state.userResponses[idx];
        if (resp && resp.replace(ptr.starter.trim(), '').trim().length > 0) {
          validTypedCount++;
        }
      });
    } else {
      validTypedCount = Object.values(state.userResponses).filter(v => v && v.trim().length > 0).length;
    }
  }

  if (elements.statTimeElapsed) elements.statTimeElapsed.textContent = timeStr;
  if (elements.statTypedCount) elements.statTypedCount.textContent = String(validTypedCount);
  if (elements.statTypedTitle) {
    elements.statTypedTitle.textContent = (state.activeTestType === 'sct') ? 'Completed Sentences' : 'Typed Responses';
  }
  
  // In handwriting mode, hide the entire summary card (no summary showing time or how many were written)
  if (elements.testSessionSummaryCard) {
    elements.testSessionSummaryCard.style.display = (state.practiceMode === 'typing') ? 'block' : 'none';
  }

  // There should be no option of clear data when in the paper mode
  if (elements.clearDataReviewBtn) {
    elements.clearDataReviewBtn.style.display = (state.practiceMode === 'typing') ? 'inline-flex' : 'none';
  }

  // Conditionally hide Typed Responses card in Pen & Paper (Writing) mode
  if (elements.statTypedCardContainer) {
    elements.statTypedCardContainer.style.display = (state.practiceMode === 'typing') ? 'block' : 'none';
  }

  // Control Copy & Download PDF buttons
  // Copy Words button is only relevant for WAT (hidden in Picture Story and Pointer Story)
  // Download PDF button is shown for WAT and Picture Story, but removed for Pointer Story
  if (state.activeTestType === 'wat') {
    if (elements.copyWordListBtn) elements.copyWordListBtn.style.display = 'inline-flex';
    if (elements.downloadPdfBtn) elements.downloadPdfBtn.style.display = 'inline-flex';
  } else if (state.activeTestType === 'picture') {
    if (elements.copyWordListBtn) elements.copyWordListBtn.style.display = 'none';
    if (elements.downloadPdfBtn) {
      elements.downloadPdfBtn.style.display = 'inline-flex';
      elements.downloadPdfBtn.textContent = '📥 Download Completed Pictures';
    }
  } else if (state.activeTestType === 'pointer') {
    if (elements.copyWordListBtn) elements.copyWordListBtn.style.display = 'none';
    if (elements.downloadPdfBtn) elements.downloadPdfBtn.style.display = (state.practiceMode === 'typing') ? 'inline-flex' : 'none';
  } else if (state.activeTestType === 'sct') {
    if (elements.copyWordListBtn) elements.copyWordListBtn.style.display = 'none';
    if (elements.downloadPdfBtn) elements.downloadPdfBtn.style.display = 'inline-flex';
  }

  elements.reviewTableBody.innerHTML = '';

  if (state.activeTestType === 'wat') {
    const rawList = state.activeWords && state.activeWords.length > 0 ? state.activeWords : [];
    const completedCount = wasEndedEarly ? Math.min(state.currentIndex, rawList.length) : rawList.length;
    const list = rawList.slice(0, completedCount);
    state.lastCompletedList = list;

    if (elements.statTotalWords) elements.statTotalWords.textContent = String(list.length);
    if (elements.statTotalTitle) elements.statTotalTitle.textContent = wasEndedEarly ? 'Completed Words (Ended Early)' : 'Words in Completed Set';
    elements.reviewTableHeading.textContent = wasEndedEarly ? `WAT Completed Words (${list.length} Attempted)` : 'WAT Complete Word Set & Review';

    if (elements.reviewTableHead) {
      elements.reviewTableHead.innerHTML = `
        <tr>
          <th style="width: 50px">#</th>
          <th style="width: 220px">Word</th>
          <th>${state.practiceMode === 'typing' ? 'Candidate Typed Sentence' : 'Writing Mode'}</th>
        </tr>
      `;
    }

    list.forEach((word, idx) => {
      const userTyped = state.userResponses[idx];
      const resp = state.practiceMode === 'typing' 
        ? (userTyped || '—')
        : '📝 Pen & Paper Notebook';
      const safeWord = SecurityPrivacy.escapeHtml(word);
      const safeResp = SecurityPrivacy.escapeHtml(resp);
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight: 700; color: var(--text-muted); width: 50px;">${idx + 1}</td>
        <td><strong class="review-highlight-text" style="font-size: 1.05rem;">${safeWord}</strong></td>
        <td style="color: ${resp.startsWith('📝') ? 'var(--text-secondary)' : (resp !== '—' ? 'var(--text-primary)' : 'var(--text-muted)')};">${safeResp}</td>
      `;
      elements.reviewTableBody.appendChild(tr);
    });

  } else if (state.activeTestType === 'picture') {
    const rawList = state.activePictures || [];
    const completedCount = wasEndedEarly ? Math.min(state.currentIndex, rawList.length) : rawList.length;
    const list = rawList.slice(0, completedCount);
    state.lastCompletedList = list;

    if (elements.statTotalWords) elements.statTotalWords.textContent = `${list.length} of ${rawList.length}`;
    if (elements.statTotalTitle) elements.statTotalTitle.textContent = wasEndedEarly ? 'Completed Stories (Ended Early)' : 'Completed Stories';
    elements.reviewTableHeading.textContent = wasEndedEarly ? `Picture Stories Completed (${list.length} of ${rawList.length})` : 'Picture Stories & Written Narratives';

    if (elements.reviewTableHead) {
      elements.reviewTableHead.innerHTML = `
        <tr>
          <th style="width: 45px">#</th>
          <th style="width: 220px">Picture / Scene</th>
          <th>${state.practiceMode === 'typing' ? 'Candidate Story (Background, Action, Outcome)' : 'Writing Mode'}</th>
        </tr>
      `;
    }

    list.forEach((pic, idx) => {
      const resp = state.practiceMode === 'typing' 
        ? (state.userResponses[idx] || '—')
        : '📝 Pen & Paper Notebook';
      const safeCategory = SecurityPrivacy.escapeHtml(pic.category || 'Picture Story');
      const safeResp = SecurityPrivacy.escapeHtml(resp);
      const tr = document.createElement('tr');
      const rawThumb = (typeof PICTURE_STORY_BASE64 !== 'undefined' && pic.num && PICTURE_STORY_BASE64[pic.num])
        ? (PICTURE_STORY_BASE64[pic.num].data || PICTURE_STORY_BASE64[pic.num])
        : (pic.image || '');
      const isSafeThumb = rawThumb && SecurityPrivacy.isSafeUrl(rawThumb);
      const safeThumbAttr = isSafeThumb ? SecurityPrivacy.escapeAttr(rawThumb) : '';
      tr.innerHTML = `
        <td style="font-weight: 700; color: var(--text-muted); width: 45px;">${idx + 1}</td>
        <td>
          <div style="display: flex; align-items: center; gap: 12px;">
            ${isSafeThumb ? `<img src="${safeThumbAttr}" alt="Picture Story Thumbnail" style="width: 72px; height: 48px; object-fit: cover; border-radius: 6px; border: 1px solid var(--border-color); flex-shrink: 0;" />` : ''}
            <div>
              <strong class="review-highlight-text" style="display: block; margin-bottom: 2px;">Story ${idx + 1}</strong>
              <small style="color: var(--text-secondary);">${safeCategory}</small>
            </div>
          </div>
        </td>
        <td style="white-space: pre-wrap; line-height: 1.5; color: ${resp.startsWith('📝') ? 'var(--text-secondary)' : (resp !== '—' ? 'var(--text-primary)' : 'var(--text-muted)')};">${safeResp}</td>
      `;
      elements.reviewTableBody.appendChild(tr);
    });

  } else if (state.activeTestType === 'pointer') {
    const rawList = state.activePointers || [];
    const completedCount = wasEndedEarly ? Math.min(state.currentIndex, rawList.length) : rawList.length;
    const list = rawList.slice(0, completedCount);
    state.lastCompletedList = list;

    if (elements.statTotalWords) elements.statTotalWords.textContent = `${list.length} of ${rawList.length}`;
    if (elements.statTotalTitle) elements.statTotalTitle.textContent = wasEndedEarly ? 'Completed Stories (Ended Early)' : 'Completed Stories';
    elements.reviewTableHeading.textContent = wasEndedEarly ? `Situation Starters Completed (${list.length} of ${rawList.length})` : 'Situation Starters & Completed Stories';

    if (elements.reviewTableHead) {
      elements.reviewTableHead.innerHTML = `
        <tr>
          <th style="width: 45px">#</th>
          <th style="width: 240px">Starter Situation</th>
          <th>${state.practiceMode === 'typing' ? 'Completed Story & Resolution' : 'Writing Mode'}</th>
        </tr>
      `;
    }

    list.forEach((ptr, idx) => {
      const userResp = state.userResponses[idx];
      const hasAddedStory = userResp && userResp.replace(ptr.starter.trim(), '').trim().length > 0;
      const resp = state.practiceMode === 'typing' 
        ? (hasAddedStory ? userResp : '— (No story written)')
        : '📝 Pen & Paper Notebook';
      const safeStarter = SecurityPrivacy.escapeHtml(ptr.starter);
      const safeCategory = SecurityPrivacy.escapeHtml(ptr.category);
      const safeResp = SecurityPrivacy.escapeHtml(resp);
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight: 700; color: var(--text-muted); width: 45px;">${idx + 1}</td>
        <td>
          <em class="review-highlight-text" style="display: block; margin-bottom: 2px;">"${safeStarter}"</em>
          <small style="color: var(--text-secondary);">${safeCategory}</small>
        </td>
        <td style="white-space: pre-wrap; line-height: 1.5; color: ${resp.startsWith('📝') ? 'var(--text-secondary)' : (resp.startsWith('—') ? 'var(--text-muted)' : 'var(--text-primary)')};">${safeResp}</td>
      `;
      elements.reviewTableBody.appendChild(tr);
    });

  } else if (state.activeTestType === 'sct') {
    // Build combined list of all completed SCT pairs (English & Urdu)
    let sctCompletedList = [];
    (state.sctCompletedPairs || []).forEach(pairItem => {
      const isUrdu = (pairItem.step && pairItem.step.lang === 'urdu');
      (pairItem.sentences || []).forEach((s, idx) => {
        sctCompletedList.push({
          num: idx + 1, // ALWAYS starts from 1 for Pair 1, Pair 2, Pair 3, Pair 4! (Never 27)
          pairLabel: pairItem.step ? pairItem.step.label : 'Pair',
          starter: s,
          response: (pairItem.responses && pairItem.responses[idx]) ? pairItem.responses[idx] : '',
          isUrdu: isUrdu
        });
      });
    });

    state.lastCompletedList = sctCompletedList;
    if (elements.statTotalWords) elements.statTotalWords.textContent = String(sctCompletedList.length);
    if (elements.statTotalTitle) elements.statTotalTitle.textContent = 'Completed Sentences';
    elements.reviewTableHeading.textContent = `Sentence Completion Test Review — ${state.selectedSctSet.toUpperCase()} (${sctCompletedList.length} Sentences)`;

    if (elements.reviewTableHead) {
      elements.reviewTableHead.innerHTML = `
        <tr>
          <th style="width: 45px; text-align: center; white-space: nowrap;">#</th>
          <th style="min-width: 140px; white-space: nowrap;">Pair</th>
          <th style="min-width: 280px; white-space: nowrap;">Sentence Prompt</th>
          <th style="min-width: 220px; white-space: nowrap;">${state.practiceMode === 'typing' ? 'Candidate Completion' : 'Writing Mode'}</th>
        </tr>
      `;
    }

    sctCompletedList.forEach(item => {
      const resp = state.practiceMode === 'typing'
        ? (item.response ? item.response : '—')
        : (item.isUrdu ? '✍️ کاپی اور پین (Notebook)' : '✍️ Pen & Paper (Notebook)');
      const safeStem = SecurityPrivacy.escapeHtml(item.starter);
      const safeResp = SecurityPrivacy.escapeHtml(resp);
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight: 700; color: var(--text-muted); text-align: center; width: 45px;">${item.num}</td>
        <td style="color: var(--accent-emerald); font-weight: 700; min-width: 140px; white-space: nowrap;">${item.pairLabel}</td>
        <td style="min-width: 280px;"><strong class="review-highlight-text ${item.isUrdu ? 'urdu-stem-text' : ''}" style="${item.isUrdu ? 'font-size: 1.15rem; line-height: 1.7;' : 'font-size: 1.02rem;'}">${safeStem}${item.isUrdu ? '  _________۔' : '  _________.'}</strong></td>
        <td style="min-width: 220px;"><span class="${item.isUrdu ? 'urdu-response-text' : ''}" style="color: ${resp.startsWith('✍️') ? 'var(--text-secondary)' : (resp !== '—' ? 'var(--text-primary)' : 'var(--text-muted)')}; font-weight: 500;">${safeResp}</span></td>
      `;
      elements.reviewTableBody.appendChild(tr);
    });
  } else if (state.activeTestType === 'mat') {
    const rawList = state.activeMatQuestions || [];
    const completedCount = wasEndedEarly ? Math.min(state.currentIndex + 1, rawList.length) : rawList.length;
    const list = rawList.slice(0, completedCount);
    state.lastCompletedList = list;

    if (elements.statTotalWords) elements.statTotalWords.textContent = String(list.length);
    if (elements.statTotalTitle) elements.statTotalTitle.textContent = 'Completed Questions';

    let correctCount = 0;
    list.forEach((q, idx) => {
      const userAns = state.matUserAnswers[idx];
      if (userAns && userAns.trim().toUpperCase() === q.correctAnswer.trim().toUpperCase()) {
        correctCount++;
      }
    });

    if (elements.statTypedCount) {
      elements.statTypedCount.textContent = state.practiceMode === 'typing'
        ? `${correctCount} / ${list.length} Correct`
        : `${list.length} Attempted`;
    }
    if (elements.statTypedTitle) {
      elements.statTypedTitle.textContent = state.practiceMode === 'typing' ? 'Candidate Score' : 'Completed Questions';
    }

    elements.reviewTableHeading.textContent = wasEndedEarly
      ? `Mechanical Aptitude Test Review (${list.length} of ${rawList.length} Completed)`
      : `Mechanical Aptitude Test Review (${list.length} Questions)`;

    if (elements.reviewTableHead) {
      if (state.practiceMode === 'paper') {
        elements.reviewTableHead.innerHTML = `
          <tr>
            <th style="width: 50px; text-align: center;">#</th>
            <th style="width: 280px;">Question Title</th>
            <th>Question Prompt &amp; Scientific Principle</th>
          </tr>
        `;
      } else {
        elements.reviewTableHead.innerHTML = `
          <tr>
            <th style="width: 50px; text-align: center;">#</th>
            <th style="width: 220px;">Question Title</th>
            <th style="width: 140px; text-align: center;">Your Choice</th>
            <th style="width: 140px; text-align: center;">Correct Answer</th>
            <th>Scientific Explanation</th>
          </tr>
        `;
      }
    }

    list.forEach((q, idx) => {
      const userAns = state.matUserAnswers[idx] || '—';
      const isCorrect = userAns.trim().toUpperCase() === q.correctAnswer.trim().toUpperCase();
      const tr = document.createElement('tr');
      const safeTitle = SecurityPrivacy.escapeHtml(q.title);
      const safePrompt = SecurityPrivacy.escapeHtml(q.prompt);
      const safeExp = SecurityPrivacy.escapeHtml(q.explanation);

      if (state.practiceMode === 'paper') {
        tr.innerHTML = `
          <td style="font-weight: 700; color: var(--text-muted); text-align: center;">${idx + 1}</td>
          <td><strong class="review-highlight-text">${safeTitle}</strong></td>
          <td>${safePrompt}</td>
        `;
      } else {
        tr.innerHTML = `
          <td style="font-weight: 700; color: var(--text-muted); text-align: center;">${idx + 1}</td>
          <td><strong class="review-highlight-text">${safeTitle}</strong></td>
          <td style="text-align: center; font-weight: 700; color: ${isCorrect ? '#22c55e' : (userAns !== '—' ? '#ef4444' : 'var(--text-muted)')};">${userAns}</td>
          <td style="text-align: center; font-weight: 700; color: #22c55e;">${q.correctAnswer}</td>
          <td style="font-size: 0.95rem; color: var(--text-secondary); line-height: 1.5;">${safeExp}</td>
        `;
      }
      elements.reviewTableBody.appendChild(tr);
    });
  }

  showView('review');
}

function copyPracticeLog() {
  let text = '';
  const list = state.lastCompletedList || [];
  if (state.activeTestType === 'wat') {
    // User Requirement: Copying words in WAT should ONLY copy the words without "GJ PRACTICE (WAT)" header
    text = list.map((w, i) => `${i + 1}. ${w}`).join('\n');
  } else if (state.activeTestType === 'picture') {
    text = list.map((p, i) => `${i + 1}. Story ${i + 1} (${p.category || 'Picture Story'})`).join('\n');
  } else if (state.activeTestType === 'pointer') {
    text = list.map((p, i) => `${i + 1}. "${p.starter}"`).join('\n');
  } else if (state.activeTestType === 'sct') {
    const sctList = state.sctCompletedPairs || [];
    text = sctList.map(pair => {
      return (pair.responses || []).map((r, i) => `${i + 1}. ${r.stem}${r.completion ? ` — ${r.completion}` : ''}`).join('\n');
    }).join('\n\n');
  }

  navigator.clipboard.writeText(text).then(() => {
    const orig = elements.copyWordListBtn.textContent;
    elements.copyWordListBtn.textContent = '✓ Copied!';
    setTimeout(() => { elements.copyWordListBtn.textContent = orig; }, 2000);
  }).catch(() => alert('Unable to copy to clipboard in this browser context.'));
}

function loadImageAsDataUrl(url) {
  return new Promise((resolve) => {
    if (!url) {
      resolve(null);
      return;
    }
    const img = new Image();
    if (/^https?:\/\//i.test(url)) {
      img.crossOrigin = 'Anonymous';
    }
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width || 800;
        canvas.height = img.naturalHeight || img.height || 512;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        let dataUrl = null;
        try {
          dataUrl = canvas.toDataURL('image/jpeg', 0.90);
        } catch (taintErr) {
          SecurityPrivacy.warn('Canvas conversion notice: [REDACTED]');
        }
        resolve({
          dataUrl: dataUrl,
          imgElement: img,
          width: canvas.width,
          height: canvas.height
        });
      } catch (e) {
        SecurityPrivacy.warn('Canvas conversion error: [REDACTED]');
        resolve({
          dataUrl: null,
          imgElement: img,
          width: img.naturalWidth || 800,
          height: img.naturalHeight || 512
        });
      }
    };
    img.onerror = () => {
      SecurityPrivacy.warn('Failed to load image for PDF: [REDACTED]');
      resolve(null);
    };
    img.src = url;
  });
}


function downloadCompletedPictures() {
  const list = state.lastCompletedList || [];
  if (!list || list.length === 0) return;

  list.forEach((p, idx) => {
    const num = p.num || (idx + 1);
    const url = p.image || p.imagePath || `picture_stories/PS-${num}.webp`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `Picture_Story_${idx + 1}_(PS-${num}).webp`;
    document.body.appendChild(a);
    setTimeout(() => {
      a.click();
      document.body.removeChild(a);
    }, idx * 250);
  });
}

async function downloadWordsPDF() {
  const origBtnText = elements.downloadPdfBtn ? elements.downloadPdfBtn.textContent : '📥 Download PDF';
  try {
    const { jsPDF } = window.jspdf || {};
    if (!jsPDF) {
      downloadTextFallback();
      return;
    }

    if (elements.downloadPdfBtn) {
      elements.downloadPdfBtn.textContent = '⏳ Preparing PDF...';
      elements.downloadPdfBtn.disabled = true;
    }

    const doc = new jsPDF();
    const list = state.lastCompletedList || [];
    const pageHeight = doc.internal.pageSize.height;

    if (state.activeTestType === 'sct') {
      downloadSctReviewPdf();
      return;
    } else if (state.activeTestType === 'mat') {
      downloadMatReviewPdf();
      return;
    } else if (state.activeTestType === 'wat') {
      if (state.practiceMode === 'typing') {
        const title = `GJ PRACTICE LOG — WAT CANDIDATE RESPONSES (${list.length} WORDS)`;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.setTextColor(15, 23, 42);
        doc.text(title, 14, 15);
        
        doc.setLineWidth(0.5);
        doc.setDrawColor(16, 185, 129);
        doc.line(14, 19, 196, 19);

        let rowY = 27;
        for (let i = 0; i < list.length; i++) {
          if (rowY > pageHeight - 16) {
            doc.addPage();
            rowY = 20;
          }
          const word = list[i];
          const resp = (state.userResponses && state.userResponses[i]) ? state.userResponses[i] : '—';

          doc.setFont("helvetica", "bold");
          doc.setFontSize(9.5);
          doc.setTextColor(15, 23, 42);
          const prefix = `${i + 1}. ${word}: `;
          doc.text(prefix, 14, rowY);

          const prefixWidth = doc.getTextWidth(prefix);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(9);
          doc.setTextColor(16, 185, 129);
          const splitResp = doc.splitTextToSize(resp, 196 - (14 + prefixWidth));
          doc.text(splitResp, 14 + prefixWidth, rowY);

          rowY += Math.max(5.5, (splitResp.length * 4.6) + 1.5);
        }
      } else {
        const title = `GJ PRACTICE LOG — WAT WORD SET (${list.length} WORDS)`;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(15, 23, 42);
        doc.text(title, 14, 16);
        
        doc.setLineWidth(0.5);
        doc.setDrawColor(16, 185, 129);
        doc.line(14, 20, 196, 20);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85);

        const mid = Math.ceil(list.length / 2);
        const col1 = list.slice(0, mid);
        const col2 = list.slice(mid);

        let colY = 30;
        for (let i = 0; i < mid; i++) {
          if (colY > pageHeight - 18) {
            doc.addPage();
            colY = 20;
          }
          const w1 = col1[i] ? `${i + 1}. ${col1[i]}` : '';
          const w2 = col2[i] ? `${i + mid + 1}. ${col2[i]}` : '';
          doc.text(w1, 14, colY);
          if (w2) doc.text(w2, 110, colY);
          colY += 5.5;
        }
      }

    } else if (state.activeTestType === 'picture') {
      // User Requirement: Download option for Picture Story summary must give the completed picture images
      downloadCompletedPictures();
      // 1. Gather all original picture data (direct from PICTURE_STORY_BASE64, with fallback)
      const resolvedPictures = await Promise.all(
        list.map(async (p) => {
          let imgUrl = p.image || p.imagePath || (p.num ? `picture_stories/PS-${p.num}.webp` : null);
          if (typeof PICTURE_STORY_BASE64 !== 'undefined' && p && p.num && PICTURE_STORY_BASE64[p.num]) {
            const entry = PICTURE_STORY_BASE64[p.num];
            const dataVal = entry.data || entry;
            if (typeof dataVal === 'string' && dataVal.startsWith('data:')) {
              return {
                data: dataVal,
                width: entry.width || 800,
                height: entry.height || 512
              };
            }
            imgUrl = dataVal || imgUrl;
          }
          if (imgUrl) {
            const loaded = await loadImageAsDataUrl(imgUrl);
            if (loaded && (loaded.dataUrl || loaded.imgElement)) {
              return {
                data: loaded.dataUrl || loaded.imgElement,
                width: loaded.width,
                height: loaded.height
              };
            }
          }
          return null;
        })
      );

      // 2. Render each original picture on its dedicated page
      list.forEach((p, i) => {
        if (i > 0) {
          doc.addPage();
        }

        // Clean document header
        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.setTextColor(15, 23, 42);
        doc.text(`GJ PRACTICE — PICTURE STORY ${i + 1} OF ${list.length}`, 14, 16);

        // Green decorative rule
        doc.setLineWidth(0.6);
        doc.setDrawColor(16, 185, 129);
        doc.line(14, 20, 196, 20);

        const pic = resolvedPictures[i];
        if (pic && pic.data) {
          const isTyping = (state.practiceMode === 'typing');
          const maxW = 182;
          const maxH = isTyping ? 135 : 245;
          const origW = pic.width || 800;
          const origH = pic.height || 512;
          let imgWidth = maxW;
          let imgHeight = Math.round(imgWidth * (origH / origW));

          if (imgHeight > maxH) {
            imgHeight = maxH;
            imgWidth = Math.round(imgHeight * (origW / origH));
          }

          const imgX = Math.round((210 - imgWidth) / 2);
          const imgY = Math.round(26 + (maxH - imgHeight) / 2);

          // Embed the original picture directly into the PDF
          doc.addImage(pic.data, 'JPEG', imgX, imgY, imgWidth, imgHeight);

          // Clean subtle frame around original picture
          doc.setDrawColor(203, 213, 225);
          doc.setLineWidth(0.3);
          doc.rect(imgX, imgY, imgWidth, imgHeight);

          if (isTyping) {
            const userStory = (state.userResponses && state.userResponses[i]) ? state.userResponses[i] : '';
            const storyY = imgY + imgHeight + 8;
            if (storyY < pageHeight - 20) {
              doc.setFont("helvetica", "bold");
              doc.setFontSize(10);
              doc.setTextColor(15, 23, 42);
              doc.text("Candidate Story Narrative:", 14, storyY);

              doc.setFont("helvetica", "normal");
              doc.setFontSize(8.5);
              doc.setTextColor(30, 41, 59);
              const splitStory = doc.splitTextToSize(userStory.trim() ? userStory : '— (No story resolution written by candidate)', 182);
              doc.text(splitStory, 14, storyY + 5);
            }
          }
        }
      });

    } else if (state.activeTestType === 'pointer') {
      // Header Title
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(15, 23, 42);
      doc.text(`GJ PRACTICE — POINTER STORY TEST (${list.length} STORIES)`, 14, 16);

      // Green decorative rule
      doc.setLineWidth(0.6);
      doc.setDrawColor(16, 185, 129);
      doc.line(14, 20, 196, 20);

      let y = 28;

      list.forEach((p, i) => {
        if (y > pageHeight - 55) {
          doc.addPage();
          y = 22;
        }

        // Story Heading
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(16, 185, 129);
        doc.text(`Pointer Story ${i + 1}: Situation Starter`, 14, y);
        y += 5.5;

        // Starter Prompt in shaded callout box
        doc.setFont("helvetica", "bolditalic");
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        const starterLines = doc.splitTextToSize(`"${p.starter}"`, 174);
        const boxHeight = (starterLines.length * 5) + 6;

        doc.setFillColor(241, 245, 249);
        doc.roundedRect(14, y, 182, boxHeight, 2, 2, 'F');
        doc.text(starterLines, 18, y + 5.5);
        y += boxHeight + 4;

        // Category
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(`Testing Dimension: ${p.category || 'Courage & Crisis Reaction'}  |  Timing: 30s Read + 3m 30s Write`, 14, y);
        y += 7;

        // Candidate Response
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);

        if (state.practiceMode === 'typing') {
          doc.text("Candidate Story Resolution:", 14, y);
          y += 5.5;

          doc.setFont("helvetica", "normal");
          doc.setFontSize(9);
          doc.setTextColor(30, 41, 59);

          const userResp = state.userResponses[i];
          const hasStory = userResp && userResp.replace(p.starter.trim(), '').trim().length > 0;
          const respText = hasStory ? userResp : '— (No story resolution written by candidate)';
          const splitResp = doc.splitTextToSize(respText, 182);
          doc.text(splitResp, 14, y);
          y += (splitResp.length * 4.8) + 10;
        } else {
          doc.text("Writing Mode: Pen & Paper (Notebook)", 14, y);
          y += 5;

          doc.setFont("helvetica", "italic");
          doc.setFontSize(8.5);
          doc.setTextColor(100, 116, 139);
          doc.text("Completed on notebook under official 30s read + 3m 30s writing limit.", 14, y);
          y += 7;

          // Draw ruled lines for notes
          doc.setDrawColor(226, 232, 240);
          doc.setLineWidth(0.2);
          for (let l = 0; l < 6 && y < 282; l++) {
            doc.line(14, y, 196, y);
            y += 7;
          }
          y += 6;
        }

        // Horizontal divider between stories
        if (i < list.length - 1) {
          doc.setDrawColor(203, 213, 225);
          doc.setLineWidth(0.3);
          doc.line(14, y, 196, y);
          y += 8;
        }
      });
    }

    // Add subtle "GJ Practice" watermark across pages (only for text-based reports WAT & Pointer)
    if (state.activeTestType !== 'picture') {
      const totalPages = doc.internal.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(45);
        doc.setTextColor(238, 243, 240); // Subtle light watermark
        doc.text("GJ Practice", 105, 148, { align: "center", angle: 45 });
      }
    }

    doc.save(`GJ_Practice_${state.activeTestType.toUpperCase()}_Report.pdf`);

    if (elements.downloadPdfBtn) {
      elements.downloadPdfBtn.textContent = '✓ Downloaded!';
      setTimeout(() => {
        elements.downloadPdfBtn.textContent = origBtnText;
        elements.downloadPdfBtn.disabled = false;
      }, 2200);
    }

  } catch (err) {
    const correlationId = 'PDF-' + Date.now().toString(36).toUpperCase();
    SecurityPrivacy.error(`PDF generation error [${correlationId}]: [REDACTED]`);
    if (elements.downloadPdfBtn) {
      elements.downloadPdfBtn.textContent = origBtnText;
      elements.downloadPdfBtn.disabled = false;
    }
    downloadTextFallback();
  }
}

function downloadTextFallback() {
  let text = `GJ PRACTICE LOG (${state.activeTestType.toUpperCase()})\n\n`;
  const list = state.lastCompletedList || [];
  if (state.activeTestType === 'wat') {
    text += list.map((w, i) => `${i + 1}. ${w}`).join('\n');
  } else if (state.activeTestType === 'picture') {
    text += list.map((p, i) => `Story ${i + 1} Image: ${p.image || `picture_stories/PS-${p.num}.webp`}`).join('\n');
  } else if (state.activeTestType === 'pointer') {
    text += list.map((p, i) => {
      const resp = state.userResponses[i];
      return `Story ${i + 1}: "${p.starter}" (${p.category})\n${resp ? `Response: ${resp}\n` : ''}`;
    }).join('\n');
  }
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `GJ_Practice_${state.activeTestType.toUpperCase()}_Report.txt`;
  link.click();
}


// ==========================================
// UNIFIED SENTENCE COMPLETION TEST (SCT) ENGINE
// 1 Set = 2 English Pairs + 2 Urdu Pairs (26 Sentences each • 6 Mins each)
// ==========================================

function buildSctExecutionQueue(pairOption) {
  switch (pairOption) {
    case 'all':
    case 'both':
      return [
        { lang: 'english', pair: 1, label: 'English Pair 1' },
        { lang: 'english', pair: 2, label: 'English Pair 2' },
        { lang: 'urdu', pair: 1, label: 'Urdu Pair 1' },
        { lang: 'urdu', pair: 2, label: 'Urdu Pair 2' }
      ];
    case 'eng-both':
    case 'only-english':
      return [
        { lang: 'english', pair: 1, label: 'English Pair 1' },
        { lang: 'english', pair: 2, label: 'English Pair 2' }
      ];
    case 'urdu-both':
    case 'only-urdu':
      return [
        { lang: 'urdu', pair: 1, label: 'Urdu Pair 1' },
        { lang: 'urdu', pair: 2, label: 'Urdu Pair 2' }
      ];
    case 'eng-p1':
    case 'pair1':
      return [
        { lang: 'english', pair: 1, label: 'English Pair 1' }
      ];
    case 'eng-p2':
    case 'pair2':
      return [
        { lang: 'english', pair: 2, label: 'English Pair 2' }
      ];
    case 'urdu-p1':
      return [
        { lang: 'urdu', pair: 1, label: 'Urdu Pair 1' }
      ];
    case 'urdu-p2':
      return [
        { lang: 'urdu', pair: 2, label: 'Urdu Pair 2' }
      ];
    default:
      return [
        { lang: 'english', pair: 1, label: 'English Pair 1' },
        { lang: 'english', pair: 2, label: 'English Pair 2' },
        { lang: 'urdu', pair: 1, label: 'Urdu Pair 1' },
        { lang: 'urdu', pair: 2, label: 'Urdu Pair 2' }
      ];
  }
}

// Dynamic Random SCT Dataset Generator (draws fresh 26-sentence pairs using Math.random)
function generateRandomSctDataset() {
  const engPool = (typeof ALL_AUTHENTIC_ISSB_SCT !== 'undefined') ? [...ALL_AUTHENTIC_ISSB_SCT] : [];
  for (let i = engPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [engPool[i], engPool[j]] = [engPool[j], engPool[i]];
  }

  const urduPool = (typeof ALL_AUTHENTIC_URDU_SCT !== 'undefined') ? [...ALL_AUTHENTIC_URDU_SCT] : [];
  for (let i = urduPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [urduPool[i], urduPool[j]] = [urduPool[j], urduPool[i]];
  }

  state.sctRandomDataset = {
    name: "Random Set",
    english: {
      pair1: engPool.slice(0, 26),
      pair2: engPool.slice(26, 52)
    },
    urdu: {
      pair1: urduPool.slice(0, 26),
      pair2: urduPool.slice(26, 52)
    }
  };
  return state.sctRandomDataset;
}

function startSCTTest() {
  const setKey = state.selectedSctSet || 'sct-set-1';
  if (setKey === 'random') {
    generateRandomSctDataset();
  }

  const setData = (setKey === 'random' && state.sctRandomDataset)
    ? state.sctRandomDataset
    : ((typeof ISSB_SCT_SETS !== 'undefined' && ISSB_SCT_SETS[setKey])
      ? ISSB_SCT_SETS[setKey]
      : (typeof ISSB_SCT_SETS !== 'undefined' ? ISSB_SCT_SETS['sct-set-1'] : null));

  if (!setData) {
    showValidationAlert('Sentence Completion dataset not loaded. Please refresh the page.');
    return;
  }

  document.body.classList.add('sct-active');
  state.practiceMode = state.sctMode || 'paper';
  state.sctExecutionQueue = buildSctExecutionQueue(state.sctPairOption || 'all');
  state.sctQueueIndex = 0;
  state.sctCompletedPairs = [];

  startSctQueueStep(0);
}

function startSctQueueStep(stepIndex) {
  state.sctQueueIndex = stepIndex;
  const currentStep = state.sctExecutionQueue[stepIndex];
  if (!currentStep) {
    endTest(false);
    return;
  }

  const setKey = state.selectedSctSet || 'sct-set-1';
  const isUrdu = (currentStep.lang === 'urdu');
  const pairNum = currentStep.pair; // 1 or 2

  // Retrieve sentences for this pair
  let sentences = [];
  if (setKey === 'random') {
    if (!state.sctRandomDataset) generateRandomSctDataset();
    if (isUrdu) {
      sentences = [...state.sctRandomDataset.urdu['pair' + pairNum]];
    } else {
      sentences = [...state.sctRandomDataset.english['pair' + pairNum]];
    }
  } else {
    const setData = (typeof ISSB_SCT_SETS !== 'undefined' && ISSB_SCT_SETS[setKey])
      ? ISSB_SCT_SETS[setKey]
      : (typeof ISSB_SCT_SETS !== 'undefined' ? ISSB_SCT_SETS['sct-set-1'] : { pair1: [], pair2: [] });

    if (isUrdu) {
      if (setData.urdu && setData.urdu['pair' + pairNum]) {
        sentences = [...setData.urdu['pair' + pairNum]];
      } else {
        const urduKey = setKey.replace('sct-', 'sct-urdu-');
        sentences = (typeof ISSB_URDU_SCT_SETS !== 'undefined' && ISSB_URDU_SCT_SETS[urduKey])
          ? [...ISSB_URDU_SCT_SETS[urduKey]['pair' + pairNum]]
          : [];
      }
    } else {
      if (setData.english && setData.english['pair' + pairNum]) {
        sentences = [...setData.english['pair' + pairNum]];
      } else {
        sentences = [...setData['pair' + pairNum]];
      }
    }
  }

  state.sctActiveStep = currentStep;
  state.sctActiveSentences = sentences;
  state.sctCurrentResponses = {};
  state.currentIndex = 0; // Starts from 0 (displayed as 1)
  state.sctVisitedIndexes = new Set([0]);
  state.sctPairSecondsRemaining = 360; // 6 minutes per pair

  // Update Top Bar Badges - strictly in English
    // Update Top Bar Badges - strictly formatted as requested: "SCT English Pair 1" or "SCT Urdu Pair 1"
  // (pairNum already declared above)
  const pairTitle = isUrdu ? `Urdu Pair ${pairNum}` : `English Pair ${pairNum}`;
  elements.testTypeBadge.textContent = `SCT ${pairTitle}`;
  elements.itemLabelText.textContent = 'Sentence';
  elements.currentWordNum.textContent = '1';
  elements.totalWordsNum.textContent = String(sentences.length);
  if (elements.sctCurrentIndexNum) elements.sctCurrentIndexNum.textContent = '1';
  if (elements.sctTotalPairNum) elements.sctTotalPairNum.textContent = String(sentences.length);
  if (elements.sctPairBadge) elements.sctPairBadge.textContent = pairTitle;

  // Ensure End Test button and sound toggle are always visible
  if (elements.testEndEarlyBtn) elements.testEndEarlyBtn.style.display = 'inline-flex';
  if (elements.testAudioToggleBtn) elements.testAudioToggleBtn.style.display = 'inline-flex';

  // Show/Hide Elements
  elements.phaseIndicatorBadge.style.display = 'none';
  elements.currentWordDisplay.style.display = 'none';
  elements.pictureDisplayContainer.style.display = 'none';
  elements.pointerDisplayContainer.style.display = 'none';
  if (elements.writingTimeContainer) elements.writingTimeContainer.style.display = 'none';

  if (elements.sctDisplayContainer) {
    elements.sctDisplayContainer.style.display = 'flex';
    elements.sctDisplayContainer.classList.toggle('rtl-urdu', isUrdu);
  }
  if (elements.testItemCountWrap) elements.testItemCountWrap.style.display = 'none';
  renderSctIndexNavBar();
  if (elements.sctNavControls) elements.sctNavControls.style.display = 'flex';
  if (elements.sctPairModal) elements.sctPairModal.style.display = 'none';
  if (elements.timerCircleWrapper) elements.timerCircleWrapper.style.display = 'none';

  if (state.sctSentenceTimer) {
    clearTimeout(state.sctSentenceTimer);
    state.sctSentenceTimer = null;
  }

  // Mode UI
  if (state.practiceMode === 'typing') {
    elements.typingArea.style.display = 'block';
    elements.sentenceInput.style.display = 'block';
    elements.sentenceInput.classList.toggle('rtl-input', isUrdu);
    if (isUrdu) {
      elements.sentenceInput.setAttribute('dir', 'rtl');
      elements.sentenceInput.setAttribute('lang', 'ur');
      elements.sentenceInput.placeholder = "Type your Urdu sentence completion here (Enter or ➡ to advance)...";
    } else {
      elements.sentenceInput.removeAttribute('dir');
      elements.sentenceInput.removeAttribute('lang');
      elements.sentenceInput.placeholder = "Type your completion here (Enter or ➡ to advance)...";
    }
    elements.storyTextInput.style.display = 'none';
    elements.typingHintText.textContent = "Typing Mode: Complete sentence (6 mins total for all 26 sentences)";
  } else {
    elements.typingArea.style.display = 'none';
    if (elements.sentenceInput) {
      elements.sentenceInput.classList.remove('rtl-input');
      elements.sentenceInput.removeAttribute('dir');
      elements.sentenceInput.removeAttribute('lang');
    }
  }

  showView('test');
  showSctSentence(0);
  startSctTimer();
}

const SCT_SENTENCE_DURATION_MS = (360 * 1000) / 26; // 6 mins (360s) divided by 26 sentences ≈ 13.846s

function updateSctTypingStatus(idx) {
  if (state.activeTestType !== 'sct') return;
  if (state.practiceMode !== 'typing') {
    if (elements.sctSentenceCounterPill) {
      elements.sctSentenceCounterPill.classList.remove('sct-pill-typed', 'sct-pill-untyped');
    }
    if (elements.sentenceInput) {
      elements.sentenceInput.classList.remove('sct-input-typed', 'sct-input-untyped');
    }
    return;
  }
  const currentResp = (state.sctCurrentResponses && state.sctCurrentResponses[idx]) ? state.sctCurrentResponses[idx].trim() : '';
  const isTyped = currentResp.length > 0;
  if (elements.sctSentenceCounterPill) {
    elements.sctSentenceCounterPill.classList.toggle('sct-pill-typed', isTyped);
    elements.sctSentenceCounterPill.classList.toggle('sct-pill-untyped', !isTyped);
  }
  if (elements.sentenceInput) {
    elements.sentenceInput.classList.toggle('sct-input-typed', isTyped);
    elements.sentenceInput.classList.toggle('sct-input-untyped', !isTyped);
  }
}


function renderSctIndexNavBar() {
  if (!elements.sctIndexNavBar || !elements.sctIndexChips) return;
  elements.sctIndexNavBar.style.display = 'flex';

  const step = state.sctActiveStep;
  const isUrdu = step && step.lang === 'urdu';
  // (pairNum already declared above)
  const pairTitle = isUrdu ? `Urdu Pair ${pairNum}` : `English Pair ${pairNum}`;

  if (elements.sctPairBadge) {
    elements.sctPairBadge.textContent = pairTitle;
  }

  elements.sctIndexChips.innerHTML = '';
  const total = state.sctActiveSentences.length;

  for (let i = 0; i < total; i++) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'sct-chip' + (i === state.currentIndex ? ' active' : '');
    chip.textContent = String(i + 1);
    chip.title = `Jump to sentence ${i + 1}`;

    if (state.practiceMode === 'typing') {
      const resp = (state.sctCurrentResponses[i] || '').trim();
      if (resp) {
        chip.classList.add('sct-chip-typed');
      } else if (state.sctVisitedIndexes && state.sctVisitedIndexes.has(i) && i !== state.currentIndex) {
        chip.classList.add('sct-chip-untyped');
      }
    }

    chip.addEventListener('click', () => {
      goToSctSentence(i);
    });

    elements.sctIndexChips.appendChild(chip);
  }
}

function showSctSentence(idx) {
  if (state.sctSentenceTimer) {
    clearTimeout(state.sctSentenceTimer);
    state.sctSentenceTimer = null;
  }

  saveSCTSentence();

  state.currentIndex = idx;
  state.sctVisitedIndexes.add(idx);

  const currentStep = state.sctActiveStep;
  const isUrdu = currentStep && currentStep.lang === 'urdu';
  const stem = state.sctActiveSentences[idx] || (isUrdu ? 'نامکمل جملہ' : 'Sentence prompt');

  // Format sentence prompt with blank completion: "Please let me have  _________."
  const cleanStem = stem.replace(/[\.\s_…]+$/, '').replace(/[\u06D4\s]+$/, '').trim();
  const formattedPrompt = isUrdu ? `${cleanStem}  _________۔` : `${cleanStem}  _________.`;

  // Update Sentence Display - Only the prompt sentence itself is in Urdu
  if (elements.sctSentenceText) {
    elements.sctSentenceText.textContent = formattedPrompt;
    elements.sctSentenceText.classList.toggle('urdu-stem-text', isUrdu);
  }
  if (elements.sctGuidanceText) {
    elements.sctGuidanceText.textContent = '';
    elements.sctGuidanceText.style.display = 'none';
  }

  // Counter always starts from 1 for Pair 2 (1 to 26, NOT 27!)
  elements.currentWordNum.textContent = String(idx + 1);
  if (elements.sctCurrentIndexNum) {
    elements.sctCurrentIndexNum.textContent = String(idx + 1);
  }

  // Update SCT index chips active state - ensures chip 1 NEVER remains green when advancing!
  if (elements.sctIndexChips && elements.sctIndexChips.children) {
    const totalChips = elements.sctIndexChips.children.length;
    for (let c = 0; c < totalChips; c++) {
      const ch = elements.sctIndexChips.children[c];
      if (c === idx) {
        ch.classList.add('active');
      } else {
        ch.classList.remove('active');
      }

      if (state.practiceMode === 'typing') {
        const resp = (state.sctCurrentResponses[c] || '').trim();
        if (resp) {
          ch.classList.add('sct-chip-typed');
          ch.classList.remove('sct-chip-untyped');
        } else if (state.sctVisitedIndexes && state.sctVisitedIndexes.has(c) && c !== idx) {
          ch.classList.add('sct-chip-untyped');
          ch.classList.remove('sct-chip-typed');
        } else {
          ch.classList.remove('sct-chip-typed');
          ch.classList.remove('sct-chip-untyped');
        }
      } else {
        // In handwriting / paper mode, only current sentence is active
        ch.classList.remove('sct-chip-typed');
        ch.classList.remove('sct-chip-untyped');
      }
    }
  }

  // Prev / Next Navigation Buttons - ALWAYS in English
  if (elements.sctPrevBtn) {
    elements.sctPrevBtn.disabled = (idx === 0);
  }
  if (elements.sctHeaderPrevBtn) {
    elements.sctHeaderPrevBtn.disabled = (idx === 0);
  }

  const isLastSentence = (idx === state.sctActiveSentences.length - 1);
  const hasNextQueueStep = (state.sctQueueIndex + 1 < state.sctExecutionQueue.length);

  if (elements.sctNextBtn) {
    if (isLastSentence) {
      if (hasNextQueueStep) {
        elements.sctNextBtn.textContent = 'Next Pair ➡';
      } else {
        elements.sctNextBtn.textContent = 'Finish Test ✓';
      }
    } else {
      elements.sctNextBtn.textContent = 'Next ➡';
    }
  }

  // Typing Mode value restore & dynamic border styling
  if (state.practiceMode === 'typing' && elements.sentenceInput) {
    elements.sentenceInput.value = state.sctCurrentResponses[idx] || '';
    updateSctTypingStatus(idx);
    elements.sentenceInput.focus();
  } else {
    updateSctTypingStatus(idx);
  }

  // User Requirement:
  // "divide the 6 mins by 26 and the next sentence should show automatically (in typing mode if the user have not typed a sentence it should show red border otherwise green, no such things for hand writing mode"
  state.sctSentenceTimer = setTimeout(() => {
    saveSCTSentence();

    if (state.currentIndex < state.sctActiveSentences.length - 1) {
      showSctSentence(state.currentIndex + 1);
    } else {
      handleSctPairFinish();
    }
  }, SCT_SENTENCE_DURATION_MS);
}

function goToSctSentence(idx) {
  if (idx < 0 || idx >= state.sctActiveSentences.length) return;
  if (state.sctSentenceTimer) {
    clearTimeout(state.sctSentenceTimer);
    state.sctSentenceTimer = null;
  }
  saveSCTSentence();
  showSctSentence(idx);
}

function goToPreviousSctSentence() {
  if (state.sctSentenceTimer) {
    clearTimeout(state.sctSentenceTimer);
    state.sctSentenceTimer = null;
  }
  saveSCTSentence();
  if (state.currentIndex > 0) {
    showSctSentence(state.currentIndex - 1);
  }
}

function goToNextSctSentence() {
  if (state.sctSentenceTimer) {
    clearTimeout(state.sctSentenceTimer);
    state.sctSentenceTimer = null;
  }
  saveSCTSentence();
  const total = state.sctActiveSentences.length;
  if (state.currentIndex < total - 1) {
    showSctSentence(state.currentIndex + 1);
  } else {
    // Finished all 26 sentences of this pair
    handleSctPairFinish();
  }
}

function saveSCTSentence() {
  if (state.practiceMode === 'typing' && elements.sentenceInput) {
    const val = elements.sentenceInput.value.trim();
    state.sctCurrentResponses[state.currentIndex] = val;
    updateSctTypingStatus(state.currentIndex);
  }
}

function startSctTimer() {
  clearInterval(state.timerInterval);
  updateSctTimerDisplay();

  state.timerInterval = setInterval(() => {
    state.sctPairSecondsRemaining--;

    // Automatic test/pair end when time expires
    if (state.sctPairSecondsRemaining <= 0) {
      state.sctPairSecondsRemaining = 0;
      clearInterval(state.timerInterval);
      if (state.sctSentenceTimer) {
        clearTimeout(state.sctSentenceTimer);
        state.sctSentenceTimer = null;
      }
      updateSctTimerDisplay();
      sounds.playDing();
      saveSCTSentence();
      handleSctPairFinish();
      return;
    }

    updateSctTimerDisplay();

    // User Requirement:
    // "and there should be announcement (only) that the half time passed and when 5mins pass then announce that only one min left"
    if (state.sctPairSecondsRemaining === 180) { // 3 minutes passed out of 6 minutes (Half time)
      sounds.speakVoice("Half time passed");
    } else if (state.sctPairSecondsRemaining === 60) { // 5 minutes passed out of 6 minutes (1 min left)
      sounds.speakVoice("Only one minute left");
    }
  }, 1000);
}

function updateSctTimerDisplay() {
  const sec = Math.max(0, state.sctPairSecondsRemaining);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  const timeStr = `${m}:${s < 10 ? '0' : ''}${s}`;

  if (elements.timerSecondsText) {
    elements.timerSecondsText.textContent = timeStr;
  }

  if (elements.timerSvgCircle) {
    const totalSec = 360;
    const circumference = 2 * Math.PI * 42;
    const ratio = sec / totalSec;
    const offset = circumference * (1 - ratio);
    elements.timerSvgCircle.style.strokeDashoffset = String(offset);

    if (sec <= 60) {
      elements.timerSvgCircle.style.stroke = 'var(--accent-danger)';
    } else {
      elements.timerSvgCircle.style.stroke = 'var(--accent-emerald)';
    }
  }
}

function handleSctPairFinish() {
  if (state.sctSentenceTimer) {
    clearTimeout(state.sctSentenceTimer);
    state.sctSentenceTimer = null;
  }
  clearInterval(state.timerInterval);

  // Save completed pair results
  state.sctCompletedPairs.push({
    step: state.sctActiveStep,
    sentences: [...state.sctActiveSentences],
    responses: { ...state.sctCurrentResponses }
  });

  const nextIndex = state.sctQueueIndex + 1;
  const hasNext = (nextIndex < state.sctExecutionQueue.length);

  if (hasNext) {
    const currentStep = state.sctActiveStep;
    const nextStep = state.sctExecutionQueue[nextIndex];

    if (elements.sctPairModal) {
      if (elements.sctPairModalTitle) {
        elements.sctPairModalTitle.textContent = `${currentStep.label} Complete!`;
      }
      if (elements.sctPairModalDesc) {
        elements.sctPairModalDesc.textContent = `Next pair (${nextStep.label}) starts automatically in:`;
      }
      if (elements.sctTransitionCountdown) {
        elements.sctTransitionCountdown.textContent = '5';
      }
      if (elements.sctStartPair2Btn) {
        elements.sctStartPair2Btn.textContent = 'Start Now ➡';
        elements.sctStartPair2Btn.onclick = () => {
          if (state.sctTransitionTimer) clearInterval(state.sctTransitionTimer);
          if (elements.sctPairModal) elements.sctPairModal.style.display = 'none';
          startSctQueueStep(nextIndex);
        };
      }
      elements.sctPairModal.style.display = 'flex';

      let countdownSec = 5;
      clearInterval(state.sctTransitionTimer);
      state.sctTransitionTimer = setInterval(() => {
        countdownSec--;
        if (elements.sctTransitionCountdown) {
          elements.sctTransitionCountdown.textContent = String(countdownSec);
        }
        if (countdownSec <= 0) {
          clearInterval(state.sctTransitionTimer);
          if (elements.sctPairModal) elements.sctPairModal.style.display = 'none';
          startSctQueueStep(nextIndex);
        }
      }, 1000);
    } else {
      startSctQueueStep(nextIndex);
    }
  } else {
    // All queued pairs complete -> end test and show review table
    endTest(false);
  }
}

// Review Screen Smart PDF Download dispatcher
async function downloadSctReviewPdf() {
  const completed = state.sctCompletedPairs || [];
  const hasEnglish = completed.some(p => p.step && p.step.lang === 'english');
  const hasUrdu = completed.some(p => p.step && p.step.lang === 'urdu');

  if (hasEnglish && !hasUrdu) {
    downloadSctPdf(false);
  } else if (!hasEnglish && hasUrdu) {
    downloadUrduSctPdf(false);
  } else {
    // Both English and Urdu were completed in this session: download English report then Urdu report
    await downloadSctPdf(false);
    setTimeout(() => {
      downloadUrduSctPdf(false);
    }, 1200);
  }
}

// Download PDF for English SCT (Blank exam sheet or completed report)
// Sentences in Pair 2 start from indexing 1, NOT 27!
async function downloadSctPdf(isBlankSheet = false) {
  try {
    const { jsPDF } = window.jspdf || {};
    if (!jsPDF) {
      alert("PDF library is loading. Please try again in a moment.");
      return;
    }

    const doc = new jsPDF();
    const setKey = state.selectedSctSet || 'sct-set-1';
    let setData;
    if (setKey === 'random') {
      if (!state.sctRandomDataset) generateRandomSctDataset();
      setData = {
        name: 'Random Set',
        english: state.sctRandomDataset.english,
        urdu: state.sctRandomDataset.urdu,
        pair1: state.sctRandomDataset.english.pair1,
        pair2: state.sctRandomDataset.english.pair2
      };
    } else {
      setData = (typeof ISSB_SCT_SETS !== 'undefined' && ISSB_SCT_SETS[setKey])
        ? ISSB_SCT_SETS[setKey]
        : { name: 'SCT Set 1', pair1: [], pair2: [] };
    }

    const engP1 = (setData.english && setData.english.pair1) ? setData.english.pair1 : (setData.pair1 || []);
    const engP2 = (setData.english && setData.english.pair2) ? setData.english.pair2 : (setData.pair2 || []);

    const pageHeight = doc.internal.pageSize.height;

    // Helper to render one Pair page (Both Pair 1 and Pair 2 start from 1!)
    const renderPairPage = (pairNum, sentences, responseMap, isSecondPage) => {
      if (isSecondPage) doc.addPage();

      // Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.setTextColor(15, 23, 42);
      doc.text("GJ PRACTICE — ISSB SENTENCE COMPLETION TEST (ENGLISH)", 14, 15);

      doc.setFontSize(10.5);
      doc.setTextColor(16, 185, 129);
      doc.text(`${setData.name.toUpperCase()} — PAIR ${pairNum} (26 SENTENCES • 6 MINUTES)`, 14, 22);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text("Instructions: Complete each sentence spontaneously in English. Be positive and express officer like qualities.", 14, 27);

      doc.setLineWidth(0.5);
      doc.setDrawColor(16, 185, 129);
      doc.line(14, 30, 196, 30);

      // Candidate details line
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text("Candidate Name: _______________________    Chest No: _________    Date: _____________", 14, 36);

      doc.setLineWidth(0.2);
      doc.setDrawColor(226, 232, 240);
      doc.line(14, 39, 196, 39);

      // 26 Sentences layout: Starts from indexing 1 for Pair 2 (NOT 27!)
      let y = 47;
      sentences.forEach((stem, idx) => {
        const itemNum = idx + 1; // ALWAYS 1 to 26 for Pair 1 AND Pair 2!
        const resp = responseMap ? responseMap[idx] : null;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        const prefix = `${itemNum}. ${stem}`;
        doc.text(prefix, 14, y);

        const prefixWidth = doc.getTextWidth(prefix);
        const lineStartX = Math.min(14 + prefixWidth + 3, 105);

        if (resp && !isBlankSheet) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(9);
          doc.setTextColor(16, 185, 129);
          doc.text(resp, lineStartX, y);
        }

        // Ruled writing line
        doc.setLineWidth(0.2);
        doc.setDrawColor(203, 213, 225);
        doc.line(lineStartX, y + 1, 196, y + 1);

        y += 9.2;
      });

      // Footer
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(`GJ Practice (gjpractice.com) — Authentic ISSB English SCT Simulator • Page ${pairNum} of 2`, 105, pageHeight - 8, { align: "center" });
    };

    // Find completed responses for English pairs if available
    let p1Resp = null;
    let p2Resp = null;
    if (!isBlankSheet && state.sctCompletedPairs) {
      const p1Item = state.sctCompletedPairs.find(p => p.step && p.step.lang === 'english' && p.step.pair === 1);
      const p2Item = state.sctCompletedPairs.find(p => p.step && p.step.lang === 'english' && p.step.pair === 2);
      if (p1Item) p1Resp = p1Item.responses;
      if (p2Item) p2Resp = p2Item.responses;
    }

    renderPairPage(1, engP1, p1Resp, false);
    renderPairPage(2, engP2, p2Resp, true);

    const filename = isBlankSheet
      ? `GJ_Practice_${setData.name.replace(/\s+/g, '_')}_English_Exam_Sheet.pdf`
      : `GJ_Practice_${setData.name.replace(/\s+/g, '_')}_English_Report.pdf`;

    doc.save(filename);

  } catch (err) {
    console.error("English PDF generation error:", err);
  }
}

// Download PDF for Urdu SCT (Blank exam sheet or completed report)
// Sentences in Pair 2 start from indexing 1, NOT 27!
async function downloadUrduSctPdf(isBlankSheet = false) {
  try {
    const { jsPDF } = window.jspdf || {};
    if (!jsPDF) {
      alert("PDF library is loading. Please try again in a moment.");
      return;
    }

    const setKey = state.selectedSctSet || 'sct-set-1';
    let setData;
    if (setKey === 'random') {
      if (!state.sctRandomDataset) generateRandomSctDataset();
      setData = {
        name: 'Random Set',
        english: state.sctRandomDataset.english,
        urdu: state.sctRandomDataset.urdu,
        pair1: state.sctRandomDataset.urdu.pair1,
        pair2: state.sctRandomDataset.urdu.pair2
      };
    } else {
      setData = (typeof ISSB_SCT_SETS !== 'undefined' && ISSB_SCT_SETS[setKey])
        ? ISSB_SCT_SETS[setKey]
        : { name: 'SCT Set 1' };
    }

    let urduP1 = [];
    let urduP2 = [];
    if (setData.urdu && setData.urdu.pair1) {
      urduP1 = setData.urdu.pair1;
      urduP2 = setData.urdu.pair2;
    } else if (setData.pair1) {
      urduP1 = setData.pair1;
      urduP2 = setData.pair2;
    } else {
      const uKey = setKey.replace('sct-', 'sct-urdu-');
      urduP1 = (typeof ISSB_URDU_SCT_SETS !== 'undefined' && ISSB_URDU_SCT_SETS[uKey]) ? ISSB_URDU_SCT_SETS[uKey].pair1 : [];
      urduP2 = (typeof ISSB_URDU_SCT_SETS !== 'undefined' && ISSB_URDU_SCT_SETS[uKey]) ? ISSB_URDU_SCT_SETS[uKey].pair2 : [];
    }

    const doc = new jsPDF('p', 'mm', 'a4');

    const createUrduPageCanvas = (pairNum, sentences, responseMap) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1654;
      canvas.height = 2338;
      const ctx = canvas.getContext('2d');

      // White background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Top green accent bar
      ctx.fillStyle = '#10b981';
      ctx.fillRect(80, 50, 1494, 8);

      // Header English Title
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 36px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.direction = 'ltr';
      ctx.fillText('GJ PRACTICE — ISSB SENTENCE COMPLETION TEST (URDU)', 80, 110);

      // Header Urdu Subtitle & Pair Details
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 32px "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Urdu Typesetting", Tahoma, sans-serif';
      ctx.textAlign = 'right';
      ctx.direction = 'rtl';
      ctx.fillText(`${setData.name} — جوڑا ${pairNum} (26 جملے • 6 منٹ)`, 1574, 160);

      // Instructions in Urdu
      ctx.fillStyle = '#64748b';
      ctx.font = '24px "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", Tahoma, sans-serif';
      ctx.fillText('ہدایات: ہر نامکمل جملے کو مثبت اور بر وقت انداز میں مکمل کریں۔ اپنے اوصاف کا بہترین اظہار کریں۔', 1574, 205);

      // Header divider line
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(80, 225);
      ctx.lineTo(1574, 225);
      ctx.stroke();

      // Candidate details header (RTL)
      ctx.fillStyle = '#334155';
      ctx.font = '24px "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", Tahoma, sans-serif';
      ctx.fillText('امیدوار کا نام: ___________________________    چیسٹ نمبر: _________    تاریخ: ______________', 1574, 265);

      // Candidate details divider line
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(80, 285);
      ctx.lineTo(1574, 285);
      ctx.stroke();

      // 26 Sentences Layout: Starts from indexing 1 for Pair 2 (NOT 27!)
      const startY = 345;
      const stepY = 74;

      sentences.forEach((stem, idx) => {
        const itemNum = idx + 1; // ALWAYS 1 to 26 for Pair 1 AND Pair 2!
        const currentY = startY + (idx * stepY);
        const resp = responseMap ? responseMap[idx] : null;

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 36px "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Urdu Typesetting", Tahoma, sans-serif';
        ctx.textAlign = 'right';
        ctx.direction = 'rtl';
        const stemText = `${itemNum}۔ ${stem}۔۔۔۔`;
        ctx.fillText(stemText, 1574, currentY);

        const stemWidth = ctx.measureText(stemText).width;
        const lineEndX = Math.max(80, 1574 - stemWidth - 25);

        // Ruled writing line for candidate completion
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(80, currentY + 6);
        ctx.lineTo(lineEndX, currentY + 6);
        ctx.stroke();

        if (resp && !isBlankSheet) {
          ctx.fillStyle = '#10b981';
          ctx.font = 'bold 30px "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", Tahoma, sans-serif';
          ctx.textAlign = 'right';
          ctx.direction = 'rtl';
          ctx.fillText(resp, lineEndX, currentY);
        }
      });

      // Footer
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'italic 20px "Segoe UI", Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.direction = 'ltr';
      ctx.fillText(`GJ Practice (gjpractice.com) — Authentic ISSB Urdu SCT Simulator • Page ${pairNum} of 2`, 827, 2295);

      return canvas;
    };

    let p1Resp = null;
    let p2Resp = null;
    if (!isBlankSheet && state.sctCompletedPairs) {
      const p1Item = state.sctCompletedPairs.find(p => p.step && p.step.lang === 'urdu' && p.step.pair === 1);
      const p2Item = state.sctCompletedPairs.find(p => p.step && p.step.lang === 'urdu' && p.step.pair === 2);
      if (p1Item) p1Resp = p1Item.responses;
      if (p2Item) p2Resp = p2Item.responses;
    }

    const page1Canvas = createUrduPageCanvas(1, urduP1, p1Resp);
    const page1Data = page1Canvas.toDataURL('image/jpeg', 0.95);
    doc.addImage(page1Data, 'JPEG', 0, 0, 210, 297);

    doc.addPage();
    const page2Canvas = createUrduPageCanvas(2, urduP2, p2Resp);
    const page2Data = page2Canvas.toDataURL('image/jpeg', 0.95);
    doc.addImage(page2Data, 'JPEG', 0, 0, 210, 297);

    const filename = isBlankSheet
      ? `GJ_Practice_${setData.name.replace(/\s+/g, '_')}_Urdu_Exam_Sheet.pdf`
      : `GJ_Practice_${setData.name.replace(/\s+/g, '_')}_Urdu_Report.pdf`;

    doc.save(filename);

  } catch (err) {
    console.error("Urdu PDF generation error:", err);
    alert("Unable to generate Urdu PDF directly in this browser. Please try again or take a screenshot of your review screen.");
  }
}


/* ==========================================================================
   Mechanical Aptitude Test (MAT) Test Engine
   ========================================================================== */

function startMatTest() {
  const setKey = state.selectedMatSet || 'mat-set-1';
  let questions = [];

  if (setKey === 'random') {
    const pool = (typeof ISSB_MAT_QUESTIONS !== 'undefined') ? [...ISSB_MAT_QUESTIONS] : [];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    questions = pool.slice(0, 5);
  } else if (typeof ISSB_MAT_SETS !== 'undefined' && ISSB_MAT_SETS[setKey]) {
    questions = [...ISSB_MAT_SETS[setKey].items];
  } else if (typeof ISSB_MAT_QUESTIONS !== 'undefined') {
    questions = ISSB_MAT_QUESTIONS.slice(0, 5);
  }

  if (!questions || questions.length === 0) {
    showValidationAlert('No MAT questions available. Please refresh the page.');
    return;
  }

  state.activeMatQuestions = questions;
  state.currentIndex = 0;
  state.matUserAnswers = {};
  state.durationSeconds = state.matDuration || 20;
  state.practiceMode = state.matMode || 'paper';

  // UI Setup for MAT
  elements.testTypeBadge.textContent = 'MAT';
  if (elements.testItemCountWrap) elements.testItemCountWrap.style.display = 'inline';
  elements.itemLabelText.textContent = 'Question';
  elements.totalWordsNum.textContent = questions.length;
  elements.currentWordNum.textContent = 1;

  // View containers
  elements.currentWordDisplay.style.display = 'none';
  elements.pictureDisplayContainer.style.display = 'none';
  elements.pointerDisplayContainer.style.display = 'none';
  if (elements.sctIndexNavBar) elements.sctIndexNavBar.style.display = 'none';
  if (elements.sctDisplayContainer) elements.sctDisplayContainer.style.display = 'none';
  if (elements.sctNavControls) elements.sctNavControls.style.display = 'none';
  if (elements.matDisplayContainer) elements.matDisplayContainer.style.display = 'flex';
  if (elements.matNavControls) elements.matNavControls.style.display = 'flex';

  // Typing container is hidden for MAT since selection is handled via on-screen buttons or paper
  if (elements.typingContainer) elements.typingContainer.style.display = 'none';

  // Switch to testView
  elements.setupView.classList.remove('active');
  elements.testView.classList.add('active');
  document.body.classList.add('in-test-mode');

  // Disable hamburger during test
  if (elements.mobileNavToggle) {
    elements.mobileNavToggle.disabled = true;
    elements.mobileNavToggle.style.pointerEvents = 'none';
  }

  showMatQuestion(0);
}

function showMatQuestion(index) {
  if (index < 0 || index >= state.activeMatQuestions.length) {
    endTest(false);
    return;
  }

  state.currentIndex = index;
  const q = state.activeMatQuestions[index];

  // Update top bar counter
  elements.currentWordNum.textContent = index + 1;
  if (elements.matCurrentIndexNum) elements.matCurrentIndexNum.textContent = index + 1;
  if (elements.matTotalCountNum) elements.matTotalCountNum.textContent = state.activeMatQuestions.length;

  // Render Image
  if (elements.matQuestionImg) {
    elements.matQuestionImg.src = q.image;
    elements.matQuestionImg.onerror = () => {
      if (q.fallbackImage && elements.matQuestionImg.src !== q.fallbackImage) {
        elements.matQuestionImg.src = q.fallbackImage;
      }
    };
  }

  // Render Prompt
  if (elements.matQuestionPrompt) {
    elements.matQuestionPrompt.textContent = `Q${index + 1}: ${q.prompt}`;
  }

  // Render Options (Digital mode allows clicking, paper mode shows options for reference)
  if (elements.matOptionsGrid) {
    elements.matOptionsGrid.innerHTML = '';
    const selectedAnswer = state.matUserAnswers[index];

    q.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mat-option-btn';
      if (selectedAnswer === opt) {
        btn.classList.add('selected');
      }
      btn.textContent = opt;

      btn.addEventListener('click', () => {
        if (state.practiceMode === 'typing') {
          state.matUserAnswers[index] = opt;
          elements.matOptionsGrid.querySelectorAll('.mat-option-btn').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          sounds.play('tick');
        }
      });

      elements.matOptionsGrid.appendChild(btn);
    });
  }

  // Update Navigation Controls
  if (elements.matPrevBtn) {
    elements.matPrevBtn.disabled = (index === 0);
  }
  if (elements.matNextBtn) {
    elements.matNextBtn.textContent = (index === state.activeMatQuestions.length - 1) ? 'Finish 🏁' : 'Next ➡';
  }

  // Reset and Start Question Timer
  startMatQuestionTimer();
}

function startMatQuestionTimer() {
  if (state.matTimer) {
    clearInterval(state.matTimer);
    state.matTimer = null;
  }

  state.timeRemaining = state.durationSeconds;
  updateTimerSvg(state.timeRemaining, state.durationSeconds);
  if (elements.timerSecondsText) {
    elements.timerSecondsText.textContent = Math.ceil(state.timeRemaining);
  }

  state.matTimer = setInterval(() => {
    state.timeRemaining -= 0.1;
    const wholeSec = Math.ceil(state.timeRemaining);
    if (elements.timerSecondsText) {
      elements.timerSecondsText.textContent = Math.max(0, wholeSec);
    }
    updateTimerSvg(Math.max(0, state.timeRemaining), state.durationSeconds);

    if (state.timeRemaining <= 0) {
      clearInterval(state.matTimer);
      state.matTimer = null;
      sounds.play('chime');

      // Auto advance to next question
      if (state.currentIndex + 1 < state.activeMatQuestions.length) {
        showMatQuestion(state.currentIndex + 1);
      } else {
        endTest(false);
      }
    }
  }, 100);
}

function goToPreviousMatQuestion() {
  if (state.currentIndex > 0) {
    showMatQuestion(state.currentIndex - 1);
  }
}

function goToNextMatQuestion() {
  if (state.currentIndex + 1 < state.activeMatQuestions.length) {
    showMatQuestion(state.currentIndex + 1);
  } else {
    endTest(false);
  }
}

// Download PDF Report for MAT
async function downloadMatReviewPdf() {
  try {
    const { jsPDF } = window.jspdf || {};
    if (!jsPDF) {
      alert("PDF library is loading. Please try again in a moment.");
      return;
    }

    const doc = new jsPDF();
    const list = state.lastCompletedList || state.activeMatQuestions || [];
    const isTyping = (state.practiceMode === 'typing');

    // Header & Watermark
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(6, 78, 59);
    doc.text("GJ PRACTICE — MECHANICAL APTITUDE TEST (MAT) REPORT", 14, 18);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated: ${new Date().toLocaleDateString()} | Set: ${(state.selectedMatSet || 'MAT-1').toUpperCase()} | Mode: ${isTyping ? 'Digital Selection' : 'Pen & Paper Notebook'}`, 14, 25);

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.5);
    doc.line(14, 28, 196, 28);

    let y = 38;
    const pageHeight = 297;

    doc.setFontSize(10);
    list.forEach((q, idx) => {
      if (y > pageHeight - 35) {
        doc.addPage();
        y = 20;
      }

      const userAns = state.matUserAnswers[idx] || '—';
      const isCorrect = (userAns.trim().toUpperCase() === q.correctAnswer.trim().toUpperCase());

      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text(`${idx + 1}. ${q.title}`, 14, y);
      y += 6;

      doc.setFont("helvetica", "normal");
      doc.setTextColor(71, 85, 105);
      const splitPrompt = doc.splitTextToSize(q.prompt, 180);
      doc.text(splitPrompt, 18, y);
      y += splitPrompt.length * 5;

      if (isTyping) {
        doc.setFont("helvetica", "bold");
        doc.setTextColor(isCorrect ? 22 : 220, isCorrect ? 163 : 38, isCorrect ? 74 : 38);
        doc.text(`Your Choice: ${userAns}   |   Correct Answer: ${q.correctAnswer}`, 18, y);
        y += 6;
      } else {
        doc.setFont("helvetica", "bold");
        doc.setTextColor(22, 163, 74);
        doc.text(`Correct Answer: ${q.correctAnswer}`, 18, y);
        y += 6;
      }

      doc.setFont("helvetica", "italic");
      doc.setTextColor(100, 116, 139);
      const splitExp = doc.splitTextToSize(`Principle: ${q.explanation}`, 180);
      doc.text(splitExp, 18, y);
      y += splitExp.length * 5 + 6;
    });

    doc.save(`GJ_Practice_MAT_Report_${Date.now()}.pdf`);
  } catch (err) {
    console.error("MAT PDF generation error:", err);
    alert("Unable to generate PDF directly. Please take a screenshot of your review screen.");
  } finally {
    if (elements.downloadPdfBtn) {
      elements.downloadPdfBtn.textContent = '📥 Download PDF';
      elements.downloadPdfBtn.disabled = false;
    }
  }
}
