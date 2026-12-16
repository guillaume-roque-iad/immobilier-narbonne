import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
// First appearance in Git: 75c828e (FR), 0d4341b (EN/ES).
const published='2026-12-16';
const records=JSON.parse(readFileSync(new URL('./guide-dates.json',import.meta.url)));
// Track editorial text and sources independently of markup, metadata and build time.
export function guideDates(route,blocks,refs){
 const text=blocks.join(' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 const hash=createHash('sha256').update(text+'\n'+refs).digest('hex');
 const record=records[route];
 if(record?.hash!==hash)throw Error('Editorial change: record the actual revision date and hash in guide-dates.json for '+route+' '+hash);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(record.modified)||record.modified<published)throw Error('Revision date '+route);
 return {published,modified:record.modified};
}
