import {
  STATIC_DICT,
  SUPPORTED_LANGS,
  translateDynamicPattern,
  type AppLang,
} from './staticDict';

const CACHE_KEY_PREFIX = 'informatika-tr-cache-v1-';
const MAX_LOCAL_CACHE = 3000;
const MAX_BATCH_ITEMS = 45;
const MAX_BATCH_CHARS = 9000;
const MAX_CONCURRENT_REQUESTS = 2;
const BATCH_DEBOUNCE_MS = 90;

const CYRILLIC_RE = /[\u0400-\u04FF]/;
const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'CODE',
  'PRE',
  'TEXTAREA',
  'INPUT',
  'KBD',
  'SAMP',
]);
const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label'] as const;

export interface TranslationStatus {
  translating: boolean;
  pendingCount: number;
  error: string;
}

class DomTranslatorEngine {
  private lang: AppLang = 'kk';
  private observer: MutationObserver | null = null;
  private statusCb: ((status: TranslationStatus) => void) | null = null;

  // Lossless original Kazakh text storage per DOM node/element
  private originalText = new WeakMap<Text, string>();
  private lastAppliedText = new WeakMap<Text, string>();
  private originalAttrs = new WeakMap<Element, Partial<Record<string, string>>>();
  private lastAppliedAttrs = new WeakMap<Element, Partial<Record<string, string>>>();

  // Persistent per-language caches
  private caches: Record<'ru' | 'en', Map<string, string>> = {
    ru: new Map(),
    en: new Map(),
  };
  private cacheLoaded: Record<'ru' | 'en', boolean> = { ru: false, en: false };
  private saveTimers: Partial<Record<'ru' | 'en', number>> = {};

  // Pending translation queue
  private pendingSet = new Set<string>();
  private inflightSet = new Set<string>();
  private waitingNodes = new Map<string, Set<Text>>();
  private waitingAttrs = new Map<string, Set<{ el: Element; attr: string }>>();
  private activeRequests = 0;
  private batchTimer: number | null = null;
  private errorMessage = '';
  private failedCooldown = new Map<string, number>();

  private isInternalMutation = false;

  setStatusListener(cb: ((status: TranslationStatus) => void) | null): void {
    this.statusCb = cb;
    this.emitStatus();
  }

  private emitStatus(): void {
    if (!this.statusCb) return;
    const count = this.pendingSet.size + this.inflightSet.size;
    this.statusCb({
      translating: this.lang !== 'kk' && count > 0,
      pendingCount: count,
      error: this.errorMessage,
    });
  }

