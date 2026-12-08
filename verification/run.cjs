/* eslint-disable @typescript-eslint/no-require-imports -- This CommonJS verification script loads compiled CommonJS modules at runtime. */
// Run from the root of your Next.js repo. Uses its installed TypeScript compiler.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const root=process.cwd(),out=fs.mkdtempSync(path.join(os.tmpdir(),'allergybridge-'));
const files=['lib/status.ts','lib/guardrails.ts','lib/llm.ts','lib/prompts.ts','lib/demoCache.ts','app/api/questions/route.ts','app/api/summary/route.ts','scripts/eval.ts'];
try {
 const compiler=path.join(root,'node_modules','typescript','bin','tsc');
 const args=['--strict','--skipLibCheck','--target','ES2022','--module','commonjs','--lib','ES2022,DOM','--outDir',out,...files];
 if(fs.existsSync(compiler))cp.execFileSync(process.execPath,[compiler,...args],{stdio:'inherit'});
 else cp.execFileSync(process.platform==='win32'?'tsc.cmd':'tsc',args,{stdio:'inherit',shell:process.platform==='win32'});
 if(process.argv[2]==='eval') {
  const f=process.argv[3]||'tests/cases.json';
  const cases=JSON.parse(fs.readFileSync(f,'utf8'));
  if(!Array.isArray(cases)||!cases.length||cases.some(c=>!c.name||!c.request||!c.expected||!Object.keys(c.expected).length))throw Error('Evaluation fixture must follow documented schema');
  // eval makes real API calls if local server uses live credentials.
  require(path.join(out,'scripts/eval.js')).evaluate(cases,process.env.EVAL_BASE_URL||'http://localhost:3000').catch(()=>{process.exitCode=1;}).finally(()=>fs.rmSync(out,{recursive:true,force:true}));
 }else{
  cp.execFileSync(process.execPath,['--test','verification/backend.test.cjs'],{stdio:'inherit',env:{...process.env,BACKEND_BUILD:out,ADAPTION_API_KEY:'',BACKUP_API_KEY:''}});
  fs.rmSync(out,{recursive:true,force:true});
 }
}catch(e){fs.rmSync(out,{recursive:true,force:true});console.error('Verification failed:',e.message);process.exitCode=1;}
