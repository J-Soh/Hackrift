// Run against your local Next.js server. Fixture schema is documented in BACKEND_SETUP.md.
// The team's evaluation dataset belongs to Clement; this script does not change it.
declare const process:{env:Record<string,string|undefined>;exitCode?:number};
export type EvalCase={name:string;request:Record<string,unknown>;expected:Record<string,{status:string;vendor_original?:string|null;changed_from?:string;must_never_say?:string[]}>};
import {banned} from '../lib/guardrails';
type EvalItem = { question_id: string; status: string; vendor_original?: string | null; changed_from?: { option_id: string }; summary_en: string; readback_vendor: string };
type EvalResponse = { items: EvalItem[] };
import {isLang} from '../lib/status';
export async function evaluate(cases:EvalCase[],base='http://localhost:3000'){
 let passed=0;for(const c of cases){let pass=true;for(let n=0;n<3;n++){try{const res=await fetch(`${base.replace(/\/$/,'')}/api/summary`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(c.request)});if(!res.ok)throw Error();const x:EvalResponse=await res.json();for(const [id,e] of Object.entries(c.expected)){const i=x.items.find(a=>a.question_id===id);const lang=(c.request.language_pair as {vendor?:unknown})?.vendor;if(!i||i.status!==e.status||('vendor_original'in e&&i.vendor_original!==e.vendor_original)||('changed_from'in e&&i.changed_from?.option_id!==e.changed_from)||banned(i.summary_en)||banned(i.readback_vendor,isLang(lang)?lang:undefined)||(e.must_never_say||[]).some(s=>i.summary_en.toLowerCase().includes(s.toLowerCase())))throw Error();}}catch{pass=false;}}
 console.log(`${pass?'PASS':'FAIL'} ${c.name}`);if(pass)passed++;}console.log(`${passed}/${cases.length} cases passed (3 runs per case)`);if(passed!==cases.length)process.exitCode=1;return {passed,total:cases.length};
}
