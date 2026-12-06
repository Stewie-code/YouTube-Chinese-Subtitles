const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const program = new vm.Script(fs.readFileSync(path.join(__dirname, '../timedtext-flow.js'), 'utf8'));
const hansProgram = new vm.Script(fs.readFileSync(path.join(__dirname, '../timedtext-flow-hans.js'), 'utf8'));
const clean = 'https://www.youtube.com/api/timedtext?v=NativeTest1&sig=a%2Fb+z&lang=en&format=srv3';

function nativeFixture(store = new Map(), executable = program) {
  let clock = 1_000_000;
  async function run(url, handler, argument = 'mode=single&debug=off') {
    const calls = [];
    const logs = [];
    const completed = [];
    const errors = [];
    const tasks = new Map();
    let now = 0;
    let id = 0;
    let finishedAt = -1;

    function schedule(callback, delay = 0) {
      tasks.set(++id, { callback, at: now + delay });
      return id;
    }

    function send(method) {
      return (options, callback) => {
        calls.push({ method, ...options });
        try {
          const result = handler(calls.at(-1), now);
          if (result) schedule(() => callback(null, result, result.body), result.delay);
        } catch (error) {
          errors.push(error);
          schedule(() => callback(error));
        }
      };
    }

    executable.runInNewContext({
      $request: { url, method: 'GET', headers: { 'User-Agent': 'Native fixture', Authorization: 'fixture-only', Cookie: 'test=fixture' } },
      $argument: argument,
      $persistentStore: { read: key => store.get(key) ?? null, write: (value, key) => { store.set(key, value); return true; } },
      $httpClient: { get: send('get'), post: send('post') },
      $done(output) { completed.push(JSON.parse(JSON.stringify(output))); finishedAt = now; },
      console: { log(text) { logs.push(text); } },
      Date: class extends Date { static now() { return clock + now; } },
      setTimeout: schedule,
      clearTimeout: timer => tasks.delete(timer)
    });
    for (;;) {
      await new Promise(resolve => setImmediate(resolve));
      if (!tasks.size) break;
      const [key, task] = [...tasks].sort(([, a], [, b]) => a.at - b.at)[0];
      tasks.delete(key);
      now = task.at;
      task.callback();
    }
    if (errors.length) throw errors[0];
    assert.equal(completed.length, 1);
    return { output: completed[0], calls, logs, finishedAt };
  }
  run.advance = ms => { clock += ms; };
  return run;
}

function srt(count, seconds, asr = false) {
  const step = Math.floor(seconds * 1000 / count);
  const parts = Array.from({ length: count }, (_, index) => {
    const time = index * step;
    const text = `<s>English cue ${index + 1}</s><s t="300"> with a sample line.</s>`;
    const content = asr ? text : `English cue ${index + 1} with a sample line.`;
    return (asr ? `<p t="${time}" w="1" a="1"/>` : '') +
      `<p t="${time}" d="${step + 120}" w="1">${content}</p>`;
  });
  return '<?xml version="1.0"?><timedtext format="3"><head><ws id="1" mh="2"/><wp id="1" ap="6"/>' +
    '</head><body><w t="0" id="1" wp="1" ws="1"/>' + parts.join('') + '</body></timedtext>';
}

function replyToGoogle(call, translate, delay = 0, keepEmpty = false) {
  const form = call.method === 'post' ? new URLSearchParams(call.body) : new URL(call.url).searchParams;
  const marks = [...form.get('q').matchAll(/〔(\d+)〕English cue (\d+)/g)];
  const lines = marks.map(([_, id, cue]) => {
    const text = translate(cue);
    return text || keepEmpty ? [`〔${id}〕${text || ''}`] : null;
  }).filter(Boolean);
  return { statusCode: 200, delay, body: JSON.stringify([lines]) };
}

async function redirect(run, url) {
  const first = await run(url, () => { throw new Error('The redirect must not make an HTTP request'); });
  assert.equal(first.output.response.status, 302);
  return first.output.response.headers.Location;
}

