/* Shadowrocket 2.1.3. Bounded automatic continuation for srv3 captions. */
(function () {
  "use strict";

  const PARAM = "__sryt";
  const SLOT_COUNT = 32;
  const INTENT_TTL = 120_000;
  const RELOAD_TTL = 60_000;
  const MAX_ROUNDS = 4;
  const CHAIN_TTL = 14_000;
  const CHAIN_POST_LIMIT = 48;
  const CHAIN_GET_LIMIT = 16;
  const REPLAY_TTL = 30_000;
  const INLINE_REPLAY_LIMIT = 4_096;
  const COMPLETE_REPLAY_KEY = "yt-sr-auto-replay-201";
  const YOUTUBE_PAUSE_KEY = "yt-sr-hybrid-yt-pause-2";
  const PROBE_ACCEPT = "text/xml, application/xml;q=0.9, */*;q=0.5";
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
  // The iPad player abandons a caption request after about 9 s.
  const RUN_LIMIT = 7_800;
  const POLL_MS = 250;
  // Longer than any run can own a marker. Afterwards its script was killed.
  const WORK_LEASE = 9_000;
  const RUN_STARTED = Date.now();
  const MICROSOFT = "https://edge.microsoft.com/translate/translatetext?isEnterpriseClient=false";
  const MICROSOFT_PAUSE_KEY = "yt-sr-auto-ms-pause-1";
  const MICROSOFT_BATCH_CHARS = 6_000;
  const MICROSOFT_BATCH_ITEMS = 150;
  const MICROSOFT_POST_LIMIT = 36;
  const MICROSOFT_WORKERS = 6;
  const SLOW_REPEAT_LIMIT = 2;
  const SINGLE_CUE_LIMIT = 3;
  const INDIVIDUAL_LIMIT = 8;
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
    console.log("[YT Auto 2.1.3] " + text);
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
    let position, encodedTarget;
    for (const part of url[2].split("&")) {
      const equalsAt = part.indexOf("=");
      const key = equalsAt < 0 ? part : part.slice(0, equalsAt);
      if (key === "tlang") {
        position = clean.length;
        encodedTarget = part.slice(equalsAt + 1);
      }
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
      token: fields.get(PARAM), video: fields.get("v"), asr: fields.get("kind") === "asr",
      position, encodedTarget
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
    return "yt-sr-auto-intent-201-" + slot;
  }

  function readIntent(token, clean) {
    const match = /^(\d{1,2})\.[a-z0-9]{12,36}$/.exec(token || "");
    if (!match || Number(match[1]) >= SLOT_COUNT) return null;
    const key = slotKey(Number(match[1]));
    const state = readStore(key);
    if (!state || (state.token !== token && !state.prior?.includes(token)) ||
        state.renderProfile !== renderProfile || !(state.expires > Date.now()) ||
        state.sourceKey !== fingerprint(clean)) return null;
    return { key, state };
  }

  function ownsIntent({ key, state }) {
    const current = readStore(key);
    return current?.token === state.token && current.owner === state.owner && current.phase === state.phase && current.expires > Date.now();
  }

  function leaseExpired({ state }) {
    return ["working", "replaying"].includes(state.phase) && !(state.workingUntil > Date.now());
  }

  function claimIntent({ key, state }, phase, changes = {}) {
    const current = readStore(key);
    if (current?.token !== state.token || current.phase !== state.phase || current.owner !== state.owner ||
        !(current.expires > Date.now())) return null;
    const claimed = { key, state: { ...current, ...changes, phase, workingUntil: Date.now() + WORK_LEASE, owner: Math.random().toString(36).slice(2) } };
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
        sourceKey: fingerprint(request.clean), source: request.source, target: request.target, renderProfile,
        position: request.position, encodedTarget: request.encodedTarget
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

  // A chain owns one slot. Only the latest marker can claim work. Retries of
  // previous hops go to that marker, or directly replay the final response.
  function scheduleNext(intent, checkpoint) {
    const { key, state } = intent;
    const reloads = state.reloads + 1;
    const token = state.token.split(".")[0] + "." + Date.now().toString(36) +
      Math.random().toString(36).slice(2, 13) + Math.random().toString(36).slice(2, 9) + reloads;
    const prior = [...(state.prior || []), state.token];
    const next = { ...state, token, prior, reloads, checkpoint, phase: "redirect", owner: undefined };
    if (!ownsIntent(intent) || prior.includes(token) || !writeStore(key, next)) return null;
    const stored = readStore(key);
    return stored?.token === token && stored.phase === "redirect" ? token : null;
  }

  function stopChain(intent, reason, paused = false) {
    const { checkpoint, reloads } = intent.state;
    const { ready, total } = checkpoint;
    log(`result=preparing round=${reloads + 1} stop=${reason} ready=${ready}/${total}`);
    return finishIntent(intent, progressResponse(ready, total, paused, "preparing", true));
  }

  function headerValue(headers, name) {
    const key = Object.keys(headers || {}).find(key => key.toLowerCase() === name.toLowerCase());
    return key && headers[key];
  }

  function fetchSource(url, official = false) {
    const headers = { "Accept-Encoding": "identity" };
    for (const [key, value] of Object.entries($request.headers || {})) {
      if (["user-agent", "accept", "accept-language", "origin"].includes(key.toLowerCase())) headers[key] = value;
    }

    if (official) {
      for (const name of Object.keys(headers)) if (name.toLowerCase() === "accept") delete headers[name];
      headers.Accept = PROBE_ACCEPT;
    }
    const timeout = official ? 2 : 3;
    return new Promise(resolve => {
      const timer = setTimeout(() => resolve({ status: 504, headers: {}, body: "" }), timeout * 1000);
      try {
        $httpClient.get({ url, headers, policy: "DIRECT", timeout }, (error, response, body) => {
          clearTimeout(timer);
          const status = responseStatus(response);
          resolve({ status: status && (!error || status >= 400) ? status : 502, headers: response?.headers || {}, body: typeof body === "string" ? body : "" });
        });
      } catch (_) {
        clearTimeout(timer);
        resolve({ status: 502, headers: {}, body: "" });
      }
    });
  }

  // Reinsert the original encoded field at its original position. Never persist
  // the signed URL. A short lease bounds nested probes even if headers are lost.
  async function fetchOfficial(request, state) {
    const skip = reason => ({ status: 0, reason });
    if (!simplifiedTarget(state.target) || /^zh(?:-|$)/i.test(state.source)) return skip("off");
    if (state.reloads) return skip("reload");
    if (readStore(YOUTUBE_PAUSE_KEY)?.until > Date.now()) return skip("paused");
    const key = "yt-sr-hybrid-lease-" + (parseInt(state.sourceKey.slice(-1), 36) % 16);
    if (readStore(key)?.until > Date.now()) return skip("busy");
    const split = request.clean.indexOf("?") + 1;
    const parts = request.clean.slice(split).split("&");
    if (!Number.isInteger(state.position) || state.position < 0 || state.position > parts.length ||
        !/^[a-z0-9%-]+$/i.test(state.encodedTarget) || decodeURIComponent(state.encodedTarget) !== state.target) return skip("invalid");
    parts.splice(state.position, 0, "tlang=" + state.encodedTarget);
    if (!writeStore(key, { until: Date.now() + 2500, token: state.token })) return skip("busy");
    try {
      const result = await fetchSource(request.clean.slice(0, split) + parts.join("&"), true);
      const retry = retryAfter(result.headers);
      if (result.status === 429 || result.status === 403 || (result.status === 503 && retry)) {
        const until = Math.max(Number(readStore(YOUTUBE_PAUSE_KEY)?.until) || 0, retry || Date.now() + 60000);
        writeStore(YOUTUBE_PAUSE_KEY, { until });
      }
      return result;
    } finally {
      if (readStore(key)?.token === state.token) writeStore(key, {});
    }
  }

  async function fetchPair(request, state) {
    const started = Date.now();
    const timed = result => ({ ...result, elapsed: Date.now() - started });
    const original = fetchSource(request.clean).then(result =>
      // One quick retry for a transient failure. Never retry a refusal or limit.
      result.status >= 500 && !retryAfter(result.headers) ? fetchSource(request.clean) : result).then(timed);
    const probe = fetchOfficial(request, state).catch(() => ({ status: 502 })).then(timed);
    const source = await original;
    // Start fallback promptly even if the translation endpoint hangs.
    const wait = Math.min(2000 - (Date.now() - started), Math.max(450, 1200 - (Date.now() - started)));
    let timer;
    const official = await Promise.race([probe, new Promise(resolve => {
      timer = setTimeout(() => resolve(timed({ status: 504, reason: "timeout" })), Math.max(0, wait));
    })]);
    clearTimeout(timer);
    return { source, official };
  }

  function rejectReplay() {
    log("replay=rejected");
    return complete({ response: { status: 410, headers: REDIRECT_HEADERS, body: "" } });
  }

  async function onRequest(request) {
    if (request.token !== undefined) {
      let saved = readIntent(request.token, request.clean);
      // The player retried while the first request is still working. Wait for
      // that result: a progress placeholder would become the final captions.
      while (saved && request.target === undefined && simplifiedTarget(saved.state.target) &&
          ["working", "replaying"].includes(saved.state.phase) && !leaseExpired(saved) && Date.now() - RUN_STARTED < RUN_LIMIT) {
        await new Promise(resolve => setTimeout(resolve, POLL_MS));
        saved = readIntent(request.token, request.clean);
      }
      if (!saved || request.target !== undefined) return rejectReplay();
      const abandoned = saved.state.phase === "working" && leaseExpired(saved);
      if (abandoned) log("replay=takeover");
      if (saved.state.phase !== "redirect" && !abandoned) return replayIntent(request, saved);
      const simplified = simplifiedTarget(saved.state.target);
      if (saved.state.token !== request.token) {
        log(`replay=forward next=${saved.state.reloads + 1}`);
        return complete({ response: redirect(redirectUrl(request.clean, saved.state.token)) });
      }
      const intent = claimIntent(saved, "working");
      if (!intent) return pendingReply(undefined, simplified);
      const { state } = intent;
      if (simplified) log(`round=${state.reloads + 1} start=1 previous=${state.checkpoint?.translated || 0}`);
      const { source, official } = await fetchPair(request, intent.state);
      if (!ownsIntent(intent)) return pendingReply(undefined, simplified);
      const pause = Math.max(0, Math.ceil(((readStore(YOUTUBE_PAUSE_KEY)?.until || 0) - Date.now()) / 1000));
      log(`source=${source.status} official=${official.status} probe=${official.reason || "sent"} yt_pause_s=${pause} ` +
        `source_ms=${source.elapsed} official_ms=${official.elapsed}`);
      try {
        await onSourceResponse(request, intent, source, official);
      } catch (_) {
        if (state.checkpoint) return stopChain(intent, "prepare_error");
        log("result=prepare_error");
        finishIntent(intent, progressResponse(undefined, undefined, false, "prepare_error", simplified));
      }
      return;
    }
    if (!request.target) return complete({});
    if (headerValue($request.headers, "accept") === PROBE_ACCEPT) return complete({});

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
    const receipt = state.receipt || state.checkpoint || {};
    if (state.phase !== "finished" && !(state.phase === "replaying" && leaseExpired(intent))) return pendingReply(receipt, simplified);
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
      if (track?.cues.length && (!receipt.stamp || receipt.stamp === trackStamp(track))) {
        const saved = receipt.fromSource ? null : combinedCache(captionCache(request, state));
        if (receipt.options.simplified && saved) alignOfficial(track, null, saved);
        const translations = new Map();
        for (const cue of track.cues) {
          if (translations.has(cue.text)) continue;
          const value = receipt.fromSource ? cue.text : cue.local || checkedCache(cue.text, saved, receipt.options.simplified);
          if (value) translations.set(cue.text, value);
        }
        const paragraphs = [...track.paragraphs.values()].filter(paragraph => paragraph.items.length);
        const ready = paragraphs.filter(p => p.items.every(item => translations.has(item.text))).length;
        const translated = track.cues.filter(cue => translations.has(cue.text)).length;
        const full = translated === track.cues.length;
        if (paragraphs.length === receipt.total && ready >= receipt.ready && (full || receipt.playablePartial)) {
          log(full ? "replay=complete_cache" : "replay=partial_cache");
          const tag = `${full ? "translated" : "partial"}; long=${receipt.long}; cues=${ready}/${paragraphs.length}`;
          const summary = { ...receipt, full, playablePartial: !full, ready };
          return finishIntent(claimed, sourceResponse(source, render(track, translations, receipt.options, "", partialNotice(ready, paragraphs.length)), tag), summary);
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
    for (const item of items) item.original = item.text;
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
      paragraphs.set(match.index, { items, attrs: match[1], spacer: asr && attribute(match[1], "a") === "1" && !items.length });
      cues.push(...items);
    }
    if (asr) adjustAsrItems(cues);
    return { xml, regex, asr, paragraphs, cues };
  }

  function usableChinese(source, text) {
    if (typeof text !== "string" || !text.trim()) return false;
    // Japanese contains Han characters too. Reject an echo or a mostly
    // untranslated line, but allow a Japanese title inside a Chinese sentence.
    const kana = (text.match(/[\u3041-\u3096\u30a1-\u30fa]/g) || []).length;
    if (kana && (text.trim() === source.trim() || kana > (text.match(/[\u3400-\u9fff\uf900-\ufaff]/g) || []).length)) return false;
    // "还有 ich glaube das ist ...": a sentence that was only partly translated.
    if (/[\u3400-\u9fff\uf900-\ufaff]/.test(text)) return !/(?:^|[^\p{L}])\p{Ll}[\p{L}'’]*(?:\s+\p{Ll}[\p{L}'’]*){3}/u.test(text);
    // Numbers, punctuation and short names ("GPT-5", "iPhone 17 Pro") can
    // legitimately be identical in both languages.
    const plain = value => value.toLowerCase().replace(/[\s\p{P}]+/gu, "");
    if (!/\p{L}/u.test(source)) return text.trim() === source.trim() || (!!plain(source) && plain(text) === plain(source));
    const words = source.trim().split(/\s+/);
    return words.length <= 4 && words.every(word => /[\p{Lu}\d]/u.test(word)) && plain(text) === plain(source);
  }

  function timeRange(times) {
    return times.length ? Math.min(...times) + "-" + Math.max(...times) : "none";
  }

  function partialNotice(ready, total, paused = false) {
    return ready < total && ready / total < PLAYABLE_COVERAGE ? `〔已译 ${ready}/${total}，${paused ? "翻译限流，请稍后重开字幕" : "重开字幕可续译"}〕` : "";
  }

  function checkedCache(text, saved, simplified) {
    const value = saved.get(fingerprint(text));
    return !simplified || usableChinese(text, value) ? value : null;
  }

  // Re-fetch only the clean source on subsequent hops. Reject truncated or
  // changed content even when the video and number of paragraphs match.
  function trackStamp(track) {
    return fingerprint(JSON.stringify([...track.paragraphs.values()].filter(p => p.items.length).map(p =>
      [attribute(p.attrs, "t"), attribute(p.attrs, "d"), p.items.map(c => [c.t, c.d, c.text])])));
  }

  function timeIndex(track) {
    const map = new Map();
    for (const p of track.paragraphs.values()) {
      if (!p.items.length) continue;
      const start = attribute(p.attrs, "t");
      const length = attribute(p.attrs, "d");
      if (!/^\d+$/.test(start) || !/^\d+$/.test(length) ||
          !Number.isSafeInteger(+start) || !Number.isSafeInteger(+length) || +length < 1) continue;
      p.t = +start;
      p.d = +length;
      map.set(p.t, map.has(p.t) ? null : p);
    }
    return map;
  }

  // Match the original, unsplit <p> windows before ASR overlap correction.
  // An official phrase belongs to a particular time, not every repetition of
  // the same English text. Store it separately from text-only Google entries.
  function alignOfficial(track, candidate, saved) {
    const reference = timeIndex(track);
    const other = candidate ? timeIndex(candidate) : new Map();
    const paragraphs = [...track.paragraphs.values()].filter(p => p.items.length);
    const cues = [];
    let aligned = 0;
    for (let i = 0; i < paragraphs.length; i++) {
      const p = paragraphs[i];
      if (reference.get(p.t) === p) {
        const match = other.get(p.t);
        const original = p.items.map(item => item.text).join(" ");
        const key = "\0yt:" + p.t + "/" + p.d + "\0" + original;
        const proposed = match?.d === p.d ? match.items[0].text : null;
        const live = usableChinese(original, proposed);
        const local = live ? proposed : saved.get(fingerprint(key));
        if (usableChinese(original, local)) {
          const next = paragraphs[i + 1]?.t;
          const d = track.asr && next > p.t ? Math.min(p.d, next - p.t) : p.d;
          const attrs = d === p.d ? p.attrs : setAttributes(p.attrs, { d });
          p.items = [{ attrs, t: p.t, d, text: key, local, live }];
          if (live) aligned++;
        }
      }
      cues.push(...p.items);
    }
    track.cues = cues;
    return aligned;
  }

  function centered(tag, attrs) {
    const changes = { ws: { ju: 2 }, wp: { ap: 7, ah: 50, av: 100, rc: 2, cc: 80 }, w: { wp: 1, ws: 1 } };
    return attribute(attrs, "id") === "1" ? "<" + tag + setAttributes(attrs, changes[tag]) + "/>" : "<" + tag + attrs + "/>";
  }

  function render(track, translations, options, diagnostic, notice = "") {
    let body = track.xml[2].replace(track.regex, (original, attrs, inner, index) => {
      const match = track.paragraphs.get(index);
      if (!match || !match.items.length) return match?.spacer ? "" : original;
      const pieces = [];
      for (const item of match.items) {
        const translated = diagnostic || translations.get(item.text);
        // Never leave a silent hole: an untranslated line keeps its source text.
        if (!translated && !options.simplified) continue;
        let text = !translated ? item.original || item.text : options.simplified ? simplifyText(translated) : translated;
        if (notice) {
          text = notice + "\n" + text;
          notice = "";
        }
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
    const slot = parseInt(track.slice(-1), 36) % 4;
    return { track, key: "yt-sr-auto-cache-211-" + slot, slot, isolated: simplifiedTarget(intent.target) };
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

  function combinedCache(cache, records) {
    if (cache.isolated) return cacheEntries(cache, records);
    const entries = cacheEntries({ key: "yt-sr-flow-cache-1-" + cache.slot, track: cache.track });
    for (const [key, value] of cacheEntries({ key: "yt-sr-hybrid-cache-2-" + cache.slot, track: cache.track })) entries.set(key, value);
    for (const [key, value] of cacheEntries(cache, records)) entries.set(key, value);
    return entries;
  }

  function cacheConfirmed(cache, translations, fingerprints) {
    const stored = cacheEntries(cache);
    for (const [text, value] of translations) if (stored.get(fingerprints.get(text)) !== value) return false;
    return true;
  }

  function saveCache(cache, translations, fingerprints, postSize) {
    const records = cacheTracks(cache);
    const previousSize = records.find(record => record.track === cache.track)?.postSize;
    const lines = new Map();
    for (const [text, value] of translations) lines.set(fingerprints.get(text), value);
    for (const [key, value] of cacheEntries(cache, records)) if (!lines.has(key)) lines.set(key, value);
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

  function batchBySize(items, limit, maxBatches, excluded) {
    const batches = [];
    let batch = [];
    let size = 0;
    for (const item of items) {
      if (/[〔【［\[]\s*\d+\s*[〕】］\]]/.test(item.text)) {
        if (excluded) excluded.push(item);
        continue;
      }
      let length;
      try {
        length = encodeURIComponent(markTranslation([item])).length + 3;
      } catch (_) {
        continue;
      }
      if (length > limit) {
        if (excluded) excluded.push(item);
        continue;
      }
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
        if (/[a-z]/i.test(translated) && comparable(translated) === comparable(items[0].text) &&
            !usableChinese(items[0].text, translated)) {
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

  function backupRequest(method, options, time) {
    return new Promise(resolve => {
      const timer = setTimeout(() => resolve({ status: 0, kind: "timeout" }), time);
      try {
        $httpClient[method]({ policy: "DIRECT", timeout: Math.ceil(time / 1_000), ...options }, (error, response, body) => {
          clearTimeout(timer);
          const status = responseStatus(response);
          const kind = /time[\s-]*out|timed[\s-]*out/i.test(String(error)) ? "timeout" : "network";
          resolve(status && (!error || status >= 400) ? { status, headers: response?.headers, body } : { status: 0, kind });
        });
      } catch (_) {
        clearTimeout(timer);
        resolve({ status: 0, kind: "network" });
      }
    });
  }

  function pauseBackup(result) {
    writeStore(MICROSOFT_PAUSE_KEY, { until: retryAfter(result?.headers) || Date.now() + DEFAULT_GOOGLE_PAUSE_MS });
  }

  // Microsoft takes and returns JSON arrays, so alignment needs no markers.
  // Work backwards: Google fills the track from the start at the same time.
  async function runBackup({ pending, active, deadline, accept, counts }) {
    const time = () => Math.min(5_000, deadline - Date.now());
    if (readStore(MICROSOFT_PAUSE_KEY)?.until > Date.now()) {
      counts.backupFailures.add("paused");
      return;
    }
    if (!active() || time() < 500) return;
    const batches = [];
    let size = Infinity;
    for (const item of pending().reverse()) {
      const text = item.text.replace(/\s+/g, " ");
      if (text.length > MICROSOFT_BATCH_CHARS) continue;
      if (size + text.length > MICROSOFT_BATCH_CHARS || batches[batches.length - 1].length >= MICROSOFT_BATCH_ITEMS) {
        batches.push([]);
        size = 0;
      }
      batches[batches.length - 1].push({ text: item.text, sent: text });
      size += text.length;
    }
    let stopped = false;
    let repeating = 0;
    const answerTimes = [];
    const running = () => !stopped && active() && time() >= 500;
    await eachConcurrent(batches.slice(0, MICROSOFT_POST_LIMIT), MICROSOFT_WORKERS, running, async batch => {
      const missing = new Set(pending().map(item => item.text));
      const items = batch.filter(item => missing.has(item.text));
      if (!items.length) return;
      async function send() {
        counts.backup++;
        const sent = Date.now();
        const reply = await backupRequest("post", {
          url: MICROSOFT + "&to=zh-Hans",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify(items.map(item => item.sent))
        }, time());
        counts.backupTimes.push(Date.now() - sent);
        if (reply.status === 200) answerTimes.push(Date.now() - sent);
        else counts.backupFailures.add(reply.status ? "http_" + reply.status : reply.kind);
        return reply;
      }
      const limited = reply => [401, 403, 404, 410, 429].includes(reply.status) ||
        (reply.status >= 300 && reply.status < 400) || (reply.status === 503 && retryAfter(reply.headers));
      const failed = reply => !limited(reply) && (!reply.status || reply.status === 408 || reply.status >= 500);
      // One slow reply can hold up the whole track. Repeat a request that is
      // far slower than its peers, or that failed, and use the first good reply.
      // When every request is slow the network is, so few repeats run at a time.
      const result = await new Promise(resolve => {
        const started = Date.now();
        let sent = 0, answered = 0, repeated = false, slow = false, timer;
        function done(reply) {
          clearTimeout(timer);
          if (slow) repeating--;
          slow = false;
          resolve(reply);
        }
        function launch() {
          sent++;
          send().then(reply => {
            answered++;
            if (!failed(reply)) return done(reply);
            if (!repeated && running()) {
              repeated = true;
              launch();
            }
            if (answered === sent) done(reply);
          });
        }
        function watch() {
          if (repeated || !running()) return;
          const times = answerTimes.slice().sort((x, y) => x - y);
          const patience = times.length ? Math.max(1_500, times[times.length >> 1] * 2.5) : 3_000;
          if (Date.now() - started >= patience && repeating < SLOW_REPEAT_LIMIT) {
            repeated = slow = true;
            repeating++;
            return launch();
          }
          timer = setTimeout(watch, POLL_MS);
        }
        launch();
        timer = setTimeout(watch, POLL_MS);
      });
      if (result.status !== 200) {
        // Only a refusal or a limit pauses the service. Another error loses one batch.
        if (limited(result)) {
          stopped = true;
          pauseBackup(result);
        }
        return;
      }
      try {
        const rows = JSON.parse(result.body);
        if (!Array.isArray(rows) || rows.length !== items.length) throw new Error("rows");
        accept(new Map(rows.map((row, index) => [items[index].text, cleanText(String(row?.translations?.[0]?.text || ""))])));
      } catch (_) {
        // An invalid reply leaves these lines pending.
        counts.backupFailures.add("parse");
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

  function runLongJobs(batches, { active, translate, accept, url, deadline, counts, adaptive }) {
    const queue = batches.map(items => ({ items, method: "post", depth: 0, lastTry: false }));
    let running = 0;
    let runningGets = 0;
    let successfulLatency = 0;
    return new Promise(resolve => {
      function launch() {
        while (running < LONG_WORKERS && queue.length && active() && deadline - Date.now() >= 500) {
          const index = queue.findIndex(job => job.method === "post" ? counts.post < counts.maxPost :
            counts.get < counts.maxGet && runningGets < LONG_GET_WORKERS);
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
          const sent = Date.now();
          // Only reserve a recovery window if there is time for two normal
          // calls. First-wave and split jobs retain the original timeout.
          const reserve = Math.ceil(successfulLatency * 1.10) + 100;
          const canRecover = adaptive && post && job.depth === 0 && items.length > 1 &&
            successfulLatency > 0 && deadline - sent >= 2 * reserve;
          const due = canRecover ? deadline - reserve : deadline;
          const outcome = await googleRequest(job.method, options, items, due, { strict: true });
          counts.times.push(Date.now() - sent);
          if (post && outcome.kind === "ok") successfulLatency = Math.max(successfulLatency, Date.now() - sent);
          accept(outcome);
          if (!active() || !post) return;

          const pending = items.filter(item => !translate.has(item.text));
          if (!pending.length) return;
          // Google sometimes answers 200 with part of a batch still in English,
          // and repeats that for the same body. Smaller batches change the body.
          if (outcome.kind === "ok") outcome.kind = "unchanged";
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
    const hint = paused ? "翻譯服務暫時限流，請稍後再試。" :
      simplified ? "如未自動繼續，請關閉再開啟 CC。" : "請稍後重試。";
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
    return "[YT Auto] " + (reasons.find(([key]) => failures.has(key))?.[1] || "暂时未取得译文");
  }

  async function onSourceResponse(request, intent, source, official) {
    const { key, state } = intent;
    const started = Date.now();
    const options = readOptions(state.target);
    const { simplified } = options;
    const previousRound = state.checkpoint;
    const round = state.reloads + 1;
    const sameLanguage = state.source.split("-")[0].toLowerCase() === state.target.split("-")[0].toLowerCase();
    const track = (!sameLanguage || simplified) && source.status === 200 ? parseTrack(source.body, request, sameLanguage) : null;
    if (!track?.cues.length) {
      if (previousRound) return stopChain(intent, "source_unavailable");
      log("result=source_unavailable cues=0");
      return finishIntent(intent, simplified ? progressResponse(undefined, undefined, false, "prepare_error", true) : sourceResponse(source));
    }

    const longTrack = source.body.length >= 240_000 || track.cues.length >= 900 ||
      /chunked/i.test(headerValue(source.headers, "Transfer-Encoding") || "");
    const budget = longTrack ? 7_000 : 7_500;
    const deadline = simplified ? Math.min(started + budget, RUN_STARTED + RUN_LIMIT) : started + budget;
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
    const stamp = simplified ? trackStamp(track) : undefined;
    // Entries are keyed by their text, so they stay valid for the current track.
    // Show what matches it, but do not keep the player on this chain.
    let chainStop = previousRound && stamp !== previousRound.stamp ? "source_changed" : "";
    const cache = captionCache(request, state);
    const records = cacheTracks(cache);
    const previous = records.find(record => record.track === cache.track);
    const saved = combinedCache(cache, records);
    let candidate = null;
    if (simplified && official.status === 200) {
      try { candidate = parseTrack(official.body, request, true); } catch (_) { candidate = null; }
    }
    const aligned = simplified ? alignOfficial(track, candidate, saved) : 0;
    if (simplified) {
      const reason = official.status !== 200 ? "unavailable" : !official.body?.trim() ? "empty" :
        !candidate ? "parse" : !candidate.cues.length ? "empty" : !aligned ? "no_match" : "matched";
      log(`official_cues=${candidate?.cues.length || 0} aligned=${aligned} check=${reason}`);
    }
    const fingerprints = new Map();
    const translations = new Map();
    const items = [];
    for (const cue of track.cues) {
      if (fingerprints.has(cue.text)) continue;
      const hash = fingerprint(cue.text);
      fingerprints.set(cue.text, hash);
      const value = cue.local || saved.get(hash);
      if (value && (!simplified || cue.local || usableChinese(cue.text, value))) translations.set(cue.text, value);
      else items.push({ id: items.length + 1, text: cue.text });
    }

    const cached = track.cues.filter(cue => translations.has(cue.text)).length - aligned;
    if (previousRound && (cached < previousRound.translated || track.cues.length !== previousRound.cues)) {
      chainStop = chainStop || "cache_changed";
    }
    const maxPostSize = longTrack ? 16_000 : 12_000;
    const postSize = longTrack ? Math.min(maxPostSize, Math.max(2_000, Number(previous?.postSize) || maxPostSize)) : maxPostSize;
    const excluded = [];
    const batches = simplified && items.length <= SINGLE_CUE_LIMIT ? [] : batchBySize(items, postSize, LONG_POST_LIMIT, excluded);
    if ((longTrack && cached && !simplified) || (simplified && batches.length > 1)) useAllWorkers(batches);
    // A track's lang label can be wrong: a German line sent as English comes
    // back untranslated. Let both services detect the language themselves.
    const url = GOOGLE + "&sl=" + (simplified ? "auto" : encodeURIComponent(translationLanguage(state.source))) + "&tl=" + encodeURIComponent(simplified ? "zh-CN" : translationLanguage(state.target));
    const failures = new Set();
    const counts = {
      post: 0, get: 0, splits: 0, retries: 0, backup: 0, times: [], backupTimes: [], backupFailures: new Set(),
      maxPost: Math.min(LONG_POST_LIMIT, CHAIN_POST_LIMIT - (previousRound?.post || 0)),
      maxGet: Math.min(LONG_GET_LIMIT, CHAIN_GET_LIMIT - (previousRound?.get || 0))
    };
    const storedPause = readStore(GOOGLE_PAUSE_KEY)?.until;
    let pauseUntil = Number.isFinite(storedPause) ? storedPause : 0;
    let blocked = pauseUntil > Date.now();
    if (blocked) failures.add("blocked");
    let finished = false;
    const open = () => !finished && Date.now() < deadline && ownsIntent(intent);
    const pending = () => items.filter(item => !translations.has(item.text));
    const fromBackup = new Set();
    const active = () => {
      if (blocked || !open()) return false;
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
        for (const [text, translated] of outcome.result) {
          if (simplified && !usableChinese(text, translated)) {
            failures.add("unchanged");
            continue;
          }
          translations.set(text, translated);
        }
        if (simplified && !pending().length) return finish(false);
      }
      if (outcome.kind !== "ok") failures.add(outcome.kind);
      if (["sorry", "redirect", "blocked"].includes(outcome.kind)) {
        blocked = true;
        const current = readStore(GOOGLE_PAUSE_KEY)?.until;
        pauseUntil = Math.max(pauseUntil, Number.isFinite(current) ? current : 0, outcome.pause || Date.now() + DEFAULT_GOOGLE_PAUSE_MS);
        writeStore(GOOGLE_PAUSE_KEY, { until: pauseUntil });
      }
    }

    function acceptBackup(result) {
      if (finished) return;
      for (const [text, translated] of result) {
        if (translations.has(text)) continue;
        if (!usableChinese(text, translated)) {
          counts.backupFailures.add("unchanged");
          continue;
        }
        translations.set(text, translated);
        fromBackup.add(text);
      }
      if (!pending().length) finish(false);
    }

    let backup;
    function startBackup() {
      if (!simplified || !pending().length) return backup;
      if (!backup) backup = runBackup({
        pending, active: open, deadline, accept: acceptBackup, counts
      }).catch(() => {});
      return backup;
    }

    const timer = setTimeout(() => finish(true), Math.max(0, deadline - Date.now()));
    // Both services start at once from opposite ends of the track.
    startBackup();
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
      const nearlyComplete = simplified && isPlayablePartial(ready, paragraphs.length, translated, track.cues.length);
      // A source that changed mid-chain may be truncated: never call it complete.
      const uncertain = chainStop === "source_changed";
      const playablePartial = simplified && (missing > 0 || uncertain);
      const added = translated - cached - aligned;
      const backupFailures = counts.backupFailures.size ? " ms_failures=" + [...counts.backupFailures].join(",") : "";
      const backupAdded = track.cues.filter(cue => fromBackup.has(cue.text)).length;
      const retrySmaller = longTrack && !!missing && !blocked && (failures.has("size") ||
        (added === 0 && [...failures].some(recoverable)));
      const nextSize = retrySmaller ? Math.max(2_000, Math.floor(postSize / 2)) : postSize;
      const savedNew = (added > 0 || aligned > 0 || nextSize !== postSize) && saveCache(cache, translations, fingerprints, longTrack ? nextSize : undefined);
      if (playablePartial) {
        const totalPost = counts.post + (previousRound?.post || 0);
        const totalGet = counts.get + (previousRound?.get || 0);
        pauseUntil = Math.max(pauseUntil, Number(readStore(GOOGLE_PAUSE_KEY)?.until) || 0);
        // A nearly complete track is worth more now than after another round.
        let stop = chainStop ? chainStop : nearlyComplete ? "playable" :
          (blocked || pauseUntil > Date.now()) && !backupAdded ? "paused" :
          translated <= cached ? "no_progress" :
          round >= MAX_ROUNDS ? "round_limit" :
          Date.now() - state.started >= CHAIN_TTL - 3500 ? "time_limit" :
          totalPost >= CHAIN_POST_LIMIT || totalGet >= CHAIN_GET_LIMIT ? "request_limit" :
          !savedNew || !cacheConfirmed(cache, translations, fingerprints) ? "cache_unconfirmed" : "";
        if (!stop) {
          const next = scheduleNext(intent, {
            stamp, ready, total: paragraphs.length, translated, cues: track.cues.length,
            post: totalPost, get: totalGet
          });
          if (next) {
            log(`result=continue round=${round} next=${round + 1} ready=${ready}/${paragraphs.length} ` +
              `cached=${cached} aligned=${aligned} google=${added - backupAdded} microsoft=${backupAdded} missing=${missing} saved=1 ` +
              `post=${counts.post} get=${counts.get} google_ms=${timeRange(counts.times)} ` +
              `microsoft_ms=${timeRange(counts.backupTimes)} work_ms=${Date.now() - started}` +
              (failures.size ? ` failures=${[...failures].join(",")}` : "") + backupFailures);
            return complete({ response: redirect(redirectUrl(request.clean, next)) });
          }
          stop = "handoff_failed";
        }
        log(`round=${round} stop=${stop}`);
      }
      if (!simplified && !longTrack && savedNew && !blocked && missing && !playablePartial && state.reloads < 3 && Date.now() - state.started < RELOAD_TTL) {
        const reloads = state.reloads + 1;
        if (writeStore(key, { ...state, phase: "redirect", reloads, owner: undefined })) {
          log(`result=reload attempt=${reloads} translated=${translated} total=${track.cues.length}`);
          return complete({ response: redirect(redirectUrl(request.clean, state.token)) });
        }
      }
      const paused = Math.max(0, Math.ceil((pauseUntil - Date.now()) / 1000));
      const backupPaused = Math.max(0, Math.ceil(((Number(readStore(MICROSOFT_PAUSE_KEY)?.until) || 0) - Date.now()) / 1000));
      const diagnostic = !simplified && translated === 0 && options.diagnostics && failures.size ? diagnosticText(failures) : "";
      const result = !missing && !uncertain ? "translated" : fullTrackRequired && !playablePartial ? "preparing" :
        diagnostic ? "diagnostic" : translated || simplified ? "partial" : "source";
      const notice = playablePartial ? partialNotice(ready, uncertain ? Math.max(paragraphs.length, previousRound.total) : paragraphs.length, paused > 0 || backupPaused > 0) : "";
      let body;
      if (result !== "source" && result !== "preparing") {
        try {
          body = render(track, translations, options, diagnostic, notice);
        } catch (_) {
          log("result=render_error");
          return finishIntent(intent, fullTrackRequired ? progressResponse(0, paragraphs.length, paused, "prepare_error", simplified) : sourceResponse(source));
        }
      }
      log(`result=${result} long=${Number(longTrack)} cues=${track.cues.length} cached=${cached} translated=${translated} ` +
        `missing=${missing} ready=${ready}/${paragraphs.length} post=${counts.post} get=${counts.get} ` +
        `splits=${counts.splits} retries=${counts.retries} pause_s=${paused}` +
        ` work_ms=${Date.now() - started} round=${round}` +
        (simplified ? ` google_ms=${timeRange(counts.times)} microsoft_ms=${timeRange(counts.backupTimes)} ms_pause_s=${backupPaused}` : "") +
        (simplified ? ` output=hans aligned=${aligned} google=${added - backupAdded} microsoft=${backupAdded} ms_post=${counts.backup} isolated=${excluded.length} saved=${Number(savedNew)}` : "") +
        (simplified && failures.size ? ` failures=${[...failures].join(",")}` : "") + backupFailures);
      if (result === "source") return finishIntent(intent, sourceResponse(source));
      const tag = `${result}; long=${Number(longTrack)}; cues=${ready}/${paragraphs.length}`;
      if (result === "preparing") {
        return finishIntent(intent, progressResponse(ready, paragraphs.length, paused, tag, simplified));
      }
      return finishIntent(intent, sourceResponse(source, body, tag),
        { full: result === "translated", playablePartial, ready, total: paragraphs.length, options, long: Number(longTrack), stamp });
    }

    if (longTrack || simplified) {
      await runLongJobs(batches, { active, translate: translations, accept, url, deadline, counts, adaptive: simplified });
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
      const remaining = items.filter(item => !translations.has(item.text));
      const individual = remaining.length <= INDIVIDUAL_LIMIT ? remaining : excluded;
      if (individual.length) {
        await eachConcurrent(individual.slice(0, INDIVIDUAL_LIMIT), LONG_GET_WORKERS, active, async item => {
          if (translations.has(item.text)) return;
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
          if (counts.post < counts.maxPost) {
            counts.post++;
            const outcome = await googleRequest("post", {
              url, headers: { "Content-Type": "application/x-www-form-urlencoded; charset=utf-8" }, body: query
            }, [item], deadline, parsing);
            accept(outcome);
            if (!recoverable(outcome.kind) && outcome.kind !== "method") return;
          }
          if (!active() || counts.get >= counts.maxGet || query.length > 5_000) return;
          counts.get++;
          accept(await googleRequest("get", { url: url + "&" + query }, [item], deadline, parsing));
        });
      }
    }
    await startBackup();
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
