// Offline JavaScriptCore integration check. The harness follows each Location
// explicitly and provides synthetic Shadowrocket callbacks and a virtual clock.
import Foundation
import JavaScriptCore

guard CommandLine.arguments.count == 2 else {
    fputs("usage: swift JSCAuto.swift PATH_TO_SHADOWROCKET_HANS_JS\n", stderr)
    exit(2)
}
let script = try String(contentsOfFile: CommandLine.arguments[1], encoding: .utf8)
let total = 1716
let durationMS = 5_189_000
let firstReady = 1340
let source = "https://www.youtube.com/api/timedtext?v=NativeTest1&sig=a%2Fb+z&lang=en&format=srv3&kind=asr"
let target = source + "&tlang=zh-Hant"

func check(_ condition: Bool, _ message: String) {
    if !condition {
        fputs("FAILED: \(message)\n", stderr)
        exit(1)
    }
}

final class Timeline: NSObject, XMLParserDelegate {
    private var rows: [(start: Int, duration: Int, text: String)] = []
    private var start = -1
    private var length = -1
    private var text = ""

    func parser(_ parser: XMLParser, didStartElement elementName: String,
                namespaceURI: String?, qualifiedName qName: String?,
                attributes attrs: [String: String]) {
        if elementName == "p" {
            start = Int(attrs["t"] ?? "") ?? -1
            length = Int(attrs["d"] ?? "") ?? -1
            text = ""
        }
    }
    func parser(_ parser: XMLParser, foundCharacters string: String) { text += string }
    func parser(_ parser: XMLParser, didEndElement elementName: String,
                namespaceURI: String?, qualifiedName qName: String?) {
        if elementName == "p" && !text.isEmpty { rows.append((start, length, text)) }
    }
    func verify(_ body: String) {
        let parser = XMLParser(data: Data(body.utf8))
        parser.delegate = self
        parser.shouldResolveExternalEntities = false
        check(parser.parse(), "invalid subtitle XML")
        check(rows.count == total, "expected \(total) visible cues, got \(rows.count)")
        for (index, row) in rows.enumerated() {
            let id = index + 1
            let startMS = index * durationMS / total
            check(row.start == startMS && row.duration == id * durationMS / total - startMS,
                  "unexpected timing for cue \(id)")
            check(row.text == "这是补译节目 \(id)", "unexpected Simplified text for cue \(id)")
        }
    }
}

let fixture = #"""
var out=[], logs=[], calls=[], sent=[], times=[], events=[], errors=[], nextID=0, dropped=0;
var $request={method:"GET",url:requested,headers:{
  "User-Agent":"JSC fixture", Cookie:"not-for-logging", Authorization:"private-only"
}};
var $argument="mode=single&debug=translate";
var $persistentStore={
  read(key){return records[key]??null;},
  write(value,key){records[key]=value;return true;}
};
var console={log(message){logs.push(String(message));}};
var $done=value=>out.push(value);
Date.now=()=>clock;
function setTimeout(fn,delay=0) {
  events.push({id:++nextID,ts:clock+delay,fn});
  return nextID;
}
function clearTimeout(id){events=events.filter(t=>t.id!==id);}
function step(){
  events.sort((a,b)=>a.ts-b.ts||a.id-b.id);
  const e=events.shift();
  if(!e)return false;
  clock=e.ts;e.fn();return true;
}