test('concurrent language selections remain associated with their own clean source response', async () => {
  const store = new Map();
  const run = nativeFixture(store);
  const first = await redirect(run, clean + '&tlang=zh-Hant');
  const second = await redirect(run, clean + '&tlang=es');
  assert.notEqual(first, second);
  assert.ok(first.startsWith(clean + '&__sryt='));
  assert.ok(!second.includes('tlang='));

  const ordinary = await run(clean, () => { throw new Error('Ordinary English CC is unmodified'); });
  assert.deepEqual(ordinary.output, {});

  function serve(target, text) {
    return call => {
      assert.equal(call.policy, 'DIRECT');
      assert.doesNotMatch(JSON.stringify(call), /fixture-only|test=fixture/);
      if (call.method === 'get' && call.url === clean) return { statusCode: 200, body: srt(3, 12), delay: 1000 };
      assert.ok(call.url.endsWith('&tl=' + target), call.url);
      return replyToGoogle(call, cue => text + cue, 1400);
    };
  }

  const [spanish, chinese] = await Promise.all([run(second, serve('es', 'Español ')), run(first, serve('zh-TW', '繁體字幕 '))]);
  for (const [result, text] of [[spanish, 'Español '], [chinese, '繁體字幕 ']]) {
    assert.equal(result.output.response.status, 200);
    assert.equal(result.output.response.headers['X-YT-Surge-Flow'], 'translated; long=0; cues=3/3');
    assert.ok(result.output.response.body.includes(text + '1'));
    assert.doesNotMatch(result.output.response.body, /English cue/);
    assert.equal(result.calls.length, 2);
  }
  const reused = await run(await redirect(run, clean.replace('a%2Fb+z', 'newSignature') + '&tlang=zh-Hant'), call => {
    assert.equal(call.method, 'get');
    return { statusCode: 200, body: srt(3, 12) };
  });
  assert.equal(reused.calls.length, 1);
  assert.match(reused.logs.at(-1), /cached=3 translated=3/);
  const spanishReused = await run(await redirect(run, clean + '&tlang=es'), call => {
    assert.equal(call.method, 'get');
    return { statusCode: 200, body: srt(3, 12) };
  });
  assert.equal(spanishReused.calls.length, 1);
  assert.match(spanishReused.output.response.body, /Español /);
  assert.doesNotMatch(JSON.stringify([...store.values()]), /newSignature|NativeTest1|test=fixture/);
});

test('unknown, mismatched and expired tokens fail closed without fetching an English source', async () => {
  const run = nativeFixture();
  const token = await redirect(run, clean + '&tlang=zh-Hant');
  const noNetwork = () => { throw new Error('Invalid flow must not make a source subrequest'); };
  const unknown = token.slice(0, -1) + (token.endsWith('a') ? 'b' : 'a');
  for (const invalid of [unknown, token.replace('NativeTest1', 'NativeTest2'), token.replace('a%2Fb+z', 'newSignature'),
    token.replace('format=srv3', 'format=json3'), token + '&tlang=en']) {
    assert.equal((await run(invalid, noNetwork)).output.response.status, 410);
  }
  const first = await run(token, call => call.url === clean ? { status: 200, body: srt(1, 4) } : replyToGoogle(call, () => '繁體字幕'));
  assert.match(first.output.response.body, /繁體字幕/);
  const ready = await run(token, noNetwork);
  assert.deepEqual(ready.output, first.output);
  run.advance(30_001);
  assert.equal((await run(token, noNetwork)).output.response.status, 410);
  assert.deepEqual((await run(clean, noNetwork)).output, {});
});

test('overlapping delivery of the same marker starts only one source and translation job', async () => {
  const run = nativeFixture();
  const marker = await redirect(run, clean + '&tlang=zh-Hant');
  const first = run(marker, call => call.url === clean ? { statusCode: 200, body: srt(2, 6), delay: 1500 } :
    replyToGoogle(call, cue => '繁體字幕 ' + cue, 1100));
  const concurrent = run(marker, () => { throw new Error('Concurrent replay must not start another job'); });
  const [original, repeated] = await Promise.all([first, concurrent]);
  assert.equal(original.calls.length, 2);
  assert.match(original.output.response.body, /繁體字幕 2/);
  assert.equal(repeated.calls.length, 0);
  assert.match(repeated.output.response.body, /繁中字幕準備中/);
  assert.doesNotMatch(repeated.output.response.body, /English cue/);
});

