// Offline only. No credentials, environment discovery or transport.
import { readFileSync } from 'node:fs';
const {operations,...summary}=JSON.parse(readFileSync('generated/live-plan.json'));
const ids=process.argv.slice(2);
if(ids.some(id=>!operations.some(o=>o.id===id)))throw Error('Expected only exact Mist operation IDs. Live execution is unavailable.');
console.log(JSON.stringify(ids.length?{mode:'plan',operations:operations.filter(o=>ids.includes(o.id))}:summary,null,2));
