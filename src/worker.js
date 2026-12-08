const windowStart = '2026-12-08';
const windowEnd = '2027-12-31';
const months = 'January February March April May June July August September October November December'.split(' ');
const monthNumber = word => months.findIndex(month => month.toLowerCase().startsWith(word.toLowerCase())) + 1;
const date = (year,month,day) => [year,String(+month).padStart(2,'0'),String(+day).padStart(2,'0')].join('-');
function valid(value) {
  const instant = new Date(value);
  return /^\d{4}-\d\d-\d\d$/.test(value) && Number.isFinite(+instant) && instant.toISOString().slice(0,10) === value;
}
function range(year, m1, d1, m2, d2) {
  const from = date(+year,m1,d1);
  const to = date(+year + (+m2 < +m1 ? 1 : 0),m2,d2);
  return valid(from) && valid(to) && from <= to ? {from,to} : null;
}
function htmlText(html) {
  return html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ')
    .replace(/<[^>]+>/g,' ').replace(/&(?:ndash|mdash);|&#(?:8211|8212);/gi,'-')
    .replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&')
    .normalize('NFKC').replace(/[–—−～~]/g,'-').replace(/\s+/g,' ');
}
const monthPattern = '(' + months.map(month => month.slice(0,3) + '(?:' + month.slice(3) + ')?').join('|') + ')\\.?';
const day = '(\\d{1,2})(?:st|nd|rd|th)?(?:\\s*\\([A-Za-z.]+\\))?';
const join = '\\s*(?:-|to|and)\\s*';
const english = new RegExp(monthPattern+'\\s+'+day+join+'(?:'+monthPattern+'\\s+)?'+day+'\\s*,?\\s*(20\\d\\d)\\b','i');
const reverse = new RegExp(day+'(?:\\s+'+monthPattern+')?'+join+day+'\\s+'+monthPattern+'\\s*,?\\s*(20\\d\\d)\\b','i');

export function parseDates(html,event) {
  const {format,anchor} = event;
  let content = htmlText(html);
  if (anchor) {
    const at = content.toLowerCase().indexOf(anchor.toLowerCase());
    if (at === -1) return null;
    content = content.slice(at,at+anchor.length+220);
  }
  let match;
  switch (format) {
    case 'english':
      match = content.match(english);
      return match && range(match[5],monthNumber(match[1]),match[2],monthNumber(match[3] || match[1]),match[4]);
    case 'reverse':
      match = content.match(reverse);
      return match && range(match[5],monthNumber(match[2] || match[4]),match[1],monthNumber(match[4]),match[3]);
    case 'taiwan':
      match = content.match(/\b(20\d\d)\s*\/?\s*(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\([^)]{1,5}\))?\s*-\s*(?:(\d{1,2})\s*\/\s*)?(\d{1,2})\b/);
      return match && range(match[1],match[2],match[3],match[4] || match[2],match[5]);
    case 'cjk':
      match = content.match(/(20\d\d)年\s*(\d{1,2})月\s*(\d{1,2})日(?:\s*\([^)]{1,5}\))?\s*-\s*(?:(\d{1,2})月\s*)?(\d{1,2})日/);
      return match && range(match[1],match[2],match[3],match[4] || match[2],match[5]);
    case 'daily':
      match = [...content.matchAll(new RegExp('\\b(\\d{1,2})\\s+'+monthPattern+'\\s+(20\\d\\d)\\s*:','gi'))];
      return match.length >= 2 ? range(match[0][3],monthNumber(match[0][2]),match[0][1],monthNumber(match.at(-1)[2]),match.at(-1)[1]) : null;
    case 'ymd':
      match = [...content.matchAll(/\b(20\d\d)\.(\d\d)\.(\d\d)\s+\d\d:/g)];
      return match.length >= 2 ? range(match[0][1],match[0][2],match[0][3],match.at(-1)[2],match.at(-1)[3]) : null;
    case 'himss': {
      const year = content.match(english)?.[5];
      match = content.match(/Conference\s*&\s*Exhibition\s*:\s*\w+,\s*([A-Za-z]+)\s+(\d{1,2})\s*-\s*\w+,\s*([A-Za-z]+)\s+(\d{1,2})/i);
      return match && year && range(year,monthNumber(match[1]),match[2],monthNumber(match[3]),match[4]);
    }
    default:
      return null;
  }
}

