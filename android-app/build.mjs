// Builds www/ for the Android app from the web app (../index.html) and puts the AdMob ids in place.
//   node build.mjs      (npm run sync also copies the result into the Android project)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.join(here, 'ads.config.json'), 'utf8'));
for(const k of ['appId', 'bannerId']) if(!/^ca-app-pub-\d+[~/]\d+$/.test(cfg[k] || '')) throw new Error(`ads.config.json: ${k} is not an AdMob id`);
if(!cfg.appId.includes('~') || !cfg.bannerId.includes('/')) throw new Error('ads.config.json: appId has ~, bannerId has /');

let html = fs.readFileSync(path.join(here, '..', 'index.html'), 'utf8');
const END = '</body>';
if(html.split(END).length !== 2) throw new Error('index.html: expected exactly one </body>');
const add = `<style>body{padding-bottom:var(--ad-h,0px)}</style>
<script>window.ADS_CONFIG=${JSON.stringify({testing: !!cfg.testing, bannerId: cfg.bannerId})};</script>
<script src="ads.js"></script>
`;
html = html.replace(END, add + END);

const www = path.join(here, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www);
fs.writeFileSync(path.join(www, 'index.html'), html);
fs.copyFileSync(path.join(here, 'ads.js'), path.join(www, 'ads.js'));

// The AdMob application id lives in the Android resources.
const strings = path.join(here, 'android', 'app', 'src', 'main', 'res', 'values', 'strings.xml');
if(fs.existsSync(strings)){
  let xml = fs.readFileSync(strings, 'utf8');
  const tag = `<string name="admob_app_id">${cfg.appId}</string>`;
  xml = /<string name="admob_app_id">[^<]*<\/string>/.test(xml)
    ? xml.replace(/<string name="admob_app_id">[^<]*<\/string>/, tag)
    : xml.replace('</resources>', `    ${tag}\n</resources>`);
  fs.writeFileSync(strings, xml);
}
console.log(`www/ built (${(html.length / 1e6).toFixed(1)} MB), ads ${cfg.testing ? 'in TEST mode' : 'LIVE'}`);
