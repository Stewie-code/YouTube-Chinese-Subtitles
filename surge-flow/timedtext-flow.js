/* Shadowrocket native timedtext flow 1.0.4. Behaviour reference: yt-autotrans 8c1720f. */
(function () {
  "use strict";

  const PARAM = "__sryt";
  const SLOT_COUNT = 32;
  const INTENT_TTL = 120_000;
  const RELOAD_TTL = 60_000;
  const REPLAY_TTL = 30_000;
  const INLINE_REPLAY_LIMIT = 4_096;
  const COMPLETE_REPLAY_KEY = "yt-sr-flow-complete-replay-1";
  const MAX_REPLAY_SOURCE_REQUESTS = 2;
  const CACHE_TTL = 7 * 24 * 60 * 60 * 1000;
  const CACHE_LIMIT = 180_000;
  const MAX_BODY = 10_485_760;
  const GOOGLE_PAUSE_KEY = "yt-sr-flow-google-pause-1";
  const DEFAULT_GOOGLE_PAUSE_MS = 60_000;
  const LONG_POST_LIMIT = 24;
  const LONG_GET_LIMIT = 8;
  const LONG_GET_WORKERS = 2;
  const LONG_WORKERS = 4;
  const SINGLE_CUE_LIMIT = 3;
  const PLAYABLE_COVERAGE = 0.99;
  const GOOGLE = "https://translate.googleapis.com/translate_a/single?client=gtx&dt=t";
  const REDIRECT_HEADERS = { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" };
  const simplifyText = typeof simplifyCaptionText === "function" ? simplifyCaptionText : null;
  const renderProfile = simplifyText ? "hant-to-hans" : "original";
  let ended = false;

  function complete(value) {
    if (ended) return;
    ended = true;
    $done(value);
  }

  function log(text) {
    console.log("[YT Surge Flow 1.0.4] " + text);
  }

  function fingerprint(value) {
    let hash = 0xcbf29ce484222325n;
    for (let index = 0; index < value.length; index++) {
      hash = BigInt.asUintN(64, (hash ^ BigInt(value.charCodeAt(index))) * 0x100000001b3n);
    }
    return hash.toString(36);
  }

  function parseRequest(request) {
    if (!request || (request.method && request.method !== "GET")) return null;
    const url = /^(https:\/\/www\.youtube\.com\/api\/timedtext)\?([^#\r\n]+)$/.exec(request.url);
    if (!url || url[0].length > 24_000) return null;
    const fields = new Map();
    const clean = [];
    for (const part of url[2].split("&")) {
      const equalsAt = part.indexOf("=");
      const key = equalsAt < 0 ? part : part.slice(0, equalsAt);
      if (key !== "tlang" && key !== PARAM) clean.push(part);
      if (!["v", "lang", "tlang", "format", "fmt", "kind", PARAM].includes(key)) continue;
      if (fields.has(key)) return null;
      fields.set(key, decodeURIComponent(equalsAt < 0 ? "" : part.slice(equalsAt + 1)));
    }
    const format = fields.get("fmt") || fields.get("format") || "srv3";
    if (format !== "srv3" || !clean.length) return null;
    const lang = fields.get("lang") || "auto";
    const target = fields.get("tlang");
    const languageCode = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i;
    if (target !== undefined && !languageCode.test(target)) return null;
    return {
      clean: url[1] + "?" + clean.join("&"), source: languageCode.test(lang) ? lang : "auto", target,
      token: fields.get(PARAM), video: fields.get("v"), asr: fields.get("kind") === "asr"
    };
  }

  function readStore(key) {
    try {
      const raw = $persistentStore.read(key);
      return typeof raw === "string" && raw.length <= CACHE_LIMIT ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function writeStore(key, value) {
    try {
      const raw = JSON.stringify(value);
      if (raw.length > CACHE_LIMIT) return false;
      const result = $persistentStore.write(raw, key);
      return result === true || (result !== false && $persistentStore.read(key) === raw);
    } catch (_) {
      return false;
    }
  }

  function slotKey(slot) {
    return "yt-sr-flow-intent-1-" + slot;
  }

  function readIntent(token, clean) {
    const match = /^(\d{1,2})\.[a-z0-9]{12,36}$/.exec(token || "");
    if (!match || Number(match[1]) >= SLOT_COUNT) return null;
    const key = slotKey(Number(match[1]));
    const state = readStore(key);
    if (state?.token !== token || state.renderProfile !== renderProfile || !(state.expires > Date.now()) ||
        state.sourceKey !== fingerprint(clean)) return null;
    return { key, state };
  }

  function ownsIntent({ key, state }) {
    const current = readStore(key);
    return current?.token === state.token && current.owner === state.owner && current.phase === state.phase && current.expires > Date.now();
  }

  function claimIntent({ key, state }, phase, changes = {}) {
    const current = readStore(key);
    if (current?.token !== state.token || current.phase !== state.phase || current.owner !== state.owner ||
        !(current.expires > Date.now())) return null;
    const claimed = { key, state: { ...current, ...changes, phase, owner: Math.random().toString(36).slice(2) } };
    if (!writeStore(key, claimed.state) || !ownsIntent(claimed)) return null;
    return claimed;
  }

  function allocateIntent(request) {
    const first = Math.floor(Math.random() * SLOT_COUNT);
    const now = Date.now();
    for (let offset = 0; offset < SLOT_COUNT; offset++) {
      const slot = (first + offset) % SLOT_COUNT;
      const key = slotKey(slot);
      if (readStore(key)?.expires > now) continue;
      const token = slot + "." + now.toString(36) + Math.random().toString(36).slice(2) +
        Math.random().toString(36).slice(2, 9);
      const state = {
        token, phase: "redirect", expires: now + INTENT_TTL, started: now, reloads: 0,
        sourceKey: fingerprint(request.clean), source: request.source, target: request.target, renderProfile
      };
      if (writeStore(key, state)) return state;
    }
    return null;
  }

  function redirectUrl(clean, token) {
    return clean + "&" + PARAM + "=" + token;
  }

  function redirect(location) {
    return { status: 302, headers: { ...REDIRECT_HEADERS, Location: location }, body: "" };
  }

  function headerValue(headers, name) {
    const key = Object.keys(headers || {}).find(key => key.toLowerCase() === name.toLowerCase());
    return key && headers[key];
  }

  function fetchSource(url) {
    const headers = { "Accept-Encoding": "identity" };
    for (const [key, value] of Object.entries($request.headers || {})) {
      if (["user-agent", "accept", "accept-language", "origin"].includes(key.toLowerCase())) headers[key] = value;
    }

    return new Promise(resolve => {
      const timer = setTimeout(() => resolve({ status: 504, headers: {}, body: "" }), 3_000);
      try {
        $httpClient.get({ url, headers, policy: "DIRECT", timeout: 3 }, (error, response, body) => {
          clearTimeout(timer);
          const status = responseStatus(response);
          resolve({ status: !error && status ? status : 502, headers: response?.headers || {}, body: typeof body === "string" ? body : "" });
        });
      } catch (_) {
        clearTimeout(timer);
        resolve({ status: 502, headers: {}, body: "" });
      }
    });
  }

  function rejectReplay() {
    log("replay=rejected");
    return complete({ response: { status: 410, headers: REDIRECT_HEADERS, body: "" } });
  }

  async function onRequest(request) {
    if (request.token !== undefined) {
      const saved = readIntent(request.token, request.clean);
      if (!saved || request.target !== undefined) return rejectReplay();
      if (saved.state.phase !== "redirect") return replayIntent(request, saved);
      const simplified = simplifiedTarget(saved.state.target);
      const intent = claimIntent(saved, "working");
      if (!intent) return pendingReply(undefined, simplified);
      const source = await fetchSource(request.clean);
      if (!ownsIntent(intent)) return pendingReply(undefined, simplified);
      log(`source=${source.status}`);
      try {
        await onSourceResponse(request, intent, source);
      } catch (_) {
        finishIntent(intent, progressResponse(undefined, undefined, false, "prepare_error", simplified));
      }
      return;
    }
    if (!request.target) return complete({});

    const intent = allocateIntent(request);
    if (!intent) return complete({});
    log("request=redirect");
    return complete({ response: redirect(redirectUrl(request.clean, intent.token)) });
  }

  function responseStatus(response) {
    const match = /(?:^|\s)([1-5]\d\d)(?:\s|$)/.exec(String(response?.statusCode || response?.status || ""));
    return match ? Number(match[1]) : 0;
  }

  function simplifiedTarget(target) {
    return !!simplifyText && /^zh-(?:hant(?:-[a-z0-9]{2,8})*|tw)$/i.test(target);
  }

  function readOptions(target) {
    const values = typeof $argument === "string" ? Object.fromEntries($argument.split("&").map(pair => pair.split("="))) : {};
    const simplified = simplifiedTarget(target);
    return {
      mode: !simplified && ["dual", "reverse"].includes(values.mode) ? values.mode : "single",
      diagnostics: values.debug !== "off", simplified
    };
  }

  function replySnapshot({ response }) {
    const headers = { "Cache-Control": "no-store" };
    for (const name of ["Content-Type", "X-YT-Surge-Flow", "Access-Control-Allow-Origin"]) {
      const value = headerValue(response.headers, name);
      if (value !== undefined) headers[name] = value;
    }
    return { status: response.status, headers, body: response.body };
  }

  function finishIntent(intent, reply, summary = {}) {
    if (ownsIntent(intent)) {
      const { key, state } = intent;
      const expires = Math.min(state.expires, Date.now() + REPLAY_TTL);
      const snapshot = replySnapshot(reply);
      const receipt = snapshot.body.length <= INLINE_REPLAY_LIMIT ? { inline: snapshot } : summary;
      if (!receipt.inline && (summary.full || summary.playablePartial) && snapshot.body.length <= CACHE_LIMIT - 512) {
        writeStore(COMPLETE_REPLAY_KEY, { token: state.token, sourceKey: state.sourceKey, expires, response: snapshot });
      }
      writeStore(key, { ...state, phase: "finished", owner: undefined, expires, receipt });
    }
    return complete(reply);
  }

  function pendingReply(summary, simplified) {
    log("replay=working");
    return complete(progressResponse(summary?.ready, summary?.full ? 0 : summary?.total, false, "preparing", simplified));
  }

  async function replayIntent(request, intent) {
    const { state } = intent;
    const simplified = simplifiedTarget(state.target);
    const receipt = state.receipt || {};
    if (state.phase !== "finished") return pendingReply(receipt, simplified);
    if (receipt.inline) {
      log("replay=inline");
      return complete({ response: receipt.inline });
    }
    if (!receipt.full && !receipt.playablePartial) {
      return complete(progressResponse(receipt.ready, receipt.total, false, "preparing", simplified));
    }

    const stored = readStore(COMPLETE_REPLAY_KEY);
    if (stored?.token === state.token && stored.sourceKey === state.sourceKey && stored.expires > Date.now()) {
      log(receipt.playablePartial ? "replay=partial_body" : "replay=complete_body");
      return complete({ response: stored.response });
    }
    const replays = state.replays || 0;
    if (replays >= MAX_REPLAY_SOURCE_REQUESTS) return complete(progressResponse(undefined, undefined, false, "preparing", simplified));
    const claimed = claimIntent(intent, "replaying", { replays: replays + 1 });
    if (!claimed) return pendingReply(receipt, simplified);
    try {
      const source = await fetchSource(request.clean);
      const track = source.status === 200 ? parseTrack(source.body, request, receipt.fromSource) : null;
      if (track?.cues.length) {
        const saved = receipt.fromSource ? null : cacheEntries(captionCache(request, state));
        const translations = new Map();
        for (const cue of track.cues) {
          if (translations.has(cue.text)) continue;
          const value = receipt.fromSource ? cue.text : saved.get(fingerprint(cue.text));
          if (value) translations.set(cue.text, value);
        }
        const paragraphs = [...track.paragraphs.values()].filter(paragraph => paragraph.items.length);
        const ready = paragraphs.filter(p => p.items.every(item => translations.has(item.text))).length;
        const translated = track.cues.filter(cue => translations.has(cue.text)).length;
        const full = translated === track.cues.length;
        if (paragraphs.length === receipt.total && ready >= receipt.ready && (full ||
            (receipt.playablePartial && isPlayablePartial(ready, paragraphs.length, translated, track.cues.length)))) {
          log(full ? "replay=complete_cache" : "replay=partial_cache");
          const tag = `${full ? "translated" : "partial"}; long=${receipt.long}; cues=${ready}/${paragraphs.length}`;
          const summary = { ...receipt, full, playablePartial: !full, ready };
          return finishIntent(claimed, sourceResponse(source, render(track, translations, receipt.options, ""), tag), summary);
        }
      }
    } catch (_) {
      log("replay=source_error");
    }
    if (ownsIntent(claimed)) writeStore(claimed.key, { ...claimed.state, owner: undefined, phase: "finished" });
    log("replay=complete_unavailable");
    return complete(progressResponse(undefined, undefined, false, "preparing", simplified));
  }

  function xmlText(markup) {
    const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
    return markup.replace(/<br\s*\/?\s*>/gi, "\n").replace(/<[^>]+>/g, "")
      .replace(/&(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi, (value, token) => {
        if (token[0] !== "#") return named[token] ?? value;
        const hex = token[1].toLowerCase() === "x";
        const code = parseInt(token.slice(hex ? 2 : 1), hex ? 16 : 10);
        return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : "";
      });
  }

  function cleanText(text) {
    return text.replace(/^\s*(?:>>|<<|＞＞|＜＜|》》|《《)\s*/gm, "").trim();
  }

  function escapeText(text) {
    return text.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r\n?|\n/g, "&#x000A;");
  }

  function attribute(text, name) {
    const match = new RegExp("\\s" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')").exec(text);
    return match && (match[1] ?? match[2]);
  }

  function setAttributes(attrs, values) {
    for (const [key, value] of Object.entries(values)) {
      const pattern = new RegExp("\\s+" + key + "\\s*=\\s*(?:\"[^\"]*\"|'[^']*')");
      attrs = attrs.replace(pattern, "") + ` ${key}="${value}"`;
    }
    return attrs;
  }

  function width(text) {
    let result = 0;
    for (const char of text) result += char.codePointAt(0) > 255 ? 2 : 1;
    return result;
  }

  function wordCount(text) {
    return text.trim().split(/\s+/).filter(Boolean).length;
  }

  function sentenceEnded(text) {
    return /[.!?。！？;；:：]\s*$/.test(text);
  }

  function cueItems(attrs, body, asr) {
    const t = Number(attribute(attrs, "t") || 0);
    const d = Number(attribute(attrs, "d") || 0);
    const text = cleanText(xmlText(body));
    if (!text) return [];
    const whole = [{ attrs, t, d, text }];
    if (!asr || !Number.isFinite(t) || !(d > 0)) return whole;

    const spans = Array.from(body.matchAll(/<s\b([^>]*)>([\s\S]*?)<\/s>/g), match =>
      ({ time: Number(attribute(match[1], "t") || 0), text: xmlText(match[2]) })).filter(span => span.text.trim());
    if (spans.length < 2 || spans.some((span, index) => !Number.isFinite(span.time) || span.time >= d ||
        (index > 0 && span.time < spans[index - 1].time))) return whole;

    let buffer = "";
    let start = spans[0].time;
    const split = [];
    function append(end) {
      const duration = Math.max(1, end - start);
      split.push({ attrs: setAttributes(attrs, { t: t + start, d: duration }), t: t + start, d: duration, text: cleanText(buffer) });
    }
    for (const span of spans) {
      if (buffer && span.time > start && (width(buffer + span.text) > 92 || wordCount(buffer) >= 16 ||
          (width(buffer) >= 24 && sentenceEnded(buffer)))) {
        append(span.time);
        start = span.time;
        buffer = "";
      }
      buffer += span.text;
    }
    if (!split.length) return whole;
    append(d);
    return split.filter(item => item.text);
  }

  function adjustAsrItems(items) {
    const original = items.map(item => item.text);
    for (let index = 0; index < items.length; index++) {
      const item = items[index];
      const next = items[index + 1];
      if (next && next.t > item.t && item.t + item.d > next.t) {
        item.d = next.t - item.t;
        item.attrs = setAttributes(item.attrs, { d: item.d });
      }
      if (/^\[[^\]]+\]$/.test(item.text) || (width(item.text) > 14 && wordCount(item.text) > 2 && item.d > 1200)) continue;
      const before = original[index - 1];
      const after = original[index + 1];
      const context = before && !sentenceEnded(before) ? before + " " + item.text :
        after && !sentenceEnded(item.text) ? item.text + " " + after : "";
      if (context && width(context) <= 92 && wordCount(context) <= 16) item.text = context;
    }
  }

  function parseTrack(body, request, preserveCues = false) {
    if (typeof body !== "string" || body.length > MAX_BODY || body.includes("<!")) return null;
    const xml = /^(\s*(?:<\?xml\s[^?]*\?>\s*)?<timedtext\b[^>]*>[\s\S]*?<body\b[^>]*>)([\s\S]*)(<\/body>\s*<\/timedtext>\s*)$/.exec(body);
    if (!xml) return null;
    const regex = /<p(?=[\s\/>])((?:[^"'<>]|"[^"]*"|'[^']*')*?)(?:\/>|>([\s\S]*?)<\/p\s*>)/g;
    const asr = !preserveCues && (request.asr || /<w\b[^>]*\bwp=/.test(xml[2]) || /<s\b[^>]*\st=/.test(xml[2]));
    const paragraphs = new Map();
    const cues = [];
    for (const match of xml[2].matchAll(regex)) {
      const inner = match[2] || "";
      if (/<p(?=[\s\/>])/.test(inner)) return null;
      const items = cueItems(match[1], inner, asr);
      paragraphs.set(match.index, { items, spacer: asr && attribute(match[1], "a") === "1" && !items.length });
      cues.push(...items);
    }
    if (asr) adjustAsrItems(cues);
    return { xml, regex, asr, paragraphs, cues };
  }

  function centered(tag, attrs) {
    const changes = { ws: { ju: 2 }, wp: { ap: 7, ah: 50, av: 100, rc: 2, cc: 80 }, w: { wp: 1, ws: 1 } };
    return attribute(attrs, "id") === "1" ? "<" + tag + setAttributes(attrs, changes[tag]) + "/>" : "<" + tag + attrs + "/>";
  }

  function render(track, translations, options, diagnostic) {
    let body = track.xml[2].replace(track.regex, (original, attrs, inner, index) => {
      const match = track.paragraphs.get(index);
      if (!match || !match.items.length) return match?.spacer ? "" : original;
      const pieces = [];
      for (const item of match.items) {
        const translated = diagnostic || translations.get(item.text);
        if (!translated) continue;
        let text = options.simplified ? simplifyText(translated) : translated;
        if (!diagnostic && options.mode === "dual") text = item.text + "\n" + text;
        if (!diagnostic && options.mode === "reverse") text = text + "\n" + item.text;
        pieces.push('<p' + item.attrs + '><s ac="0">' + escapeText(text) + '</s></p>');
      }
      if (!pieces.length && !options.simplified) return original;
      return pieces.join("");
    });
    let prefix = track.xml[1];
    if (track.asr) {
      prefix = prefix.replace(/<(ws|wp)(\s[^<>]*?)\/>/g, (_, tag, attrs) => centered(tag, attrs));
      body = body.replace(/<(w)(\s[^<>]*?)\/>/g, (_, tag, attrs) => centered(tag, attrs));
    }
    return prefix + body + track.xml[3];
  }

  function captionCache(request, intent) {
    const video = /^[a-z0-9_-]{11}$/i.test(request.video || "") ? request.video : intent.sourceKey;
    const track = fingerprint([video, intent.source, intent.target].join("\n"));
    return { track, key: "yt-sr-flow-cache-1-" + (parseInt(track.slice(-1), 36) % 4) };
  }

  function cacheTracks(cache) {
    const data = readStore(cache.key);
    return Array.isArray(data?.tracks) ? data.tracks.filter(track => typeof track?.track === "string" &&
      track.expires > Date.now() && Array.isArray(track.lines)) : [];
  }

  function cacheEntries(cache, records = cacheTracks(cache)) {
    const match = records.find(record => record.track === cache.track);
    return new Map(match ? match.lines.filter(entry => Array.isArray(entry) &&
      typeof entry[0] === "string" && typeof entry[1] === "string") : []);
  }

  function saveCache(cache, translations, fingerprints, postSize) {
    const records = cacheTracks(cache);
    const previousSize = records.find(record => record.track === cache.track)?.postSize;
    const lines = cacheEntries(cache, records);
    for (const [text, value] of translations) lines.set(fingerprints.get(text), value);
    const entries = [];
    let available = CACHE_LIMIT - 160;
    for (const [key, text] of lines) {
      const entry = [key, text];
      const cost = JSON.stringify(entry).length + 1;
      if (cost > available) continue;
      available -= cost;
      entries.push(entry);
    }
    const tracks = [{ track: cache.track, expires: Date.now() + CACHE_TTL, lines: entries, postSize: postSize ?? previousSize }];
    for (const previous of records) {
      if (previous.track === cache.track || tracks.length >= 3) continue;
      const cost = JSON.stringify(previous).length + 1;
      if (cost > available) continue;
      tracks.push(previous);
      available -= cost;
    }
    return writeStore(cache.key, { tracks });
  }

  function translationLanguage(code) {
    if (/^zh-(?:hant(?:-.+)?|tw|hk|mo)$/i.test(code)) return "zh-TW";
    if (/^zh(?:-(?:hans(?:-.+)?|cn|sg))?$/i.test(code)) return "zh-CN";
    return code;
  }

  function markTranslation(items) {
    return items.map(item => `〔${item.id}〕${item.text.replace(/\s+/g, " ")}`).join("\n");
  }

  function batchBySize(items, limit, maxBatches) {
    const batches = [];
    let batch = [];
    let size = 0;
    for (const item of items) {
      if (/[〔【［\[]\s*\d+\s*[〕】］\]]/.test(item.text)) continue;
      let length;
      try {
        length = encodeURIComponent(markTranslation([item])).length + 3;
      } catch (_) {
        continue;
      }
      if (length > limit) continue;
      if (size + length > limit) {
        batches.push(batch);
        if (batches.length >= maxBatches) return batches;
        size = 0;
        batch = [];
      }
      batch.push(item);
      size += length;
    }
    if (batch.length) batches.push(batch);
    return batches;
  }

  function extractTranslations(body, items, { strict = false, unmarked = false } = {}) {
    if (typeof body !== "string" || !body.trim()) return { kind: "empty" };
    try {
      const rows = JSON.parse(body)[0];
      if (!Array.isArray(rows)) return { kind: "parse" };
      const combined = rows.map(row => typeof row?.[0] === "string" ? row[0] : "").join("");
      if (unmarked) {
        const translated = cleanText(combined);
        if (!translated) return { kind: "empty" };
        const comparable = text => cleanText(text).replace(/\s+/g, " ").toLowerCase();
        if (/[a-z]/i.test(translated) && comparable(translated) === comparable(items[0].text)) {
          return { kind: "unchanged" };
        }
        return { kind: "ok", result: new Map([[items[0].text, translated]]) };
      }
      const markers = Array.from(combined.matchAll(/[〔【［\[]\s*(\d+)\s*[〕】］\]]/g));
      const expected = new Map(items.map((item, index) => [item.id, index]));
      const order = markers.map(hit => expected.get(Number(hit[1])));
      if (strict && order.some((position, index) => position === undefined || (index > 0 && order[index - 1] >= position))) {
        return { kind: "markers" };
      }
      const result = new Map();
      for (let index = 0; index < markers.length; index++) {
        const hit = markers[index];
        const position = order[index];
        if (position === undefined) continue;
        if (strict && position !== items.length - 1 && order[index + 1] !== position + 1) continue;
        const translated = cleanText(combined.slice(hit.index + hit[0].length, markers[index + 1]?.index));
        if (translated) result.set(items[position].text, translated);
      }
      if (!result.size) return { kind: "markers" };
      return { kind: result.size === items.length ? "ok" : "partial", result };
    } catch (_) {
      return { kind: "parse" };
    }
  }

  function retryAfter(headers) {
    const value = String(headerValue(headers, "Retry-After") || "").trim();
    if (!value) return 0;
    const until = /^\d+$/.test(value) ? Date.now() + Number(value) * 1000 : Date.parse(value);
    return Number.isFinite(until) && until > Date.now() ? until : 0;
  }

  function googleRequest(method, options, items, deadline, parsing) {
    return new Promise(resolve => {
      const time = Math.min(4_000, deadline - Date.now());
      if (time <= 0) return resolve({ kind: "timeout" });
      const timer = setTimeout(() => resolve({ kind: "timeout" }), time);
      try {
        $httpClient[method]({ policy: "DIRECT", timeout: Math.ceil(time / 1_000), ...options }, (error, response, body) => {
          clearTimeout(timer);
          const status = responseStatus(response);
          const location = String(headerValue(response?.headers, "location") || "");
          const pause = retryAfter(response?.headers);
          if (/google\.[^/]+\/sorry/i.test(location)) return resolve({ kind: "sorry", pause });
          if (status >= 300 && status < 400) return resolve({ kind: "redirect", pause });
          if (status === 429 || status === 403 || (status === 200 && /^\s*</.test(body || ""))) return resolve({ kind: "blocked", pause });
          if (status === 503 && pause) return resolve({ kind: "blocked", pause });
          if (error) return resolve({ kind: /time[\s-]*out|timed[\s-]*out/i.test(String(error)) ? "timeout" : "network" });
          if (status === 413 || status === 414) return resolve({ kind: "size" });
          if ([405, 415, 501].includes(status)) return resolve({ kind: "method" });
          if ([408, 500, 502, 503, 504].includes(status)) return resolve({ kind: "server" });
          if (status !== 200) return resolve({ kind: "http" });
          resolve(extractTranslations(body, items, parsing));
        });
      } catch (_) {
        clearTimeout(timer);
        resolve({ kind: "network" });
      }
    });
  }

  async function eachConcurrent(items, limit, active, visit) {
    let index = 0;
    async function worker() {
      while (index < items.length && active()) await visit(items[index++]);
    }
    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  }

  function splitBatch(items) {
    const middle = Math.ceil(items.length / 2);
    return [items.slice(0, middle), items.slice(middle)];
  }

  function useAllWorkers(batches) {
    while (batches.length < LONG_WORKERS) {
      let largest = 0;
      for (let i = 1; i < batches.length; i++) {
        if (batches[i].length > batches[largest].length) largest = i;
      }
      if (!batches[largest] || batches[largest].length < 2) break;
      batches.splice(largest, 1, ...splitBatch(batches[largest]));
    }
  }

  function recoverable(kind) {
    return ["timeout", "network", "server", "size", "parse", "markers", "empty", "partial", "unchanged"].includes(kind);
  }

  function isPlayablePartial(ready, total, translated, cues) {
    const missing = cues - translated;
    return missing > 0 && missing <= SINGLE_CUE_LIMIT &&
      ready / total >= PLAYABLE_COVERAGE && translated / cues >= PLAYABLE_COVERAGE;
  }

  function runLongJobs(batches, { active, translate, accept, url, deadline, counts }) {
    const queue = batches.map(items => ({ items, method: "post", depth: 0, lastTry: false }));
    let running = 0;
    let runningGets = 0;
    return new Promise(resolve => {
      function launch() {
        while (running < LONG_WORKERS && queue.length && active() && deadline - Date.now() >= 500) {
          const index = queue.findIndex(job => job.method === "post" ? counts.post < LONG_POST_LIMIT :
            counts.get < LONG_GET_LIMIT && runningGets < LONG_GET_WORKERS);
          if (index < 0) break;
          const [job] = queue.splice(index, 1);
          const missing = job.items.filter(item => !translate.has(item.text));
          if (!missing.length) continue;
          run(job, missing);
        }
        if (!running) resolve();
      }

      async function run(job, items) {
        running++;
        const post = job.method === "post";
        if (!post) runningGets++;
        counts[job.method]++;
        try {
          const query = "q=" + encodeURIComponent(markTranslation(items));
          const options = post ? { url, headers: { "Content-Type": "application/x-www-form-urlencoded; charset=utf-8" }, body: query }
            : { url: url + "&" + query };
          const outcome = await googleRequest(job.method, options, items, deadline, { strict: true });
          accept(outcome);
          if (!active() || outcome.kind === "ok" || !post) return;

          const pending = items.filter(item => !translate.has(item.text));
          if (!pending.length) return;
          if (outcome.kind === "method") {
            const parts = batchBySize(pending, 5_000, LONG_GET_LIMIT);
            queue.unshift(...parts.map(part => ({ items: part, method: "get" })));
          } else if (recoverable(outcome.kind)) {
            if (pending.length > 1 && job.depth < 2) {
              counts.splits++;
              queue.unshift(...splitBatch(pending).map(part => ({ ...job, items: part, depth: job.depth + 1 })));
            } else if (pending.length === 1 && !job.lastTry && !["size", "markers"].includes(outcome.kind)) {
              counts.retries++;
              queue.push({ ...job, items: pending, lastTry: true });
            }
          }
        } catch (_) {
          accept({ kind: "network" });
        } finally {
          if (!post) runningGets--;
          running--;
          launch();
        }
      }

      launch();
    });
  }

  function progressResponse(ready, total, paused, tag = "preparing", simplified = false) {
    const hint = paused ? "翻譯服務暫時限流，請稍後再開同一影片。" : "請徹底退出 YouTube，再開同一影片繼續補齊。";
    const progress = total ? ` ${ready}/${total}` : "";
    const status = simplified ? "簡體字幕準備中" : "繁中字幕準備中";
    const text = `${status}${progress}\n${hint}`;
    const message = escapeText(simplified ? simplifyText(text) : text);
    const body = `<timedtext format="3"><head></head><body><p t="0" d="6500"><s ac="0">${message}</s></p></body></timedtext>`;
    return sourceResponse({ status: 200, headers: {} }, body, tag);
  }

  function sourceResponse(source, body = source.body, tag) {
    const headers = Object.fromEntries(Object.entries(source.headers).filter(([key]) =>
      !/^(?:content-length|content-encoding|transfer-encoding|connection|set-cookie|etag|digest|last-modified|cache-control)$/i.test(key) &&
      !(tag && /^content-type$/i.test(key)) && !key.startsWith(":")));
    headers["Cache-Control"] = "no-store";
    if (tag) {
      headers["Content-Type"] = "text/xml; charset=utf-8";
      headers["X-YT-Surge-Flow"] = tag;
    }
    return { response: { status: source.status, headers, body } };
  }

  function diagnosticText(failures) {
    const reasons = [
      ["sorry", "Google 翻译请求进入 Sorry 页面"], ["redirect", "Google 翻译请求被重定向"],
      ["blocked", "Google 翻译服务限制了此请求"], ["timeout", "Google 翻译请求超时"],
      ["network", "Google 翻译连接失败"], ["http", "Google 翻译返回 HTTP 错误"],
      ["parse", "Google 翻译响应解析失败"], ["markers", "译文缺少字幕编号"], ["empty", "Google 翻译返回空结果"]
    ];
    return "[YT Surge Flow] " + (reasons.find(([key]) => failures.has(key))?.[1] || "暂时未取得译文");
  }

  async function onSourceResponse(request, intent, source) {
    const { key, state } = intent;
    const started = Date.now();
    const options = readOptions(state.target);
    const { simplified } = options;
    const sameLanguage = state.source.split("-")[0].toLowerCase() === state.target.split("-")[0].toLowerCase();
    const track = (!sameLanguage || simplified) && source.status === 200 ? parseTrack(source.body, request, sameLanguage) : null;
    if (!track?.cues.length) {
      return finishIntent(intent, simplified ? progressResponse(undefined, undefined, false, "prepare_error", true) : sourceResponse(source));
    }

    const longTrack = source.body.length >= 240_000 || track.cues.length >= 900 ||
      /chunked/i.test(headerValue(source.headers, "Transfer-Encoding") || "");
    const budget = longTrack ? 7_000 : 7_500;
    const deadline = started + budget;
    const fullTrackRequired = (longTrack || simplified) && options.mode === "single";
    if (sameLanguage) {
      const total = [...track.paragraphs.values()].filter(p => p.items.length).length;
      const translations = new Map(track.cues.map(cue => [cue.text, cue.text]));
      const body = render(track, translations, options, "");
      const tag = `translated; long=${Number(longTrack)}; cues=${total}/${total}`;
      log(`result=translated ready=${total}/${total} post=0 get=0 output=hans`);
      return finishIntent(intent, sourceResponse(source, body, tag),
        { full: true, ready: total, total, options, long: Number(longTrack), fromSource: true });
    }
    const cache = captionCache(request, state);
    const records = cacheTracks(cache);
    const previous = records.find(record => record.track === cache.track);
    const saved = cacheEntries(cache, records);
    const fingerprints = new Map();
    const translations = new Map();
    const items = [];
    for (const cue of track.cues) {
      if (fingerprints.has(cue.text)) continue;
      const hash = fingerprint(cue.text);
      fingerprints.set(cue.text, hash);
      if (saved.has(hash)) translations.set(cue.text, saved.get(hash));
      else items.push({ id: items.length + 1, text: cue.text });
    }

    const cached = track.cues.filter(cue => translations.has(cue.text)).length;
    const maxPostSize = longTrack ? 16_000 : 12_000;
    const postSize = longTrack ? Math.min(maxPostSize, Math.max(2_000, Number(previous?.postSize) || maxPostSize)) : maxPostSize;
    const batches = simplified && items.length <= SINGLE_CUE_LIMIT ? [] : batchBySize(items, postSize, 24);
    if (longTrack && cached) useAllWorkers(batches);
    const url = GOOGLE + "&sl=" + encodeURIComponent(translationLanguage(state.source)) + "&tl=" + encodeURIComponent(translationLanguage(state.target));
    const failures = new Set();
    const counts = { post: 0, get: 0, splits: 0, retries: 0 };
    const storedPause = readStore(GOOGLE_PAUSE_KEY)?.until;
    let pauseUntil = Number.isFinite(storedPause) ? storedPause : 0;
    let blocked = pauseUntil > Date.now();
    if (blocked) failures.add("blocked");
    let finished = false;
    const active = () => {
      if (finished || blocked || Date.now() >= deadline || !ownsIntent(intent)) return false;
      const sharedPause = readStore(GOOGLE_PAUSE_KEY)?.until;
      if (!Number.isFinite(sharedPause) || sharedPause <= Date.now()) return true;
      pauseUntil = sharedPause;
      blocked = true;
      failures.add("blocked");
      return false;
    };

    function accept(outcome) {
      if (finished) return;
      if (outcome.result) {
        for (const [text, translated] of outcome.result) translations.set(text, translated);
      }
      if (outcome.kind !== "ok") failures.add(outcome.kind);
      if (["sorry", "redirect", "blocked"].includes(outcome.kind)) {
        blocked = true;
        const current = readStore(GOOGLE_PAUSE_KEY)?.until;
        pauseUntil = Math.max(pauseUntil, Number.isFinite(current) ? current : 0, outcome.pause || Date.now() + DEFAULT_GOOGLE_PAUSE_MS);
        writeStore(GOOGLE_PAUSE_KEY, { until: pauseUntil });
      }
    }

    const timer = setTimeout(() => finish(true), Math.max(0, deadline - Date.now()));
    function finish(timedOut) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (!ownsIntent(intent)) return pendingReply(undefined, simplified);
      if (timedOut) failures.add("timeout");
      const translated = track.cues.filter(cue => translations.has(cue.text)).length;
      const missing = track.cues.length - translated;
      const paragraphs = [...track.paragraphs.values()].filter(paragraph => paragraph.items.length);
      const ready = paragraphs.filter(paragraph => paragraph.items.every(item => translations.has(item.text))).length;
      const playablePartial = simplified && isPlayablePartial(ready, paragraphs.length, translated, track.cues.length);
      const added = translated - cached;
      const retrySmaller = longTrack && !!missing && !blocked && (failures.has("size") ||
        (added === 0 && [...failures].some(recoverable)));
      const nextSize = retrySmaller ? Math.max(2_000, Math.floor(postSize / 2)) : postSize;
      const savedNew = (added > 0 || nextSize !== postSize) && saveCache(cache, translations, fingerprints, longTrack ? nextSize : undefined);
      if (!longTrack && savedNew && missing && !playablePartial && state.reloads < 3 && Date.now() - state.started < RELOAD_TTL) {
        const reloads = state.reloads + 1;
        if (writeStore(key, { ...state, phase: "redirect", reloads, owner: undefined })) {
          log(`result=reload attempt=${reloads} translated=${translated} total=${track.cues.length}`);
          return complete({ response: redirect(redirectUrl(request.clean, state.token)) });
        }
      }
      const paused = Math.max(0, Math.ceil((pauseUntil - Date.now()) / 1000));
      const diagnostic = translated === 0 && options.diagnostics && failures.size ? diagnosticText(failures) : "";
      const result = !missing ? "translated" : fullTrackRequired && !playablePartial ? "preparing" :
        diagnostic ? "diagnostic" : translated ? "partial" : "source";
      log(`result=${result} long=${Number(longTrack)} cues=${track.cues.length} cached=${cached} translated=${translated} ` +
        `missing=${missing} ready=${ready}/${paragraphs.length} post=${counts.post} get=${counts.get} ` +
        `splits=${counts.splits} retries=${counts.retries} pause_s=${paused}` + (simplified ? " output=hans" : "") +
        (simplified && missing && failures.size ? ` failures=${[...failures].join(",")}` : ""));
      if (result === "source") return finishIntent(intent, sourceResponse(source));
      const tag = `${result}; long=${Number(longTrack)}; cues=${ready}/${paragraphs.length}`;
      if (result === "preparing") {
        return finishIntent(intent, progressResponse(ready, paragraphs.length, paused, tag, simplified));
      }
      try {
        finishIntent(intent, sourceResponse(source, render(track, translations, options, diagnostic), tag),
          { full: result === "translated", playablePartial, ready, total: paragraphs.length, options, long: Number(longTrack) });
      } catch (_) {
        finishIntent(intent, fullTrackRequired ? progressResponse(0, paragraphs.length, paused, "prepare_error", simplified) : sourceResponse(source));
      }
    }

    if (longTrack) {
      await runLongJobs(batches, { active, translate: translations, accept, url, deadline, counts });
    } else {
      await eachConcurrent(batches, 4, active, async batch => {
        counts.post++;
        const post = await googleRequest("post", {
          url, headers: { "Content-Type": "application/x-www-form-urlencoded; charset=utf-8" },
          body: "q=" + encodeURIComponent(markTranslation(batch))
        }, batch, deadline, { strict: simplified });
        accept(post);
        if (!active() || post.result) return;
        const parts = batchBySize(batch, 5_000, 8);
        await eachConcurrent(parts, 2, active, async part => {
          counts.get++;
          accept(await googleRequest("get", { url: url + "&q=" + encodeURIComponent(markTranslation(part)) }, part, deadline,
            { strict: simplified }));
        });
      });
    }
    if (simplified && active()) {
      const pending = items.filter(item => !translations.has(item.text));
      if (pending.length <= SINGLE_CUE_LIMIT) {
        await eachConcurrent(pending, LONG_GET_WORKERS, active, async item => {
          let query;
          try {
            query = "q=" + encodeURIComponent(item.text);
          } catch (_) {
            failures.add("parse");
            return;
          }
          if (query.length > maxPostSize) {
            failures.add("size");
            return;
          }
          const parsing = { unmarked: true };
          if (counts.post < LONG_POST_LIMIT) {
            counts.post++;
            const outcome = await googleRequest("post", {
              url, headers: { "Content-Type": "application/x-www-form-urlencoded; charset=utf-8" }, body: query
            }, [item], deadline, parsing);
            accept(outcome);
            if (!recoverable(outcome.kind) && outcome.kind !== "method") return;
          }
          if (!active() || counts.get >= LONG_GET_LIMIT || query.length > 5_000) return;
          counts.get++;
          accept(await googleRequest("get", { url: url + "&" + query }, [item], deadline, parsing));
        });
      }
    }
    finish(false);
  }

  const marked = typeof $request !== "undefined" && /[?&]__sryt=/.test($request?.url || "");
  try {
    const request = parseRequest($request);
    if (!request) return marked ? rejectReplay() : complete({});
    onRequest(request).catch(() => {
      if (request.token === undefined) return complete({});
      const intent = readIntent(request.token, request.clean);
      return intent ? pendingReply(undefined, simplifiedTarget(intent.state.target)) : rejectReplay();
    });
  } catch (_) {
    if (marked) rejectReplay();
    else complete({});
  }
})();