function xml() {
  const parts=['<?xml version="1.0" encoding="utf-8"?><timedtext format="3"><head><ws id="1" mh="2"/><wp id="1" ap="6"/></head><body><w t="0" id="1" wp="1" ws="1"/>'];
  for(let id=1;id<=total;id++){
    const t=Math.floor((id-1)*durationMS/total);
    const d=Math.floor(id*durationMS/total)-t;
    parts.push('<p t="'+t+'" d="'+d+'" w="1"><s>English cue '+id+'</s><s t="300"> with a sample line.</s></p>');
  }
  return parts.join('')+'</body></timedtext>';
}
function http(method) {
  return function(opts,cb) {
    if(opts.policy!=="DIRECT")errors.push("unexpected policy");
    if(opts.url.includes("__sryt="))errors.push("internal marker escaped");
    if(/not-for-logging|private-only/.test(JSON.stringify(opts)))errors.push("private header forwarded");
    const schedule=(delay,status,body,headers={})=>
      setTimeout(()=>cb(null,{statusCode:status,headers},body),delay);
    if(method==="get" && opts.url===source){
      calls.push("source");times.push(clock);
      return schedule(round===1?1006:1660,200,xml());
    }
    if(method==="get" && opts.url===target){
      calls.push("official");times.push(clock);
      return schedule(1005,429,"",{"Retry-After":"60"});
    }
    if(!opts.url.startsWith("https://translate.googleapis.com/translate_a/single?")){
      errors.push("unexpected HTTP destination");return schedule(0,400,"");
    }
    if(/NativeTest1|a%2Fb[+]z/.test(JSON.stringify(opts)))errors.push("source identity sent to translator");
    calls.push(method);
    const q=decodeURIComponent((/(?:^|[?&])q=([^&]+)/.exec(opts.body||opts.url)||[])[1]||"");
    const rows=[];
    let usable=0;
    for(const hit of q.matchAll(/(?:〔([0-9]+)〕)?English cue ([0-9]+)/g)){
      const id=Number(hit[2]);
      sent.push(id);
      // The boundary batch keeps every marker to avoid losing its last good
      // line. Requests entirely within the missing suffix time out in round 1.
      const translate=round===2||id<=firstReady;
      if(translate)usable++;
      rows.push([(hit[1]?"〔"+hit[1]+"〕":"")+(translate?"這是補譯節目 "+id:"")]);
    }
    if(!rows.length)errors.push("unrecognized translation input");
    if(!usable){dropped++;return;}
    return schedule(1500,200,JSON.stringify([rows]));
  };
}
var $httpClient={get:http("get"),post:http("post")};
"""#

struct Reply {
    let body: String
    let location: String
    let status: Int
    let calls: [String]
    let submitted: [Int]
    let dropped: Int
    let elapsed: Int
    let logs: [String]
}

var records: [String: String] = [:]
var now = 1_000_000

// Every invocation gets a new JSContext. Only simulated persistent storage and
// wall time carry over between requests, including the two different markers.
func run(_ url: String, round: Int = 0) -> Reply {
    let ctx = JSContext()!
    ctx.exceptionHandler = { _, error in
        fputs("JavaScript failure: \(error?.toString() ?? "")\n", stderr)
        exit(1)
    }
    let globals: [String: Any] = [
        "requested": url, "source": source, "target": target, "round": round,
        "total": total, "durationMS": durationMS, "firstReady": firstReady,
        "records": records, "clock": now
    ]
    let json = String(data: try! JSONSerialization.data(withJSONObject: globals), encoding: .utf8)!
    ctx.evaluateScript("Object.assign(this, \(json));")
    ctx.evaluateScript(fixture)
    ctx.evaluateScript(script)
    for _ in 0..<300 {
        if ctx.evaluateScript("out.length>0")!.toBool() { break }
        if !ctx.evaluateScript("step()")!.toBool() { break }
    }
    check(ctx.evaluateScript("out.length")!.toInt32() == 1, "expected one callback")
    check(ctx.evaluateScript("errors.length")!.toInt32() == 0, ctx.evaluateScript("errors.join(',')")!.toString()!)
    check(ctx.evaluateScript("times.length<2 || times.every(t=>t===times[0])")!.toBool(), "requests not parallel")
    check(ctx.evaluateScript("!/(https?:|NativeTest1|sample line|not-for-logging|private-only|補譯)/.test(logs.join(' '))")!.toBool(),
          "logs exposed private content")
    check(ctx.evaluateScript("!/(NativeTest1|a%2Fb|not-for-logging|private-only)/.test(JSON.stringify(records))")!.toBool(),
          "persistent state exposed request information")
    records = ctx.evaluateScript("records")!.toDictionary() as! [String: String]
    let elapsed = Int(ctx.evaluateScript("clock")!.toInt32()) - now
    check(elapsed < 12_000, "per-request script timeout exceeded")
    now += elapsed
    if url == source {
        check(ctx.evaluateScript("JSON.stringify(out[0])==='{}'")!.toBool(), "original CC modified")
    }
    let sent = ctx.evaluateScript("sent")!.toArray() as! [NSNumber]
    return Reply(
        body: ctx.evaluateScript("out[0]?.response?.body??''")!.toString()!,
        location: ctx.evaluateScript("out[0]?.response?.headers?.Location??''")!.toString()!,
        status: Int(ctx.evaluateScript("out[0]?.response?.status??0")!.toInt32()),
        calls: ctx.evaluateScript("calls")!.toArray() as! [String],
        submitted: sent.map { $0.intValue },
        dropped: Int(ctx.evaluateScript("dropped")!.toInt32()),
        elapsed: elapsed,
        logs: ctx.evaluateScript("logs")!.toArray() as! [String]
    )
}

let initial = run(target)
check(initial.status == 302 && initial.location.hasPrefix(source + "&__sryt=") && initial.calls.isEmpty,
      "expected a local redirect from one translation choice")
let progress = run(initial.location, round: 1)
print("Round 1", progress.logs, "modeled ms", progress.elapsed)
check(progress.dropped > 0, "timeout path not exercised")
check(progress.calls.filter { $0 == "source" }.count == 1, "first source request")
check(progress.calls.filter { $0 == "official" }.count == 1, "first official request")
check(progress.status == 302 && progress.location.hasPrefix(source + "&__sryt=") &&
      progress.location != initial.location, "expected a distinct continuation marker")
check(progress.body.isEmpty, "progress should redirect without delivering a placeholder")
let final = run(progress.location, round: 2)
print("Round 2", final.logs, "modeled ms", final.elapsed)
check(final.status == 200, "no final response after following the second redirect")
check(final.calls.filter { $0 == "source" }.count == 1, "continuation source request")
check(!final.calls.contains("official"), "the official endpoint must stay paused")
check(final.submitted.sorted() == Array((firstReady + 1)...total), "expected exactly 376 uncached items")
Timeline().verify(final.body)
now += 1853
let replay = run(progress.location)
check(replay.status == 200 && replay.body == final.body && replay.calls.isEmpty, "same-marker replay must reuse the complete response")
check(run(source).calls.isEmpty, "ordinary English CC generated HTTP requests")
print("OK: one selection, two simulated 302 follows, 1340 cached + 376 new, 1716 Simplified cues with exact timing, replay and English CC untouched")