  private ensureCacheLoaded(lang: 'ru' | 'en'): Map<string, string> {
    if (this.cacheLoaded[lang]) return this.caches[lang];
    this.cacheLoaded[lang] = true;
    try {
      const raw = localStorage.getItem(`${CACHE_KEY_PREFIX}${lang}`);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, string>;
        if (parsed && typeof parsed === 'object') {
          const map = this.caches[lang];
          for (const [k, v] of Object.entries(parsed)) {
            if (typeof v === 'string' && v) {
              map.set(k, v);
            }
          }
        }
      }
    } catch {
      // Ignore storage errors
    }
    return this.caches[lang];
  }

  private scheduleCacheSave(lang: 'ru' | 'en'): void {
    if (this.saveTimers[lang]) return;
    this.saveTimers[lang] = window.setTimeout(() => {
      this.saveTimers[lang] = undefined;
      try {
        const map = this.caches[lang];
        if (map.size > MAX_LOCAL_CACHE) {
          const excess = map.size - MAX_LOCAL_CACHE;
          let i = 0;
          for (const key of map.keys()) {
            map.delete(key);
            i += 1;
            if (i >= excess) break;
          }
        }
        const obj: Record<string, string> = {};
        map.forEach((v, k) => {
          obj[k] = v;
        });
        localStorage.setItem(`${CACHE_KEY_PREFIX}${lang}`, JSON.stringify(obj));
      } catch {
        // Ignore quota errors
      }
    }, 600);
  }

  private lookupSync(trimmed: string, lang: 'ru' | 'en'): string | null {
    const exactStatic = STATIC_DICT[trimmed];
    if (exactStatic) return exactStatic[lang];

    const dyn = translateDynamicPattern(trimmed, lang);
    if (dyn) return dyn;

    const cache = this.ensureCacheLoaded(lang);
    const cached = cache.get(trimmed);
    if (cached) return cached;

    return null;
  }

  private isSkippedElement(el: Element | null): boolean {
    if (!el) return true;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.closest('[data-no-translate="true"]')) return true;
    return false;
  }

  private splitWhitespace(raw: string): { lead: string; core: string; trail: string } {
    const leadMatch = raw.match(/^\s*/);
    const trailMatch = raw.match(/\s*$/);
    const lead = leadMatch ? leadMatch[0] : '';
    const trail = trailMatch ? trailMatch[0] : '';
    const core = raw.slice(lead.length, raw.length - trail.length);
    return { lead, core, trail };
  }

  private needsTranslation(core: string): boolean {
    if (!core || core.length > 3800) return false;
    return CYRILLIC_RE.test(core);
  }

  private applyDocumentMeta(lang: AppLang): void {
    const meta = SUPPORTED_LANGS.find((l) => l.code === lang) || SUPPORTED_LANGS[0];
    document.documentElement.lang = meta.htmlLang;
    document.title = meta.title;
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };
    setMeta('meta[name="description"]', meta.description);
    setMeta('meta[property="og:title"]', meta.title);
    setMeta('meta[property="og:description"]', meta.description);
  }

  setLanguage(nextLang: AppLang): void {
    const changed = this.lang !== nextLang;
    this.lang = nextLang;
    this.errorMessage = '';
    this.applyDocumentMeta(nextLang);

    // Clear stale waiting queues for previous language
    this.pendingSet.clear();
    this.waitingNodes.clear();
    this.waitingAttrs.clear();
    if (this.batchTimer) {
      window.clearTimeout(this.batchTimer);
      this.batchTimer = null;
    }

    if (nextLang !== 'kk') {
      this.ensureCacheLoaded(nextLang);
    }

    const root = document.getElementById('root') || document.body;
    if (changed || nextLang !== 'kk') {
      this.processSubtree(root);
    }

    this.ensureObserver();
    this.emitStatus();
  }

  start(initialLang: AppLang): void {
    this.lang = initialLang;
    this.applyDocumentMeta(initialLang);
    if (initialLang !== 'kk') {
      this.ensureCacheLoaded(initialLang);
      const root = document.getElementById('root') || document.body;
      this.processSubtree(root);
    }
    this.ensureObserver();
  }

  stop(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.batchTimer) {
      window.clearTimeout(this.batchTimer);
      this.batchTimer = null;
    }
  }

  private ensureObserver(): void {
    if (this.observer) return;
    const target = document.getElementById('root') || document.body;
    this.observer = new MutationObserver((mutations) => {
      if (this.isInternalMutation) return;

      for (const mut of mutations) {
        if (mut.type === 'characterData') {
          const node = mut.target as Text;
          this.processTextNode(node);
        } else if (mut.type === 'attributes') {
          const el = mut.target as Element;
          if (mut.attributeName && (TRANSLATABLE_ATTRS as readonly string[]).includes(mut.attributeName)) {
            this.processElementAttr(el, mut.attributeName);
          }
        } else if (mut.type === 'childList') {
          mut.addedNodes.forEach((added) => {
            if (added.nodeType === Node.TEXT_NODE) {
              this.processTextNode(added as Text);
            } else if (added.nodeType === Node.ELEMENT_NODE) {
              this.processSubtree(added as Element);
            }
          });
        }
      }
    });

    this.observer.observe(target, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...TRANSLATABLE_ATTRS],
    });
  }

  private processSubtree(root: Element): void {
    if (this.isSkippedElement(root)) return;

    // Attributes on root
    for (const attr of TRANSLATABLE_ATTRS) {
      if (root.hasAttribute(attr)) {
        this.processElementAttr(root, attr);
      }
    }

    // Walker for elements and text nodes
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const el = node as Element;
          if (SKIP_TAGS.has(el.tagName) || el.getAttribute('data-no-translate') === 'true') {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    let current: Node | null = walker.nextNode();
    while (current) {
      if (current.nodeType === Node.TEXT_NODE) {
        this.processTextNode(current as Text);
      } else if (current.nodeType === Node.ELEMENT_NODE) {
        const el = current as Element;
        for (const attr of TRANSLATABLE_ATTRS) {
          if (el.hasAttribute(attr)) {
            this.processElementAttr(el, attr);
          }
        }
      }
      current = walker.nextNode();
    }
  }

  private writeTextNode(node: Text, value: string): void {
    if (node.nodeValue === value) return;
    this.isInternalMutation = true;
    try {
      node.nodeValue = value;
      this.lastAppliedText.set(node, value);
    } finally {
      this.isInternalMutation = false;
    }
  }

  private writeAttr(el: Element, attr: string, value: string): void {
    if (el.getAttribute(attr) === value) return;
    this.isInternalMutation = true;
    try {
      el.setAttribute(attr, value);
      const map = this.lastAppliedAttrs.get(el) || {};
      map[attr] = value;
      this.lastAppliedAttrs.set(el, map);
    } finally {
      this.isInternalMutation = false;
    }
  }

  private processTextNode(node: Text): void {
    const parent = node.parentElement;
    if (this.isSkippedElement(parent)) return;

    const currentVal = node.nodeValue ?? '';
    const lastApplied = this.lastAppliedText.get(node);

    // If React changed the text node externally, treat new value as the fresh source
    if (lastApplied === undefined || currentVal !== lastApplied) {
      this.originalText.set(node, currentVal);
      this.lastAppliedText.set(node, currentVal);
    }

    const orig = this.originalText.get(node) ?? currentVal;

    if (this.lang === 'kk') {
      this.writeTextNode(node, orig);
      return;
    }

    const { lead, core, trail } = this.splitWhitespace(orig);
    if (!this.needsTranslation(core)) {
      return;
    }

    const hit = this.lookupSync(core, this.lang);
    if (hit) {
      this.writeTextNode(node, `${lead}${hit}${trail}`);
      return;
    }

    // Queue for server translation
    let nodeSet = this.waitingNodes.get(core);
    if (!nodeSet) {
      nodeSet = new Set();
      this.waitingNodes.set(core, nodeSet);
    }
    nodeSet.add(node);
    this.enqueueText(core);
  }

  private processElementAttr(el: Element, attr: string): void {
    if (el.getAttribute('data-no-translate') === 'true' || el.closest('[data-no-translate="true"]')) {
      return;
    }
    const currentVal = el.getAttribute(attr);
    if (currentVal === null) return;

    const lastMap = this.lastAppliedAttrs.get(el) || {};
    const origMap = this.originalAttrs.get(el) || {};

    if (lastMap[attr] === undefined || currentVal !== lastMap[attr]) {
      origMap[attr] = currentVal;
      lastMap[attr] = currentVal;
      this.originalAttrs.set(el, origMap);
      this.lastAppliedAttrs.set(el, lastMap);
    }

    const orig = origMap[attr] ?? currentVal;
    if (this.lang === 'kk') {
      this.writeAttr(el, attr, orig);
      return;
    }

    const trimmed = orig.trim();
    if (!this.needsTranslation(trimmed)) return;

    const hit = this.lookupSync(trimmed, this.lang);
    if (hit) {
      this.writeAttr(el, attr, hit);
      return;
    }

    let attrSet = this.waitingAttrs.get(trimmed);
    if (!attrSet) {
      attrSet = new Set();
      this.waitingAttrs.set(trimmed, attrSet);
    }
    attrSet.add({ el, attr });
    this.enqueueText(trimmed);
  }

  private enqueueText(core: string): void {
    if (this.lang === 'kk') return;
    if (this.inflightSet.has(core) || this.pendingSet.has(core)) return;

    const cooldownUntil = this.failedCooldown.get(`${this.lang}|${core}`);
    if (cooldownUntil && Date.now() < cooldownUntil) return;

    this.pendingSet.add(core);
    this.emitStatus();

    if (!this.batchTimer) {
      this.batchTimer = window.setTimeout(() => {
        this.batchTimer = null;
        this.flushQueue();
      }, BATCH_DEBOUNCE_MS);
    }
  }

  private flushQueue(): void {
    if (this.lang === 'kk') return;
    while (this.activeRequests < MAX_CONCURRENT_REQUESTS && this.pendingSet.size > 0) {
      const batch: string[] = [];
      let totalChars = 0;

      for (const text of this.pendingSet) {
        if (batch.length >= MAX_BATCH_ITEMS) break;
        if (batch.length > 0 && totalChars + text.length > MAX_BATCH_CHARS) break;
        batch.push(text);
        totalChars += text.length;
      }

      if (batch.length === 0) break;
      for (const text of batch) {
        this.pendingSet.delete(text);
        this.inflightSet.add(text);
      }

      void this.runBatch(this.lang, batch);
    }
    this.emitStatus();
  }

  private async runBatch(targetLang: 'ru' | 'en', batch: string[]): Promise<void> {
    this.activeRequests += 1;
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetLang, texts: batch }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as {
          error?: string;
          message?: string;
        } | null;
        this.errorMessage =
          errBody?.message || 'Translation service temporarily unavailable.';
        const cooldownMs = errBody?.error === 'TRANSLATE_NOT_CONFIGURED' ? 60000 : 15000;
        const until = Date.now() + cooldownMs;
        for (const text of batch) {
          this.failedCooldown.set(`${targetLang}|${text}`, until);
        }
        return;
      }

      const data = (await res.json()) as { translations?: Record<string, string> };
      const map = data.translations || {};
      const cache = this.ensureCacheLoaded(targetLang);
      let updatedCache = false;

      for (const origCore of batch) {
        const translated = map[origCore];
        if (!translated) continue;
        cache.set(origCore, translated);
        updatedCache = true;

        // Only apply to live DOM if user is still on the same targetLang
        if (this.lang !== targetLang) continue;

        const nodes = this.waitingNodes.get(origCore);
        if (nodes) {
          nodes.forEach((node) => {
            if (!node.isConnected) return;
            const storedOrig = this.originalText.get(node);
            if (!storedOrig) return;
            const { lead, core, trail } = this.splitWhitespace(storedOrig);
            if (core === origCore) {
              this.writeTextNode(node, `${lead}${translated}${trail}`);
            }
          });
          this.waitingNodes.delete(origCore);
        }

        const attrs = this.waitingAttrs.get(origCore);
        if (attrs) {
          attrs.forEach(({ el, attr }) => {
            if (!el.isConnected) return;
            const origMap = this.originalAttrs.get(el);
            if (origMap?.[attr]?.trim() === origCore) {
              this.writeAttr(el, attr, translated);
            }
          });
          this.waitingAttrs.delete(origCore);
        }
      }

      if (updatedCache) {
        this.errorMessage = '';
        this.scheduleCacheSave(targetLang);
      }
    } catch {
      this.errorMessage = 'Network error while translating content.';
      const until = Date.now() + 12000;
      for (const text of batch) {
        this.failedCooldown.set(`${targetLang}|${text}`, until);
      }
    } finally {
      for (const text of batch) {
        this.inflightSet.delete(text);
      }
      this.activeRequests -= 1;
      if (this.pendingSet.size > 0 && this.lang === targetLang) {
        this.flushQueue();
      } else {
        this.emitStatus();
      }
    }
  }
}

export const domTranslator = new DomTranslatorEngine();