test('iPad-style replay at 966 ms returns the same 1176/1716 progress, and a fresh marker fills the 540 missing cues', async t => {
  const run = nativeFixture();
  const source = clean + '&kind=asr';
  const original = srt(1716, 5189, true);
  const marker = await redirect(run, source + '&tlang=zh-Hant');
  const first = await run(marker, call => {
    if (call.url === source) return { statusCode: 200, body: original, delay: 1512 };
    const reply = replyToGoogle(call, cue => Number(cue) <= 1176 ? '繁體字幕 ' + cue : '', 1300, true);
    if (!reply.body.includes('繁體字幕')) return undefined;
    return reply;
  });
  assert.equal(first.output.response.headers['X-YT-Surge-Flow'], 'preparing; long=1; cues=1176/1716');
  assert.match(first.output.response.body, /繁中字幕準備中 1176\/1716/);
  run.advance(first.finishedAt + 966);
  const retry = await run(marker, () => { throw new Error('Valid progress replay must not make a new HTTP request'); });
  assert.deepEqual(retry.output, first.output);
  assert.equal(retry.finishedAt, 0);
  assert.doesNotMatch(retry.output.response.body, /English cue/);

  const signedAgain = source.replace('a%2Fb+z', 'newSignature');
  const fresh = await run(await redirect(run, signedAgain + '&tlang=zh-Hant'), call => {
    if (call.url === signedAgain) return { statusCode: 200, body: original, delay: 1512 };
    return replyToGoogle(call, cue => {
      assert.ok(Number(cue) > 1176, `Already-cached cue ${cue} was sent to Google`);
      return '繁體字幕 ' + cue;
    }, 1500);
  });
  assert.match(fresh.logs.at(-1), /cached=1176 translated=1716 missing=0 ready=1716\/1716/);
  assert.equal(fresh.output.response.headers['X-YT-Surge-Flow'], 'translated; long=1; cues=1716/1716');
  assert.equal([...fresh.output.response.body.matchAll(/繁體字幕 /g)].length, 1716);
  assert.doesNotMatch(fresh.output.response.body, /English cue/);
  t.diagnostic('1176/1716 preparation replayed at 966 ms with zero HTTP calls; a fresh marker used those 1176 cached cues.');
});

test('full-track replay uses the stored body or rebuilds once at a time without Google', async () => {
  const store = new Map();
  const run = nativeFixture(store);
  const source = clean + '&kind=asr';
  const original = srt(1716, 5189, true);
  const marker = await redirect(run, source + '&tlang=zh-Hant');
  const first = await run(marker, call => call.url === source ? { statusCode: 200, body: original, delay: 1400 } :
    replyToGoogle(call, cue => '繁體字幕 ' + cue, 1500));
  assert.equal(first.output.response.headers['X-YT-Surge-Flow'], 'translated; long=1; cues=1716/1716');
  const persisted = await run(marker, () => { throw new Error('Stored completed track must be returned immediately'); });
  assert.deepEqual(persisted.output, first.output);
  assert.match(persisted.logs.at(-1), /replay=complete_body/);

  store.delete('yt-sr-flow-complete-replay-1');
  const rebuild = run(marker, call => {
    assert.equal(call.url, source);
    return { statusCode: 200, body: original, delay: 1500 };
  });
  const overlap = run(marker, () => { throw new Error('Concurrent completed replay may not refetch again'); });
  const [rebuilt, repeated] = await Promise.all([rebuild, overlap]);
  assert.equal(rebuilt.calls.length, 1);
  assert.deepEqual(rebuilt.output, first.output);
  assert.match(rebuilt.logs.at(-1), /replay=complete_cache/);
  assert.match(repeated.output.response.body, /繁中字幕準備中/);
  assert.doesNotMatch(repeated.output.response.body, /1716\/1716|English cue/);

  store.delete('yt-sr-flow-complete-replay-1');
  await run(marker, () => ({ statusCode: 500 }));
  const exhausted = await run(marker, () => { throw new Error('Completed replay has already used its refetch allowance'); });
  assert.doesNotMatch(exhausted.output.response.body, /English cue/);
  assert.match(exhausted.output.response.body, /繁中字幕準備中/);
});

