const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const program = new vm.Script(fs.readFileSync(path.join(__dirname, '../timedtext-hans.js'), 'utf8'));
const clean = 'https://www.youtube.com/api/timedtext?v=NativeTest1&sig=a%2Fb+z&lang=en&format=srv3&kind=asr';
const target = clean + '&tlang=zh-Hant';
const forbidden = /NativeTest\d|fixture-only|test=fixture|a%2Fb\+z|newSignature|https?:\/\/|English cue|官方字幕|補譯字幕|补译字幕/;
const noHTTP = () => { throw new Error('No network requests were expected'); };

// Isolate each script invocation, including timers, but share the simulated on-device store.
function nativeFixture(store = new Map()) {
  let clock = 1_000_000;
  async function run(url, handler = noHTTP, headers = {}, microsoft = () => ({ statusCode: 503, body: '' })) {
    const calls = [], backup = [], logs = [], completed = [], errors = [];
    const tasks = new Map();
    let now = 0, id = 0, finishedAt = -1;
    function schedule(callback, delay = 0) {
      tasks.set(++id, { callback, at: now + delay });
      return id;
    }
    function send(method) {
      return (options, callback) => {
        const call = { ...options, method, at: now };
        const second = /microsoft/.test(new URL(options.url).hostname);
        (second ? backup : calls).push(call);
        try {
          assert.equal(call.policy, 'DIRECT');
          assert.doesNotMatch(JSON.stringify(call), /fixture-only|test=fixture/);
          assert.ok(calls.length <= 40, 'Unexpected request loop');
          const result = (second ? microsoft : handler)(call);
          if (result) schedule(() => callback(null, result, result.body), result.delay);
        } catch (error) {
          errors.push(error);
          schedule(() => callback(error));
        }
      };
    }
    program.runInNewContext({
      $request: { url, method: 'GET', headers: { 'User-Agent': 'Native fixture', Authorization: 'fixture-only', Cookie: 'test=fixture', ...headers } },
      $argument: 'mode=single&debug=translate',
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
      if (errors.length) throw errors[0];
      if (!tasks.size) break;
      const [key, task] = [...tasks].sort(([, a], [, b]) => a.at - b.at)[0];
      tasks.delete(key);
      now = task.at;
      task.callback();
    }
    assert.equal(completed.length, 1, 'A delayed callback must never send a second response');
    assert.doesNotMatch(logs.join('\n'), forbidden);
    assert.doesNotMatch(JSON.stringify([...store]), /NativeTest\d|fixture-only|test=fixture|a%2Fb\+z|newSignature/);
    return { output: completed[0], calls, backup, logs, finishedAt };
  }
  run.advance = ms => { clock += ms; };
  run.redirect = async (url = target) => {
    const first = await run(url);
    assert.equal(first.output.response.status, 302);
    const location = first.output.response.headers.Location;
    assert.doesNotMatch(location, /[?&]tlang=/);
    return location;
  };
  return run;
}

// Same duration, cue count and overlapping ASR windows as the earlier long-track fixture.
const step = Math.floor(5_189_000 / 1716);
const start = n => (n - 1) * step;
const english = n => 'English cue ' + n + ' with a sample line.';
const native = n => '官方字幕第 ' + n + ' 條';
const translated = n => '補譯字幕第 ' + n + ' 條';
function paragraph(n, text, time = start(n)) {
  return '<p t="' + time + '" d="' + (step + 120) + '" w="1">' + text + '</p>';
}
function srv3(count = 1716, render) {
  const parts = Array.from({ length: count }, (_, index) => {
    const n = index + 1;
    if (render) return render(n);
    const text = '<s>English cue ' + n + '</s><s t="300"> with a sample line.</s>';
    return '<p t="' + start(n) + '" w="1" a="1"/>' + paragraph(n, text);
  });
  return '<?xml version="1.0"?><timedtext format="3"><head><ws id="1" mh="2"/><wp id="1" ap="6"/>' +
    '</head><body><w t="0" id="1" wp="1" ws="1"/>' + parts.join('') + '</body></timedtext>';
}
const original = srv3();
const official = (count = 1716) => srv3(count, n => paragraph(n, native(n)));
const ok = (body, delay = 0) => ({ statusCode: 200, body, delay });
const limited = seconds => ({ statusCode: 429, headers: { 'Retry-After': String(seconds) }, body: '' });

function google(call, translate = translated, delay = 1500, language = 'zh-CN') {
  const url = new URL(call.url);
  assert.equal(url.hostname, 'translate.googleapis.com');
  assert.equal(url.searchParams.get('sl'), language === 'zh-CN' ? 'auto' : 'en');
  assert.equal(url.searchParams.get('tl'), language);
  assert.doesNotMatch(JSON.stringify(call), /NativeTest\d|a%2Fb\+z|newSignature|__sryt/);
  const params = call.method === 'post' ? new URLSearchParams(call.body) : url.searchParams;
  const lines = params.get('q').split('\n').map(line => {
    const match = /^(〔\d+〕)?English cue (\d+)\b/.exec(line);
    assert.ok(match, 'Only source English dialogue should be sent to Google');
    return [(match[1] || '') + translate(Number(match[2]), !!match[1], line)];
  });
  return ok(JSON.stringify([lines]), delay);
}

function serve({ source = clean, url = target, track = original, candidate, fallback = noHTTP, sourceDelay = 1400 }) {
  return call => {
    if (call.url === source || call.url === url) {
      assert.equal(call.method, 'get');
      return call.url === source ? ok(track, sourceDelay) : candidate;
    }
    assert.equal(new URL(call.url).hostname, 'translate.googleapis.com');
    return fallback(call);
  };
}

function tag(result) {
  assert.equal(result.output.response.status, 200);
  return result.output.response.headers['X-YT-Surge-Flow'];
}

function assertComplete(result, fromOfficial, total = 1716) {
  assert.match(tag(result), new RegExp('^translated;.*cues=' + total + '/' + total + '(?:;|$)'));
  const body = result.output.response.body;
  assert.doesNotMatch(body, /English cue|補譯|條|准备中/);
  const rows = [...body.matchAll(/<p\b([^>]*?)>([\s\S]*?)<\/p>/g)];
  assert.equal(rows.length, total);
  for (let i = 0; i < total; i++) {
    const n = i + 1;
    const [, attrs, inner] = rows[i];
    assert.equal(Number(/\bt="(\d+)"/.exec(attrs)?.[1]), start(n), 'Start time at ' + n);
    const expected = (fromOfficial(n) ? '官方字幕第 ' : '补译字幕第 ') + n + ' 条';
    assert.equal(inner.replace(/<[^>]+>/g, ''), expected, 'Dialogue at ' + n);
  }
}

// Every source line keeps its time; lines without a translation show English.
function assertPartial(result, ready, total, chinese = ready) {
  assert.match(tag(result), new RegExp('^partial;.*cues=' + ready + '/' + total + '(?:;|$)'));
  const rows = [...result.output.response.body.matchAll(/<p\b([^>]*?)>([\s\S]*?)<\/p>/g)];
  assert.equal(rows.length, total);
  rows.forEach((row, i) => assert.equal(Number(/\bt="(\d+)"/.exec(row[1])?.[1]), start(i + 1)));
  assert.equal(rows.filter(row => /(?:官方|补译)字幕第/.test(row[2])).length, chinese);
  assert.equal(rows.filter(row => /cue \d+/.test(row[2])).length, total - chinese);
}

test('complete official track preserves every start, including the middle and end, without Google', async () => {
  const run = nativeFixture();
  const url = clean.replace('&lang=en', '&tlang=zh%2DHant&lang=en');
  const marker = await run.redirect(url);
  const result = await run(marker, serve({ url, candidate: ok(official(), 750) }));
  assert.deepEqual(result.calls.map(call => call.url).sort(), [clean, url].sort());
  assert.deepEqual(result.calls.map(call => call.at), [0, 0]);
  const probe = result.calls.find(call => call.url === url);
  assert.deepEqual((await run(probe.url, noHTTP, probe.headers)).output, {}, 'Replay of the outgoing probe must not cause recursive redirects');
  assertComplete(result, () => true);
  run.advance(result.finishedAt + 966);
  assert.deepEqual((await run(marker)).output, result.output);
});

test('a single missing official paragraph triggers one unmarked request and no other translation', async () => {
  const run = nativeFixture();
  const candidate = srv3(1716, n => n === 412 ? '' : paragraph(n, native(n)));
  const result = await run(await run.redirect(), serve({
    candidate: ok(candidate, 650),
    fallback: call => {
      assert.equal(new URLSearchParams(call.body).get('q'), english(412));
      return google(call);
    }
  }));
  assert.equal(result.calls.length, 3);
  assertComplete(result, n => n !== 412);
});

test('an official track cut at 200/1716 contributes its prefix and only the missing tail goes to Google', async () => {
  const run = nativeFixture();
  const submitted = [];
  const result = await run(await run.redirect(), serve({
    candidate: ok(official(200)),
    fallback: call => google(call, n => { submitted.push(n); return translated(n); })
  }));
  assert.deepEqual(submitted.sort((a, b) => a - b), Array.from({ length: 1516 }, (_, i) => i + 201));
  assertComplete(result, n => n <= 200);
});

test('ambiguous starts, a shifted cue and a single English echo cannot contaminate adjacent times', async () => {
  const run = nativeFixture();
  const candidate = srv3(1716, n => {
    if (n === 101) return paragraph(n, '錯位') + paragraph(n, '衝突');
    if (n === 250) return paragraph(n, '錯位', start(n) + 1440);
    if (n === 980) return paragraph(n, english(n));
    return paragraph(n, native(n));
  });
  const missing = [101, 250, 980];
  const result = await run(await run.redirect(), serve({
    candidate: ok(candidate, 580),
    fallback: call => google(call, n => {
      assert.ok(missing.includes(n));
      return translated(n);
    })
  }));
  assertComplete(result, n => !missing.includes(n));
});

for (const [name, candidate] of [
  ['English echo', ok(original)],
  ['empty HTTP 200', ok('')],
  ['HTTP 429', limited(120)],
  ['malformed HTML', ok('<html>invalid</html>')],
  ['late response', ok(official(), 8000)]
]) {
  test('official ' + name + ' falls back to bounded full-track translation', async () => {
    const run = nativeFixture();
    const result = await run(await run.redirect(), serve({ candidate, fallback: call => google(call) }));
    assertComplete(result, () => false);
    assert.ok(result.finishedAt < 8000);
    assert.ok(result.calls.filter(call => call.method === 'post').length <= 24);
  });
}

test('YouTube and Google cooldowns are independent and incomplete progress survives a same-marker retry', async () => {
  const run = nativeFixture();
  const marker = await run.redirect();
  const result = await run(marker, serve({ candidate: limited(120), fallback: () => limited(240) }));
  assertPartial(result, 0, 1716);
  assert.match(result.output.response.body, /已译 0\/1716，翻译限流/);
  assert.ok(result.calls.length >= 3 && result.calls.length <= 10);
  run.advance(result.finishedAt + 966);
  assert.deepEqual((await run(marker)).output, result.output);
  run.advance(60_000);
  const paused = await run(await run.redirect(), serve({ candidate: ok(official()) }));
  assert.deepEqual(paused.calls.map(call => call.url), [clean]);
  assertPartial(paused, 0, 1716);
  run.advance(62_000);
  const recovered = await run(await run.redirect(), serve({ candidate: ok(official()) }));
  assertComplete(recovered, () => true);
  assert.equal(recovered.calls.length, 2);
});

test('normal English CC stays untouched and Japanese text is never simplified', async () => {
  const run = nativeFixture();
  assert.deepEqual((await run(clean)).output, {});
  const result = await run(await run.redirect(clean + '&tlang=ja'), call => {
    if (call.url === clean) return ok(srv3(6));
    return google(call, n => '臺灣の舊字體を學ぶ ' + n, 500, 'ja');
  });
  assert.match(result.output.response.body, /臺灣の舊字體を學ぶ 6/);
  assert.doesNotMatch(result.output.response.body, /台湾|旧字体|English cue/);
  assert.equal(result.calls.length, 2);
});

test('different videos with identical source text cannot reuse a marker or translation', async () => {
  const run = nativeFixture();
  const marker = await run.redirect();
  const source = clean.replace('NativeTest1', 'NativeTest2');
  const url = source + '&tlang=zh-Hant';
  const second = await run.redirect(url);
  assert.equal((await run(marker.replace('NativeTest1', 'NativeTest2'))).output.response.status, 410);
  const a = await run(marker, serve({ candidate: ok(official()) }));
  const b = await run(second, serve({ source, url, candidate: ok(''), fallback: call => google(call) }));
  assertComplete(a, () => true);
  assertComplete(b, () => false);
});

test('overlapping delivery of one marker starts only one pair of YouTube requests', async () => {
  const run = nativeFixture();
  const marker = await run.redirect();
  const [first, second] = await Promise.all([
    run(marker, serve({ candidate: ok(official(), 600) })),
    run(marker)
  ]);
  assertComplete(first, () => true);
  assert.deepEqual(second.calls, []);
  assert.deepEqual(second.output, first.output);
});

test('one timed-out POST at each of eight positions can be recovered within the same 7 s budget', async () => {
  for (let lost = 1; lost <= 8; lost++) {
    const run = nativeFixture();
    let posts = 0;
    const result = await run(await run.redirect(), serve({
      candidate: limited(120),
      fallback: call => {
        assert.equal(call.method, 'post');
        if (++posts === lost) return undefined;
        return google(call);
      }
    }));
    assert.ok(posts >= lost && posts <= 24);
    assert.ok(result.finishedAt <= 8400, 'Source 1400 ms + translation 7000 ms');
    assertComplete(result, () => false);
  }
});

test('four numeric references bypass batch numbering without getting stuck behind the partial threshold', async () => {
  const run = nativeFixture();
  const ids = [102, 412, 916, 1500];
  const track = srv3(1716, n => paragraph(n, english(n) + (ids.includes(n) ? ' [2026]' : '')));
  const individual = [];
  const result = await run(await run.redirect(), serve({
    track, candidate: ok(''),
    fallback: call => google(call, (n, marked, line) => {
      if (ids.includes(n)) {
        assert.equal(marked, false);
        assert.match(line, /\[2026\]/);
        individual.push(n);
      }
      return translated(n);
    })
  }));
  assert.deepEqual(individual.sort((a, b) => a - b), ids);
  assertComplete(result, () => false);
});

test('an unchanged English sentence in a Google batch does not count as Chinese or enter the cache', async () => {
  const run = nativeFixture();
  const marker = await run.redirect();
  const track = srv3(674);
  const first = await run(marker, serve({
    track, candidate: ok(''),
    fallback: call => google(call, n => n === 412 ? english(n) : translated(n), 200)
  }));
  assert.ok(first.logs.some(line => line.endsWith('stop=playable')));
  assertPartial(first, 673, 674);
  assert.match(first.output.response.body, new RegExp('<p t="' + start(412) + '"[^>]*><s ac="0">' + english(412)));
  assert.doesNotMatch(first.output.response.body, /已译/);
  assert.deepEqual((await run(marker)).output, first.output);
  run.advance(35_000);

  const source = clean.replace('a%2Fb+z', 'newSignature');
  const url = source + '&tlang=zh-Hant';
  const sent = [];
  const final = await run(await run.redirect(url), serve({
    source, url, track, candidate: ok(''),
    fallback: call => google(call, (n, marked) => {
      assert.equal(marked, false);
      sent.push(n);
      return translated(n);
    })
  }));
  assert.deepEqual(sent, [412]);
  assertComplete(final, () => false, 674);
});

test('the automatic test keeps v1 and v2 caches untouched and starts fresh for Chinese', async () => {
  // Frozen v1 fingerprints for this fixture's video, en → zh-Hant and first three source lines.
  const track = {
    track: '2hnh7f96fc4gs', expires: 5_000_000,
    lines: [['hfzpi73viy8c', translated(1)], ['bke4bgv8657t', english(2)], ['1m37dvi4m9y3e', translated(3)]]
  };
  const originalKeys = ['yt-sr-flow-cache-1-0', 'yt-sr-hybrid-cache-2-0'];
  const store = new Map(originalKeys.map(key => [key, JSON.stringify({ tracks: [track] })]));
  const run = nativeFixture(store);
  const requested = [];
  const result = await run(await run.redirect(), serve({
    track: srv3(3), candidate: limited(120),
    fallback: call => google(call, n => { requested.push(n); return translated(n); })
  }));
  assert.deepEqual(requested.sort(), [1, 2, 3]);
  assertComplete(result, () => false, 3);
  for (const key of originalKeys) assert.equal(store.get(key), JSON.stringify({ tracks: [track] }));
});

test('repeated dialogue retains distinct official translations by timestamp even after a fresh request', async () => {
  const run = nativeFixture();
  const track = srv3(6, n => paragraph(n, english(1)));
  const first = await run(await run.redirect(), serve({ track, candidate: ok(official(6)) }));
  assertComplete(first, () => true, 6);
  run.advance(40_000);
  const replay = await run(await run.redirect(), serve({ track, candidate: limited(120) }));
  assertComplete(replay, () => true, 6);
});

test('a slow track automatically continues via a fresh marker and replays the completed body on both markers', async () => {
  const run = nativeFixture();
  const done = new Set();
  let batches = 0;
  const marker = await run.redirect();
  const first = await run(marker, serve({
    candidate: limited(120),
    fallback: call => ++batches < 8 ? google(call, n => { done.add(n); return translated(n); }, 2400) : undefined
  }));
  const failed = Array.from({ length: 1716 }, (_, i) => i + 1).filter(n => !done.has(n));
  assert.ok(failed.length > 3);
  assert.equal(first.output.response.status, 302);
  const next = first.output.response.headers.Location;
  assert.notEqual(next, marker);
  assert.ok(next.startsWith(clean + '&__sryt='));
  assert.match(first.logs.at(-1), new RegExp('result=continue round=1 next=2 ready=' + (1716 - failed.length) + '/1716'));
  assert.equal(first.output.response.body, '');
  assert.ok(first.finishedAt <= 8400);
  run.advance(first.finishedAt + 966);
  assert.deepEqual((await run(marker)).output, first.output);
  const sent = [];
  const second = await run(next, serve({
    fallback: call => google(call, n => { sent.push(n); return translated(n); })
  }));
  assert.ok(!second.calls.some(c => c.url === target));
  assert.deepEqual(sent.sort((a,b) => a-b), failed);
  assertComplete(second, () => false);
  for (const old of [marker, next]) assert.deepEqual((await run(old)).output, second.output);
});

test('one long request can use live, cached and freshly translated cues at different times', async () => {
  const run = nativeFixture();
  const first = await run(await run.redirect(), serve({
    candidate: ok(official(200)), fallback: () => limited(30)
  }));
  assertPartial(first, 200, 1716);
  run.advance(31_000);
  const missing = [];
  const result = await run(await run.redirect(), serve({
    candidate: ok(srv3(1716, n => n > 200 && n < 1716 ? paragraph(n, native(n)) : '')),
    fallback: call => google(call, n => { missing.push(n); return translated(n); })
  }));
  assert.deepEqual(missing, [1716]);
  assert.match(result.logs.at(-1), /cached=200 .*ready=1716\/1716 .*aligned=1515 google=1 /);
  assertComplete(result, n => n < 1716);
});

test('on an expired marker or a changed source, no network request is issued', async () => {
  const run = nativeFixture();
  const marker = await run.redirect();
  assert.equal((await run(marker.replace('lang=en','lang=ja'))).output.response.status, 410);
  run.advance(121_000);
  assert.equal((await run(marker)).output.response.status, 410);
});

test('only the source is needed when the source itself is Traditional Chinese', async () => {
  const run = nativeFixture();
  const source = clean.replace('lang=en','lang=zh-Hant');
  const result = await run(await run.redirect(source + '&tlang=zh-Hant'), call => {
    assert.equal(call.url, source);
    return ok(official(4));
  });
  assert.equal(result.calls.length, 1);
  assertComplete(result, () => true, 4);
});

test('source failure never labels an unverifiable official fragment as a complete translation', async () => {
  const run = nativeFixture();
  const result = await run(await run.redirect(), call => call.url === target ? ok(official(4)) : limited(120));
  assert.equal(result.calls.length, 2);
  assert.match(tag(result), /^prepare_error/);
  assert.match(result.output.response.body, /简体字幕准备中/);
  assert.ok(result.logs.some(line => line.endsWith('result=source_unavailable cues=0')));
});

// Leave a controlled suffix unverified without changing the structure of the track.
function progress(through, track = srv3(100)) {
  return serve({ track, candidate: ok(''), sourceDelay: 100,
    fallback: call => google(call, n => n <= through ? translated(n) : english(n), 150) });
}

test('four rounds make progress and finish with one language selection', async () => {
  const run = nativeFixture();
  let marker = await run.redirect();
  const previous = [];
  for (let i = 1; i <= 4; i++) {
    const result = await run(marker, progress(25 * i));
    assert.ok(result.logs.some(s => s.includes('round=' + i + ' start=1 previous=' + (i-1)*25)));
    assert.equal(result.calls.filter(c => c.url === target).length, Number(i === 1));
    if (i === 4) {
      assertComplete(result, () => false, 100);
      for (const prior of previous) assert.deepEqual((await run(prior)).output, result.output);
    } else {
      previous.push(marker);
      assert.equal(result.output.response.status, 302);
      marker = result.output.response.headers.Location;
      assert.ok(!previous.includes(marker));
    }
    run.advance(result.finishedAt + 15);
  }
});

test('unresolved suffix at the round cap yields truthful progress and no further automatic calls', async () => {
  const run = nativeFixture();
  let marker = await run.redirect();
  const first = marker;
  for (let i = 1; i <= 4; i++) {
    const result = await run(marker, progress(20*i));
    if (i < 4) {
      assert.equal(result.output.response.status, 302);
      marker = result.output.response.headers.Location;
    } else {
      assertPartial(result, 80, 100);
      assert.ok(result.logs.some(line => line.includes('stop=round_limit')));
      assert.deepEqual((await run(first)).output, result.output);
    }
  }
});

test('no growth or disabled storage cannot create a chain', async () => {
  const noGrowth = nativeFixture();
  const empty = await noGrowth(await noGrowth.redirect(), progress(0));
  assertPartial(empty, 0, 100);
  assert.ok(empty.logs.some(line => line.endsWith('stop=no_progress')));
  class DroppingStore extends Map {
    set(key, value) {
      if (key.startsWith('yt-sr-auto-cache-')) return this;
      return super.set(key, value);
    }
  }
  const lost = nativeFixture(new DroppingStore());
  const first = await lost(await lost.redirect(), progress(70));
  assertPartial(first, 70, 100);
  assert.ok(first.logs.some(line => line.endsWith('stop=cache_unconfirmed')));
});

test('changed, truncated and failed source responses cannot cause false full coverage', async () => {
  const cases = [[ok(srv3(60)), 'changed', 60, 60], [ok(srv3(100).replace('English cue 18', 'Changed cue 18')), 'changed', 59, 100], [limited(120), 'unavailable']];
  for (const [candidate, reason, ready, total] of cases) {
    const run = nativeFixture();
    const first = await run(await run.redirect(), progress(60));
    const stop = await run(first.output.response.headers.Location, call =>
      call.url === clean ? candidate : limited(60));
    assert.ok(stop.logs.some(s => s.includes('stop=source_' + reason)));
    if (reason === 'unavailable') {
      assert.match(tag(stop), /^preparing/);
      assert.match(stop.output.response.body, /60\/100/);
    } else {
      assertPartial(stop, ready, total);
      assert.match(stop.output.response.body, new RegExp('已译 ' + ready + '/100'));
    }
  }
});

test('a later cooldown, expired budget or lost cache stops automatic work', async () => {
  for (const reason of ['paused', 'time_limit', 'cache_changed']) {
    const store = new Map(), run = nativeFixture(store);
    const first = await run(await run.redirect(), progress(55));
    const next = first.output.response.headers.Location;
    if (reason === 'paused') store.set('yt-sr-flow-google-pause-1', JSON.stringify({ until: 1_090_000 }));
    if (reason === 'time_limit') run.advance(40_000);
    if (reason === 'cache_changed') for (const key of store.keys()) if (key.startsWith('yt-sr-auto-cache-')) store.delete(key);
    const stopped = await run(next, call => {
      if (call.url === clean) return ok(srv3(100));
      assert.notEqual(reason, 'paused');
      return google(call, n => reason === 'cache_changed' && n <= 40 ? translated(n) : english(n), 150);
    });
    assert.ok(stopped.logs.some(line => line.includes('stop=' + (reason === 'time_limit' ? 'no_progress' : reason))));
    assertPartial(stopped, reason === 'cache_changed' ? 40 : 55, 100);
    assert.deepEqual((await run(next)).output, stopped.output);
  }
});

test('parallel continuation with new and old markers never fans out translation work', async () => {
  const run = nativeFixture();
  const marker = await run.redirect();
  const first = await run(marker, progress(75));
  const next = first.output.response.headers.Location;
  const [finished, ...duplicates] = await Promise.all([run(next, progress(100)), run(next), run(marker)]);
  assertComplete(finished, () => false, 100);
  assert.equal(finished.calls.filter(c => c.url === clean).length, 1);
  for (const result of duplicates) {
    assert.equal(result.calls.length, 0);
    if (result.output.response.status === 302) assert.equal(result.output.response.headers.Location, next);
    else assert.deepEqual(result.output, finished.output);
  }
  assert.deepEqual((await run(marker)).output, finished.output);
});

test('short names that Google leaves unchanged count as translated', async () => {
  const run = nativeFixture();
  const track = srv3(300, n => paragraph(n, n <= 6 ? 'GPT-' + n : english(n)));
  const result = await run(await run.redirect(), serve({
    track, candidate: ok(''),
    fallback: call => {
      const lines = new URLSearchParams(call.body).get('q').split('\n').map(line => {
        const [, mark, text] = /^(〔\d+〕)?(.*)$/.exec(line);
        return [(mark || '') + (/^GPT/.test(text) ? text : translated(Number(/\d+/.exec(text)[0]))) + '\n'];
      });
      return ok(JSON.stringify([lines]), 500);
    }
  }));
  assert.match(tag(result), /^translated;.*cues=300\/300/);
  assert.match(result.output.response.body, /GPT-6</);
  assert.ok(result.finishedAt < 3000);
});

function microsoft(onLine = () => {}, delay = 600) {
  return call => {
    assert.equal(call.method, 'post');
    assert.match(call.url, /false&to=zh-Hans$/);
    assert.doesNotMatch(JSON.stringify(call), /NativeTest\d|a%2Fb\+z|__sryt/);
    return ok(JSON.stringify(JSON.parse(call.body).map(Text => {
      const n = Number(/\d+/.exec(Text)[0]);
      onLine(n);
      return { translations: [{ text: '补译字幕第 ' + n + ' 条' }] };
    })), delay);
  };
}

test('a Google limit, a silent Google and an existing pause all finish through Microsoft', async () => {
  for (const [name, fallback] of [['limited', () => limited(240)], ['silent', () => undefined]]) {
    const run = nativeFixture();
    let posts = 0;
    const result = await run(await run.redirect(), serve({ candidate: ok(''), fallback }), {}, microsoft(() => posts++));
    assertComplete(result, () => false);
    assert.ok(result.finishedAt < 8400, name + ' ' + result.finishedAt);
    assert.equal(posts, 1716);
    if (name === 'silent') continue;
    const url = clean.replace('NativeTest1', 'NativeTest2');
    const next = await run(await run.redirect(url + '&tlang=zh-Hant'), serve({ source: url, url: url + '&tlang=zh-Hant', candidate: ok('') }), {}, microsoft());
    assertComplete(next, () => false);
    assert.equal(next.calls.length, 2, 'Google stays paused');
  }
});

test('a limit halfway sends only the missing lines to Microsoft', async () => {
  const run = nativeFixture();
  const fromGoogle = new Set(), fromMicrosoft = [];
  let batches = 0;
  const result = await run(await run.redirect(), serve({
    candidate: ok(''),
    fallback: call => ++batches === 5 ? limited(60) : google(call, n => { fromGoogle.add(n); return translated(n); }, batches < 5 ? 400 : 5000)
  }), {}, microsoft(n => fromMicrosoft.push(n)));
  assertComplete(result, () => false);
  assert.ok(fromMicrosoft.length > 0 && fromMicrosoft.length < 1716);
});

test('a refused or malformed Microsoft reply never contaminates the track', async () => {
  for (const reply of [limited(30), ok('<html>'), ok('[]')]) {
    const run = nativeFixture();
    const result = await run(await run.redirect(), serve({ track: srv3(50), candidate: ok(''), fallback: () => limited(60) }), {},
      () => reply);
    assertPartial(result, 0, 50);
    assert.ok(result.backup.length <= 2);
  }
});

test('one transient source failure is retried, a rate limit is not', async () => {
  const run = nativeFixture();
  let tries = 0;
  const result = await run(await run.redirect(), call => call.url === target ? ok(official()) :
    ++tries === 1 ? { statusCode: 503, body: '' } : ok(original));
  assertComplete(result, () => true);
  assert.equal(tries, 2);
});

test('a batch that Google echoes in English is split instead of getting stuck', async () => {
  // Reproduces the iPad log: 509 cues, 263 of them returned unchanged each time.
  const run = nativeFixture();
  const echo = call => google(call, translated, 300);
  const result = await run(await run.redirect(), serve({
    track: srv3(509), candidate: limited(60),
    fallback: call => new URLSearchParams(call.body).get('q').split('\n').length > 90
      ? google(call, n => n > 246 ? english(n) : translated(n), 300) : echo(call)
  }));
  assertComplete(result, () => false, 509);
  assert.ok(result.finishedAt < 5000);

  const stuck = nativeFixture();
  const rescued = await stuck(await stuck.redirect(), serve({
    track: srv3(509), candidate: limited(60),
    fallback: call => google(call, n => n > 246 ? english(n) : translated(n), 300)
  }), {}, microsoft());
  assertComplete(rescued, () => false, 509);
  assert.ok(rescued.finishedAt < 5000);
});

test('a retry that arrives while the first request works receives its captions', async () => {
  const store = new Map(), run = nativeFixture(store);
  const marker = await run.redirect();
  const first = await run(marker, serve({ track: srv3(20), candidate: ok(official(20)) }));
  const [key, finished] = [...store].find(([, value]) => value.includes('"phase":"finished"'));
  store.set(key, JSON.stringify({ ...JSON.parse(finished), phase: 'working' }));
  let reads = 0;
  const get = store.get.bind(store);
  store.get = name => { if (name === key && ++reads === 6) store.set(key, finished); return get(name); };
  const retry = await run(marker);
  assert.deepEqual(retry.output, first.output);
  assert.equal(retry.calls.length, 0);
});

test('a partly translated sentence is not accepted, and no run outlives the player', async () => {
  const run = nativeFixture();
  const result = await run(await run.redirect(), serve({
    track: srv3(50), candidate: limited(60), sourceDelay: 2900, fallback: () => undefined
  }), {}, call => ok(JSON.stringify(JSON.parse(call.body).map(Text => ({ translations: [{ text: '还有 ich glaube das ist ein cue ' + Text.match(/\d+/)[0] }] })))));
  assertPartial(result, 0, 50);
  assert.ok(result.finishedAt <= 7800);
});

test('both services start at once and a lost Microsoft batch is retried', async () => {
  const run = nativeFixture();
  let posts = 0;
  const reply = microsoft();
  const result = await run(await run.redirect(), serve({ track: srv3(509), candidate: limited(60), fallback: () => limited(60) }), {},
    call => ++posts === 2 ? { statusCode: 502, body: '' } : reply(call));
  assertComplete(result, () => false, 509);
  const google = result.calls.find(call => /googleapis/.test(call.url));
  assert.equal(result.backup[0].at, google.at);
  assert.match(result.logs.at(-1), / google_ms=\d+-\d+ microsoft_ms=\d+-\d+ /);
});

test('one slow Microsoft reply is repeated and the late copy is ignored', async () => {
  const run = nativeFixture();
  let posts = 0;
  const result = await run(await run.redirect(), serve({ track: srv3(509), candidate: limited(60), fallback: () => limited(60) }), {},
    call => microsoft(() => {}, ++posts === 1 ? 4500 : 500)(call));
  assertComplete(result, () => false, 509);
  assert.ok(result.finishedAt < 4500, 'Finished at ' + result.finishedAt);
  assert.ok(result.backup.length <= 6);
});

test('the update-in-place module points at a pinned copy of the current script', () => {
  const root = path.join(__dirname, '../..');
  const module = fs.readFileSync(path.join(root, 'youtube-chinese-subtitles.sgmodule'), 'utf8');
  const script = fs.readFileSync(path.join(root, 'hybrid-auto/timedtext-hans.js'), 'utf8');
  assert.match(module, /script-path=https:\/\/raw\.githubusercontent\.com\/Stewie-code\/YouTube-Chinese-Subtitles\/[0-9a-f]{40}\/hybrid-auto\/timedtext-hans\.js\n/);
  const version = /^#!version=(\d+\.\d+\.\d+)$/m.exec(module)[1];
  assert.ok(script.includes('[YT Auto ' + version + ']'), 'Module and script versions differ');
});

// Translate any line through Google, for sources other than the English cues.
function googleLines(translate, delay = 300) {
  return call => {
    const query = new URLSearchParams(call.method === 'post' ? call.body : new URL(call.url).search).get('q');
    return ok(JSON.stringify([query.split('\n').map(line => {
      const [, mark, text] = /^(〔\d+〕)?(.*)$/.exec(line);
      return [(mark || '') + translate(text) + '\n'];
    })]), delay);
  };
}
const plainTrack = lines => '<timedtext format="3"><head></head><body>' +
  lines.map((text, i) => '<p t="' + i * 3000 + '" d="2900">' + text + '</p>').join('') + '</body></timedtext>';
const manual = clean.replace('&kind=asr', '');

test('a uniformly slow Microsoft does not double the number of requests', async () => {
  for (const delay of [1500, 2200, 2600]) {
    const run = nativeFixture();
    const active = [];
    let peak = 0;
    const result = await run(await run.redirect(), serve({ candidate: limited(60), sourceDelay: 1000, fallback: () => limited(60) }), {}, call => {
      active.push(call.at + delay);
      peak = Math.max(peak, active.filter(end => end > call.at).length);
      return microsoft(() => {}, delay)(call);
    });
    assert.ok(peak <= 8, 'Peak ' + peak);
    assert.ok(result.backup.length <= 14, delay + ' ms sent ' + result.backup.length);
  }
});

test('one bad or timed-out Microsoft request does not pause the service', async () => {
  for (const [status, paused] of [[400, false], [408, false], [500, false], [429, true], [403, true]]) {
    const store = new Map(), run = nativeFixture(store);
    let posts = 0;
    const result = await run(await run.redirect(), serve({ track: srv3(400), candidate: limited(60), fallback: () => limited(60) }), {},
      call => ++posts === 1 ? { statusCode: status, body: '' } : microsoft()(call));
    assert.equal(store.has('yt-sr-auto-ms-pause-1'), paused, String(status));
    assert.match(result.logs.at(-1), new RegExp('ms_failures=.*http_' + status));
    if (status === 408 || status === 500) assertComplete(result, () => false, 400);
  }
});

test('a paused Microsoft is visible in the log', async () => {
  const store = new Map([['yt-sr-auto-ms-pause-1', JSON.stringify({ until: 1_030_000 })]]), run = nativeFixture(store);
  const result = await run(await run.redirect(), serve({ track: srv3(20), candidate: limited(60), fallback: () => limited(60) }));
  assert.equal(result.backup.length, 0);
  assert.match(result.logs.at(-1), / ms_pause_s=\d+ .*ms_failures=paused/);
  assert.match(result.output.response.body, /翻译限流/);
});

test('a short name survives a request for a single line', async () => {
  const run = nativeFixture();
  const url = manual + '&tlang=zh-Hant';
  const result = await run(await run.redirect(url), serve({
    source: manual, url, track: plainTrack(['Hello there my friend', 'GPT-5']), candidate: limited(60),
    fallback: googleLines(text => text === 'GPT-5' ? text : '你好')
  }));
  assert.match(tag(result), /^translated;.*cues=2\/2/);
});

test('an echoed Japanese line is not Chinese, but a Japanese title inside Chinese is', async () => {
  const run = nativeFixture();
  const echo = 'これは本当に大きな問題だと思います';
  const url = manual + '&tlang=zh-Hant';
  const handler = serve({
    source: manual, url, track: plainTrack([echo, '東京大学', '映画を見た']), candidate: limited(60),
    fallback: googleLines(text => text === echo ? echo : text === '東京大学' ? '東京大學' : '我看了電影《となり》這部片')
  });
  const first = await run(await run.redirect(url), handler);
  const result = await run(first.output.response.headers.Location, handler);
  assert.match(tag(result), /^partial;.*cues=2\/3/);
  assert.match(result.output.response.body, /东京大学/);
  assert.match(result.output.response.body, /我看了电影《となり》这部片/);
});

test('a retry takes over from a script that was killed', async () => {
  const store = new Map(), run = nativeFixture(store);
  const marker = await run.redirect();
  const [key, value] = [...store].find(([, text]) => text.includes('"phase":"redirect"'));
  store.set(key, JSON.stringify({ ...JSON.parse(value), phase: 'working', owner: 'killed', workingUntil: 1_009_000 }));
  run.advance(8000);
  const result = await run(marker, serve({ track: srv3(20), candidate: ok(official(20)), sourceDelay: 500 }));
  assertComplete(result, () => true, 20);
  assert.ok(result.finishedAt < 3000, String(result.finishedAt));
});

test('the generated script matches its source', () => {
  const root = path.join(__dirname, '../..');
  const output = path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'yt-hans-')), 'timedtext-hans.js');
  require('node:child_process').execFileSync(process.execPath, [path.join(root, 'scripts/build-simplified.cjs'), 'hybrid-auto/timedtext.js', output]);
  const same = fs.readFileSync(output, 'utf8') === fs.readFileSync(path.join(root, 'hybrid-auto/timedtext-hans.js'), 'utf8');
  fs.rmSync(path.dirname(output), { recursive: true });
  assert.ok(same, 'Run scripts/build-simplified.cjs');
});