const abilitiesUrl = 'https://www.abilities.com/';
const whxUrl = 'https://www.worldhealthexpo.com/';
const calendarSources = [abilitiesUrl,whxUrl];
const placeNames = {
  'Los Angeles':'美國・洛杉磯','New York Metro':'美國・紐約都會區','Chicago':'美國・芝加哥',
  'Phoenix':'美國・鳳凰城','Orlando':'美國・奧蘭多','Houston':'美國・休士頓',
  'Bangkok':'泰國・曼谷','Dubai':'阿聯・杜拜','Jakarta':'印尼・雅加達','Johannesburg':'南非・約翰尼斯堡',
  'Kuala Lumpur':'馬來西亞・吉隆坡','Lagos':'奈及利亞・拉哥斯','Miami':'美國・邁阿密',
  'Nairobi':'肯亞・奈洛比','Osaka':'日本・大阪'
};
const calendarCities = Object.keys(placeNames).join('|');
export function discoverCalendar(html,url) {
  const listings = [];
  const abilities = url === abilitiesUrl;
  for (const anchor of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const linkLabel = htmlText(anchor[2]).trim();
    const pattern = abilities ? new RegExp('^('+calendarCities+')$','i') : new RegExp('\\bWHX\\s+('+calendarCities+')\\s+(?=\\d)','i');
    const label = linkLabel.match(pattern)?.[1];
    if (!label) continue;
    const key = label.toLowerCase().replaceAll(' ','-');
    const location = placeNames[Object.keys(placeNames).find(city => city.toLowerCase() === label.toLowerCase())];
    const dates = parseDates(abilities ? html.slice(anchor.index + anchor[0].length,anchor.index + anchor[0].length + 1400) : linkLabel,
      {format:abilities ? 'english' : 'reverse'});
    if (!dates || dates.to < windowStart || dates.from > windowEnd) continue;
    let link;
    try {link = new URL(anchor[1],url);} catch {continue;}
    if (link.origin !== new URL(url).origin) continue;
    const prefix = abilities ? 'ability-' : 'whx-';
    if (catalog.some(event => event.id === prefix+key || (event.from === dates.from && event.url === url))) continue;
    listings.push({id:prefix+key,name:(abilities ? 'Abilities Expo ' : 'WHX ')+location.split('・')[1]+(abilities ? '輔具展' : '世界健康博覽會'),
      original:label,city:location,venue:'',region:'國外',topics:[abilities ? '輔具' : '智慧醫療'],...dates,url:link.href,status:'synced'});
  }
  return [...new Map(listings.map(event => [event.id,event])).values()];
}

async function readSource(url) {
  try {
    const reply = await fetch(url,{signal:AbortSignal.timeout(3500),headers:{accept:'text/html'}});
    return reply.ok && reply.headers.get('content-type')?.includes('text/html') ? await reply.text() : '';
  } catch {
    return '';
  }
}
async function refresh(previous) {
  const sources = [...new Set([...catalog.filter(event => event.format).map(event => event.url),...calendarSources])];
  const pages = new Map();
  for (let offset = 0; offset < sources.length; offset += 6) {
    await Promise.all(sources.slice(offset,offset+6).map(async url => pages.set(url,await readSource(url))));
  }
  const last = new Map(previous?.events.map(event => [event.id,event]));
  const events = catalog.map(event => {
    const html = pages.get(event.url);
    const parsed = html && parseDates(html,event);
    const year = event.from?.slice(0,4) || '2027';
    if (parsed && parsed.from.startsWith(year) && parsed.to >= windowStart && parsed.from <= windowEnd) {
      return {...event,...parsed,note:event.from ? event.note : '',status:'synced'};
    }
    const saved = last.get(event.id);
    return saved?.from && ['synced','stale'].includes(saved.status) ? {...event,from:saved.from,to:saved.to,status:'stale'} : event;
  });
  for (const url of calendarSources) {
    const html = pages.get(url);
    if (html) events.push(...discoverCalendar(html,url));
    const prefix = url === abilitiesUrl ? 'ability-' : 'whx-';
    for (const [id,prior] of last) {
      if (id.startsWith(prefix) && !events.some(event => event.id === id)) events.push({...prior,status:'stale'});
    }
  }
  return {events,checkedAt:new Date().toISOString()};
}
const fallback = {events:catalog,checkedAt:null};
const pending = new Map();
async function getCatalog(origin,ctx) {
  const cache = globalThis.caches?.default;
  const key = new Request(origin+'/cache/exhibitions-v2');
  const previous = await cache?.match(key).then(res => res?.json()).catch(() => undefined);
  if (!previous || Date.now()-Date.parse(previous.checkedAt) >= 6*3600000) {
    if (!pending.has(origin)) {
      const work = refresh(previous).then(data =>
        cache?.put(key,Response.json(data,{headers:{'Cache-Control':'public, max-age=2592000'}}))
      ).catch(() => {}).finally(() => pending.delete(origin));
      pending.set(origin,work);
    }
    ctx.waitUntil(pending.get(origin));
  }
  return previous || fallback;
}

export default {
  async fetch(request,env,ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/events') {
      return Response.json(await getCatalog(url.origin,ctx),{headers:{'Cache-Control':'no-store'}});
    }
    if (url.pathname !== '/') return new Response('找不到頁面',{status:404});
    return new Response(page.replace('/* INITIAL_CATALOG */ null',JSON.stringify(fallback).replaceAll('<','\\u003c')),
      {headers:{'Content-Type':'text/html; charset=utf-8'}});
  }
};

export {refresh as refreshExhibitions};