test('Hant entrance reuses 1716 traditional cached cues and preserves every timestamp when displaying simplified', async t => {
  const store = new Map();
  const legacy = nativeFixture(store);
  const hans = nativeFixture(store, hansProgram);
  const source = clean + '&kind=asr';
  const original = srt(1716, 5189, true);
  const oldMarker = await redirect(legacy, source + '&tlang=zh-Hant');
  const traditional = await legacy(oldMarker, call => call.url === source ? { status: 200, body: original } :
    replyToGoogle(call, cue => '歡迎收看這段繁體影片 ' + cue + '。'));
  assert.match(traditional.output.response.body, /歡迎收看這段繁體影片 1。/);
  assert.equal(traditional.output.response.headers['X-YT-Surge-Flow'], 'translated; long=1; cues=1716/1716');
  const oldReplay = await hans(oldMarker, () => { throw new Error('Earlier traditional receipt is not reusable for simplified output'); });
  assert.equal(oldReplay.output.response.status, 410);

  const signedAgain = source.replace('a%2Fb+z', 'newSignature');
  const marker = await redirect(hans, signedAgain + '&tlang=zh-Hant');
  const simplified = await hans(marker, call => {
    assert.equal(call.url, signedAgain);
    assert.equal(call.method, 'get');
    return { status: 200, body: original };
  });
  assert.equal(simplified.calls.length, 1);
  assert.match(simplified.logs.at(-1), /cached=1716 translated=1716 missing=0 ready=1716\/1716 post=0 get=0.*output=hans/);
  assert.equal(simplified.output.response.body, traditional.output.response.body.replaceAll('歡迎收看這段繁體影片', '欢迎收看这段繁体影片'));
  assert.doesNotMatch(simplified.output.response.body, /歡|這|體|English cue/);
  const replay = await hans(marker, () => { throw new Error('Same marker should replay the full simplified body'); });
  assert.deepEqual(replay.output, simplified.output);
  store.delete('yt-sr-flow-complete-replay-1');
  const rebuilt = await hans(marker, call => {
    assert.equal(call.url, signedAgain);
    assert.equal(call.method, 'get');
    return { status: 200, body: original };
  });
  assert.deepEqual(rebuilt.output, simplified.output);
  assert.match(rebuilt.logs.at(-1), /replay=complete_cache/);
  t.diagnostic('1716/1716 simplified cues with identical timing and zero Google calls when all traditional cues are cached.');
});

test('Japanese and other translation targets retain legacy output, and regular English CC stays untouched', async () => {
  const legacy = nativeFixture();
  const hans = nativeFixture(new Map(), hansProgram);
  for (const [target, google, caption] of [
    ['ja', 'ja', '臺灣の舊字體を學ぶ'], ['es', 'es', 'Español en Taipéi'], ['zh-HK', 'zh-TW', '學習繁體字']
  ]) {
    const serve = call => {
      if (call.url === clean) return { status: 200, body: srt(2, 6) };
      assert.ok(call.url.endsWith('&tl=' + google), call.url);
      return replyToGoogle(call, cue => caption + cue);
    };
    const before = await legacy(await redirect(legacy, clean + '&tlang=' + target), serve);
    const after = await hans(await redirect(hans, clean + '&tlang=' + target), serve);
    assert.deepEqual(after.output, before.output);
    assert.ok(after.output.response.body.includes(caption + '1'));
  }
  assert.deepEqual((await hans(clean, () => { throw new Error('Ordinary English CC made a script request'); })).output, {});
});

