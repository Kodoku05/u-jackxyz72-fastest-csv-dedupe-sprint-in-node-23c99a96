// Fastest CSV Dedupe Sprint in Node
// Writes the entry text (a complete Node program, main.mjs) to entry.txt.
// Deterministic: every run emits the identical 996-character program.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = `// CSV dedupe (main.mjs): one read, one pass, one write.
// Header once unchanged; exact duplicates dropped, first
// occurrence/order kept; whole lines compared, never
// parsed/trimmed — quoted commas survive untouched.
import {readFileSync as rd,writeFileSync as wr,readdirSync} from 'node:fs';
const id=process.argv[2]??readdirSync('/input')
  .find(f=>f.endsWith('.in')).slice(0,-3);
const text=rd(\`/input/\${id}.in\`,'utf8');
const seen=new Set(),out=[];
let start=0,header=true;
while(start<text.length){
  let end=text.indexOf('\\n',start);
  if(end<0)end=text.length; // no final newline
  const line=text.slice(start,end);
  if(header){out.push(line);header=false;} // header: never deduped
  else if(!seen.has(line)){seen.add(line);out.push(line);}
  start=end+1;
}
// Ending at text.length ignores one trailing empty line,
// yet keeps a real empty row once. O(n) time,
// O(unique) memory: Set lookup/row, one join, one write.
wr(\`/output/\${id}.out\`,out.length?out.join('\\n')+'\\n':'');
`;

function main(): void {
  if (ENTRY.length < 1 || ENTRY.length > 1000) {
    throw new Error(`entry must be 1-1000 characters, got ${ENTRY.length}`);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), ENTRY, "utf8");
}

try {
  main();
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
