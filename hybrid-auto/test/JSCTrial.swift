import Foundation
import JavaScriptCore

let arguments = CommandLine.arguments
guard arguments.count == 2 || arguments.count == 3 else {
    print("usage: JSCTrial PATH_TO_SHADOWROCKET_HANS_JS [--legacy]")
    exit(2)
}
let legacy = arguments.contains("--legacy")
let bundle = try String(contentsOfFile: arguments[1], encoding:.utf8)
let total = 1716
let duration = 5_189_000
let missing = 412
let base = "https://www.youtube.com/api/timedtext?v=NativeTest1&sig=a%2Fb+z&lang=en&format=srv3&kind=asr"
let selected = base + "&tlang=zh-Hant"
func check(_ condition: Bool, _ message: String) {
    if !condition { fputs("FAILED: " + message + "\n", stderr); exit(1) }
}

final class Timeline : NSObject, XMLParserDelegate {
    var cues = [(start: Int, duration: Int, text: String)]()
    private var active = false
    private var start = 0
    private var length = 0
    private var phrase = ""
    func parser(_ parser: XMLParser, didStartElement elementName: String, namespaceURI: String?, qualifiedName qName: String?, attributes attributeDict: [String : String]) {
        if elementName == "p" {
            active = true
            start = Int(attributeDict["t"] ?? "") ?? -1
            length = Int(attributeDict["d"] ?? "") ?? -1
            phrase = ""
        }
    }
    func parser(_ parser: XMLParser, foundCharacters string: String) {
        if active { phrase.append(string) }
    }
    func parser(_ parser: XMLParser, didEndElement elementName: String, namespaceURI: String?, qualifiedName qName: String?) {
        if elementName == "p" {
            if !phrase.isEmpty { cues.append((start,length,phrase)) }
            active = false
        }
    }
    func verify(_ body:String, scenario:String) {
        let doc = XMLParser(data: Data(body.utf8))
        doc.delegate = self
        doc.shouldResolveExternalEntities = false
        check(doc.parse(), "invalid XML")
        check(cues.count == total, "expected \(total) visible cues, got \(cues.count)")
        for (index,cue) in cues.enumerated() {
            let id = index+1
            let native = !legacy && (scenario=="full" || (scenario=="gap" && id != missing))
            let expected = native ? "欢迎收看繁体节目 \(id)" : "这是补译节目 \(id)"
            let start = index * duration / total
            check(cue.start == start && cue.duration == id * duration / total - start,"cue \(id) timing")
            check(cue.text == expected,"cue \(id) text \(cue.text.prefix(64)) != \(expected)")
        }
    }
}
let fixture = #"""
var errors=[],times=[],calls=[],out=[],events=[],index=0,logs=[],sent=[];
var $argument = "mode=single&debug=translate";
var $request={method:"GET",headers:{"User-Agent":"JSC fixture","Cookie":"not-for-logging","Authorization":"private-only"},url:requested};
var $persistentStore={read(key){return records[key]??null;},write(value,key){records[key]=value;return true;}};
var console={log(message){logs.push(String(message));}};
var $done = value=>{out.push(value)};
Date.now=()=>clock;
function setTimeout(fn,delay=0){events.push({id:++index,ts:clock+delay,fn});return index;}
function clearTimeout(id){events=events.filter(t=>t.id!==id);}
function step(){
  events.sort((a,b)=>a.ts-b.ts||a.id-b.id);
  const e=events.shift(); if(!e)return false;
  clock=e.ts;e.fn();return true;
}
function xml(official) {
   let data=['<?xml version="1.0" encoding="utf-8"?><timedtext format="3"><head><ws id="1" mh="2"/><wp id="1" ap="6"/></head><body><w t="0" id="1" wp="1" ws="1"/>'];
   for(let id=1;id<=1716;id++) {
      if(official && scenario==="gap" && id===412)continue;
      const t=Math.floor((id-1)*5189000/1716);
      const d=Math.floor(id*5189000/1716)-t;
      const text=official ? '<s>歡迎收看繁體節目 '+id+'</s>' : '<s>English cue '+id+'</s><s t="300"> with a sample line.</s>';
      data.push('<p t="'+t+'" d="'+d+'" w="1">'+text+'</p>');
   }
   return data.join('')+'</body></timedtext>';
}
function http(method) {
  return function(opts,cb) {
    if(opts.policy!=="DIRECT")errors.push("unexpected policy");
    if(opts.url.includes("__sryt="))errors.push("leaked internal marker");
    if(/not-for-logging|private-only/.test(JSON.stringify(opts)))errors.push("private header forwarded");
    const schedule=(ts,status,body,headers={})=>setTimeout(()=>cb(null,{statusCode:status,headers},body),ts);
    if(method==="get" && opts.url===base){
      calls.push("source");times.push(clock);return schedule(1400,200,xml(false));
    }
    if(method==="get" && opts.url===target){
      calls.push("official");times.push(clock);
      return scenario==="blocked"?schedule(450,429,"",{"Retry-After":"120"}):schedule(850,200,xml(true));
    }
    if(!opts.url.startsWith("https://translate.googleapis.com/translate_a/single?")) {
       errors.push("unexpected URL");return schedule(0,400,"");
    }
    calls.push(method);
    const q=decodeURIComponent((/(?:^|[?&])q=([^&]+)/.exec(opts.body||opts.url)||[])[1]||"");
    const rows=[];
    for(const hit of q.matchAll(/(?:〔([0-9]+)〕)?English cue ([0-9]+)/g)){
      sent.push(+hit[2]);
      rows.push([(hit[1]?"〔"+hit[1]+"〕":"")+"這是補譯節目 "+hit[2]]);
    }
    if(!rows.length)errors.push("unrecognized Google input");
    return schedule(1500,200,JSON.stringify([rows]));
  };
}
var $httpClient={get:http("get"),post:http("post")};
"""#
struct Call {
    var body:String
    var status:Int
    var location:String
    var sent:[NSNumber]
    var calls:[String]
    var elapsed:Int
    var logs:[String]
}
for scenario in (legacy ? ["blocked"] : ["full","gap","blocked"]) {
    var records=[String:String]()
    var now=1_000_000
    func run(_ url:String) -> Call {
        let ctx=JSContext()!
        ctx.exceptionHandler={_,error in
            print("JS failure",error?.toString() ?? "",error?.forProperty("stack")?.toString() ?? "")
            exit(1)
        }
        for (key,value) in ["base":base,"target":selected,"requested":url,"scenario":scenario] {
            ctx.setObject(value, forKeyedSubscript:key as NSString)
        }
        let json = String(data:try! JSONSerialization.data(withJSONObject:records),encoding:.utf8)!
        ctx.evaluateScript("var records=\(json);var clock=\(now);")
        ctx.evaluateScript(fixture)
        ctx.evaluateScript(bundle)
        for _ in 0..<300 {
            if ctx.evaluateScript("out.length>0")!.toBool() {break}
            if !ctx.evaluateScript("step()")!.toBool() {break}
        }
        check(ctx.evaluateScript("out.length")!.toInt32()==1,"expected one callback")
        check(ctx.evaluateScript("errors.length")!.toInt32()==0,ctx.evaluateScript("errors.join(',')")!.toString()!)
        check(ctx.evaluateScript("times.length<2 || Math.max(...times)===Math.min(...times)")!.toBool(),"not parallel")
        records=ctx.evaluateScript("records")!.toDictionary() as! [String:String]
        let elapsed=Int(ctx.evaluateScript("clock")!.toInt32())-now
        now+=elapsed
        let logs=ctx.evaluateScript("logs")!.toArray() as! [String]
        check(ctx.evaluateScript("!/(https?:|NativeTest1|sample line|not-for-logging|private-only|歡迎|補譯)/.test(logs.join(' '))")!.toBool(),"logs exposed private content")
        let body=ctx.evaluateScript("out[0]?.response?.body??''")!.toString()!
        let status=Int(ctx.evaluateScript("out[0]?.response?.status??0")!.toInt32())
        if url==base {check(ctx.evaluateScript("JSON.stringify(out[0])==='{}'")!.toBool(),"original CC modified")}
        return Call(body:body,status:status,location:ctx.evaluateScript("out[0]?.response?.headers?.Location??''")!.toString()!,
                    sent:ctx.evaluateScript("sent")!.toArray() as! [NSNumber],calls:ctx.evaluateScript("calls")!.toArray() as! [String],elapsed:elapsed,logs:logs)
    }
    let first = run(selected)
    check(first.status==302 && !first.location.isEmpty && first.calls.isEmpty, "expected local 302")
    let reply = run(first.location)
    print(scenario,reply.logs,reply.calls,reply.elapsed)
    check(reply.status==200 && reply.elapsed<12000,"bad status or timing")
    check(reply.calls.filter{$0=="source"}.count==1, "source calls")
    check(reply.calls.filter{$0=="official"}.count==(legacy ? 0 : 1), "official calls")
    let expected = scenario=="full" ? [] : (scenario=="gap" ? [missing] : Array(1...total))
    check(reply.sent.map({$0.intValue}).sorted()==expected,"incorrect Google coverage \(reply.sent.count)")
    Timeline().verify(reply.body,scenario:scenario)
    now += 966
    let replay = run(first.location)
    check(replay.status==200 && replay.body==reply.body && replay.calls.isEmpty,"same-token replay")
    let english = run(base)
    check(english.calls.isEmpty,"English hook sent HTTP calls")
    print("OK",scenario,"parsed \(total)/\(total) Simplified, exact \(duration)ms timeline, Google sent \(reply.sent.count), retry 0 HTTP, CC untouched")
}