test('Hant preparation and the same-marker replay display only simplified progress while cues are missing', async () => {
  const hans = nativeFixture(new Map(), hansProgram);
  const source = clean + '&kind=asr';
  const marker = await redirect(hans, source + '&tlang=zh-Hant');
  const first = await hans(marker, call => {
    if (call.url === source) return { status: 200, body: srt(1716, 5189, true), delay: 1512 };
    const reply = replyToGoogle(call, cue => Number(cue) <= 1176 ? '歡迎收看繁體影片 ' + cue : '', 1300, true);
    return reply.body.includes('歡迎') ? reply : undefined;
  });
  assert.equal(first.output.response.headers['X-YT-Surge-Flow'], 'preparing; long=1; cues=1176/1716');
  assert.match(first.output.response.body, /简体字幕准备中 1176\/1716/);
  assert.doesNotMatch(first.output.response.body, /簡體|準備|歡迎|English cue/);
  hans.advance(first.finishedAt + 966);
  const repeated = await hans(marker, () => { throw new Error('Same marker should return simplified progress without new calls'); });
  assert.deepEqual(repeated.output, first.output);
});

test('a single missing Hant cue can be translated on its own and never blocks a nearly complete track', async () => {
  const store = new Map();
  const hans = nativeFixture(store, hansProgram);
  const total = 674;
  const duration = 1651;
  const missing = 412;
  const missingText = `English cue ${missing} with [2026].`;
  const missingTime = (missing - 1) * Math.floor(duration * 1000 / total);
  const original = srt(total, duration).replace(`English cue ${missing} with a sample line.`, missingText);
  const target = clean + '&tlang=zh-Hant';
  const marker = await redirect(hans, target);
  const individualAttempts = [];
  const partial = await hans(marker, call => {
    if (call.url === clean) return { status: 200, body: original };
    const form = call.method === 'post' ? new URLSearchParams(call.body) : new URL(call.url).searchParams;
    if (form.get('q') === missingText) {
      individualAttempts.push(call.method);
      const body = call.method === 'post' ? '[[]]' : JSON.stringify([[[missingText]]]);
      return { status: 200, body };
    }
    assert.doesNotMatch(form.get('q'), /\[2026\]/);
    return replyToGoogle(call, cue => '歡迎收看繁體影片 ' + cue);
  });
  assert.deepEqual(individualAttempts, ['post', 'get']);
  assert.equal(partial.output.response.headers['X-YT-Surge-Flow'], 'partial; long=0; cues=673/674');
  assert.match(partial.logs.at(-1), /failures=empty,unchanged$/);
  assert.equal([...partial.output.response.body.matchAll(/欢迎收看繁体影片 /g)].length, 673);
  assert.doesNotMatch(partial.output.response.body, /English cue|准备中/);
  assert.ok(!partial.output.response.body.includes(`<p t="${missingTime}"`));

  const replayed = await hans(marker, () => { throw new Error('Playable partial track should be replayed immediately'); });
  assert.deepEqual(replayed.output, partial.output);
  assert.match(replayed.logs.at(-1), /replay=partial_body/);
  store.delete('yt-sr-flow-complete-replay-1');
  const rebuilt = await hans(marker, call => {
    assert.equal(call.url, clean);
    return { status: 200, body: original };
  });
  assert.deepEqual(rebuilt.output, partial.output);
  assert.match(rebuilt.logs.at(-1), /replay=partial_cache/);

  const limited = await hans(await redirect(hans, target), call => {
    if (call.url === clean) return { status: 200, body: original };
    assert.equal(call.method, 'post');
    return { status: 429, headers: { 'Retry-After': '120' } };
  });
  assert.deepEqual(limited.output, partial.output);
  assert.match(limited.logs.at(-1), /post=1 get=0.*pause_s=120/);
  hans.advance(121_000);

  const complete = await hans(await redirect(hans, target), call => {
    if (call.url === clean) return { status: 200, body: original };
    assert.equal(call.method, 'post');
    assert.equal(new URLSearchParams(call.body).get('q'), missingText);
    return { status: 200, body: JSON.stringify([[['這是單句譯文 [2026]']]]) };
  });
  assert.equal(complete.output.response.headers['X-YT-Surge-Flow'], 'translated; long=0; cues=674/674');
  assert.match(complete.logs.at(-1), /cached=673 translated=674 missing=0 ready=674\/674 post=1 get=0/);
  assert.match(complete.output.response.body, new RegExp(`<p t="${missingTime}"[^>]*><s ac="0">这是单句译文 \\[2026\\]<\\/s>`));
  assert.doesNotMatch(complete.output.response.body, /English cue|准备中/);
});

test('the Simplified route needs both 99 percent coverage and no more than three missing cues', async () => {
  for (const [total, missing] of [[100, 2], [674, 4], [500, 3]]) {
    const hans = nativeFixture(new Map(), hansProgram);
    const original = srt(total, 1651);
    const serve = call => {
      if (call.url === clean) return { status: 200, body: original };
      return replyToGoogle(call, cue => Number(cue) <= total - missing ? '繁體譯文 ' + cue : '', 0, true);
    };
    const first = await hans(await redirect(hans, clean + '&tlang=zh-Hant'), serve);
    const result = first.output.response.status === 302 ? await hans(first.output.response.headers.Location, serve) : first;
    const kind = total === 500 ? 'partial' : 'preparing';
    assert.equal(result.output.response.headers['X-YT-Surge-Flow'], `${kind}; long=0; cues=${total - missing}/${total}`);
    assert.doesNotMatch(result.output.response.body, /English cue/);
  }
});

test('a matching Traditional source can be converted locally at its original times', async () => {
  const hans = nativeFixture(new Map(), hansProgram);
  const original = clean.replace('lang=en', 'lang=zh-Hant');
  const source = '<timedtext format="3"><body><p t="1200" d="1900">歡迎來到臺灣</p>' +
    '<p t="4000" d="2600">我們正在準備繁體字幕</p></body></timedtext>';
  const shown = await hans(await redirect(hans, original + '&tlang=zh-Hant'), call => {
    assert.equal(call.url, original);
    return { status: 200, body: source };
  });
  assert.equal(shown.calls.length, 1);
  assert.match(shown.output.response.body, /<p t="1200" d="1900"><s ac="0">欢迎来到台湾<\/s>/);
  assert.match(shown.output.response.body, /<p t="4000" d="2600"><s ac="0">我们正在准备繁体字幕<\/s>/);
});

test('a short partial track reloads at most three times and retains original text for the missing cue', async () => {
  const run = nativeFixture();
  let location = await redirect(run, clean + '&tlang=zh-Hant');
  for (let round = 0; round < 4; round++) {
    let firstCue;
    const result = await run(location, call => {
      if (call.url === clean) return { statusCode: 200, body: srt(5, 25) };
      return replyToGoogle(call, cue => (firstCue ??= cue) === cue ? '譯文 ' + cue : null);
    });
    if (round < 3) {
      assert.equal(result.output.response.status, 302);
      assert.match(result.logs.at(-1), new RegExp(`result=reload attempt=${round + 1}`));
      location = result.output.response.headers.Location;
    } else {
      assert.equal(result.output.response.status, 200);
      assert.match(result.output.response.body, /譯文 4/);
      assert.match(result.output.response.body, /English cue 5/);
    }
  }
});

test('incomplete long single-language tracks show preparation progress at seven seconds without English gaps or reload', async t => {
  for (const [count, durationSeconds] of [[959, 86 * 60], [1716, 5189]]) {
    const run = nativeFixture();
    const source = clean + '&kind=asr';
    const location = await redirect(run, source + '&tlang=zh-Hant');
    let posts = 0;
    const result = await run(location, call => {
      if (call.url === source) return { statusCode: 200, body: srt(count, durationSeconds, true), delay: 1400 };
      if (call.method === 'get') return undefined;
      posts++;
      assert.ok(call.body.length <= 16_002);
      if ([2, 4, 5].includes(posts)) return replyToGoogle(call, cue => '繁體字幕 ' + cue, 1500);
      return undefined;
    });

    assert.equal(result.output.response.status, 200);
    const ready = Number(result.output.response.headers['X-YT-Surge-Flow'].match(/preparing; long=1; cues=(\d+)\//)[1]);
    assert.ok(ready > 0 && ready < count);
    assert.match(result.output.response.body, new RegExp(`繁中字幕準備中 ${ready}/${count}`));
    assert.doesNotMatch(result.output.response.body, /English cue|繁體字幕 \d/);
    assert.equal(result.finishedAt, 8400);
    assert.ok(posts <= 24);
    t.diagnostic(`${count} cues: ${ready} ready with timeouts. Preparing at seven seconds after the source response.`);
  }
});

test('cold 1716-cue track writes every original cue in one pass when all eight POSTs succeed', async t => {
  const run = nativeFixture();
  const source = clean + '&kind=asr';
  const original = srt(1716, 5189, true);
  const location = await redirect(run, source + '&tlang=zh-Hant');
  const result = await run(location, call => call.url === source ? { statusCode: 200, body: original, delay: 1400 } :
    replyToGoogle(call, cue => '繁體字幕 ' + cue, 1500));
  assert.equal(result.output.response.headers['X-YT-Surge-Flow'], 'translated; long=1; cues=1716/1716');
  const order = Array.from(result.output.response.body.matchAll(/繁體字幕 (\d+)/g), hit => Number(hit[1]));
  assert.deepEqual(order, Array.from({ length: 1716 }, (_, i) => i + 1));
  assert.doesNotMatch(result.output.response.body, /English cue|繁中字幕準備中/);
  assert.equal(result.calls.filter(call => call.method === 'post').length, 8);
  assert.equal(result.finishedAt, 4400);
  assert.match(result.output.response.body, /<wp[^>]* ap="7" ah="50" av="100" rc="2" cc="80"/);
  t.diagnostic('Cold 1716/1716 in 4400 modeled ms from the source request, including 1400 ms for the source.');
});

test('the repeated timeout fixture that stalled the old tail now reaches 1716/1716', async t => {
  const run = nativeFixture();
  const original = srt(1716, 5189, true);
  const progress = [];
  for (let round = 0; round < 8; round++) {
    run.advance(40_000);
    const source = clean.replace('a%2Fb+z', 'signed' + round) + '&kind=asr';
    let posts = 0;
    const result = await run(await redirect(run, source + '&tlang=zh-Hant'), call => {
      if (call.url === source) return { statusCode: 200, body: original, delay: 1400 };
      if (call.method === 'get') return undefined;
      posts++;
      if ([2, 4, 5].includes(posts)) return replyToGoogle(call, cue => '繁體字幕 ' + cue, 1500);
      return undefined;
    });
    const tag = result.output.response.headers['X-YT-Surge-Flow'];
    const ready = Number(tag.match(/cues=(\d+)\/1716/)[1]);
    assert.ok(ready >= (progress.at(-1) || 0), tag);
    assert.ok(posts <= 24);
    assert.ok(result.finishedAt <= 8400);
    progress.push(ready);
    if (ready === 1716) {
      assert.match(tag, /^translated;/);
      assert.equal([...result.output.response.body.matchAll(/繁體字幕 /g)].length, 1716);
      assert.doesNotMatch(result.output.response.body, /English cue/);
      break;
    }
    assert.match(tag, /^preparing;/);
    assert.doesNotMatch(result.output.response.body, /English cue|繁體字幕 \d/);
  }
  t.diagnostic('Ready cues after each fresh request: ' + progress.join(' → '));
  assert.equal(progress.at(-1), 1716, progress.join(','));
  const source = clean.replace('a%2Fb+z', 'freshAfterPreparation') + '&kind=asr';
  const replay = await run(await redirect(run, source + '&tlang=zh-Hant'), call => {
    assert.equal(call.url, source);
    return { statusCode: 200, body: original, delay: 1400 };
  });
  assert.equal(replay.calls.length, 1);
  assert.equal(replay.output.response.headers['X-YT-Surge-Flow'], 'translated; long=1; cues=1716/1716');
});

test('a 413 splits the oversized POST without repeating its form or issuing a GET', async () => {
  const run = nativeFixture();
  const source = clean + '&kind=asr';
  const original = srt(1716, 5189, true);
  const result = await run(await redirect(run, source + '&tlang=zh-Hant'), call => {
    if (call.url === source) return { status: 200, body: original, delay: 1400 };
    assert.equal(call.method, 'post');
    if (call.body.length > 8200) return { status: 413, delay: 100 };
    return replyToGoogle(call, cue => '繁體字幕 ' + cue, 550);
  });
  assert.equal(result.output.response.headers['X-YT-Surge-Flow'], 'translated; long=1; cues=1716/1716');
  assert.ok(result.calls.filter(call => call.method === 'post').length <= 24);
  assert.match(result.logs.at(-1), /get=0 splits=[1-9]/);
});

test('a Retry-After pause stops new Google requests across fresh playback requests', async () => {
  const run = nativeFixture();
  const source = clean + '&kind=asr';
  const original = srt(1716, 5189, true);
  const start = () => redirect(run, source + '&tlang=zh-Hant');
  const first = await run(await start(), call => call.url === source ? { status: 200, body: original } :
    { status: 429, headers: { 'Retry-After': '120' } });
  assert.equal(first.calls.length, 5);
  assert.match(first.logs.at(-1), /pause_s=120/);
  run.advance(61_000);
  const paused = await run(await start(), call => {
    assert.equal(call.url, source);
    return { status: 200, body: original };
  });
  assert.equal(paused.calls.length, 1);
  assert.match(paused.output.response.body, /翻譯服務暫時限流/);
  assert.match(paused.logs.at(-1), /pause_s=59/);
  run.advance(60_000);
  const resumed = await run(await start(), call => call.url === source ? { status: 200, body: original } :
    replyToGoogle(call, cue => '繁體字幕 ' + cue));
  assert.equal(resumed.output.response.headers['X-YT-Surge-Flow'], 'translated; long=1; cues=1716/1716');
});

test('total Google failure follows the single-mode diagnostic setting while ordinary CC is untouched', async () => {
  for (const debug of ['translate', 'off']) {
    const run = nativeFixture();
    const original = srt(2, 6);
    const location = await redirect(run, clean + '&tlang=zh-Hant');
    const failed = await run(location, call => call.url === clean ? { status: 200, body: original } : { status: 429 },
      'mode=single&debug=' + debug);
    if (debug === 'translate') assert.match(failed.output.response.body, /Google 翻译服务限制了此请求/);
    else assert.equal(failed.output.response.body, original);
    assert.deepEqual((await run(clean, () => { throw Error('Unexpected subrequest'); })).output, {});
  }
});

test('ordinary tracks use the four-POST window, 12000 form limit and bounded short GET fallback', async () => {
  const run = nativeFixture();
  const original = srt(700, 2400).replace(/ with a sample line\./g, ' with' + ' more context'.repeat(15) + '.');
  assert.ok(original.length < 240000);
  const location = await redirect(run, clean + '&tlang=zh-Hant');
  const result = await run(location, call => call.url === clean ? { status: 200, body: original, delay: 900 } : undefined);
  const posts = result.calls.filter(call => call.method === 'post');
  const fallback = result.calls.slice(1).filter(call => call.method === 'get');
  assert.equal(posts.length, 4);
  assert.ok(posts.every(call => call.body.length <= 12002));
  assert.ok(fallback.length > 0 && fallback.length <= 8);
  assert.ok(fallback.every(call => new URL(call.url).searchParams.get('q') && call.url.split('&q=')[1].length <= 5000));
  assert.equal(result.output.response.body, original);
  assert.equal(result.finishedAt, 8400);
  assert.match(result.logs.at(-1), /result=source long=0/);
});
