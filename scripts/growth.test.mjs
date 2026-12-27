import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { countEngagement } from '../src/lib/engagement.js';
import { observeActions } from '../src/lib/record-actions.js';
import { remainingTime } from '../src/lib/sandbox-timer.js';

test('sandbox timer respects the lifetime cap, ties, expiry and invalid input', () => {
  assert.deepEqual(remainingTime(120,30,110), {minutes:10,limit:'ttl'});
  assert.deepEqual(remainingTime(120,30,10), {minutes:30,limit:'idle'});
  assert.deepEqual(remainingTime(120,30,90), {minutes:30,limit:'both'});
  assert.deepEqual(remainingTime(120,30,125), {minutes:0,limit:'expired'});
  for (const v of [0,-1,NaN,Infinity,1.5,Number.MAX_VALUE]) assert.equal(remainingTime(120,v,5), null);
});

const routes = {active:['astrbot','hermes','nanobot'],pairs:['hermes-vs-nanobot']};
const origin = 'https://shelldex.com';
function request(page, action, target='', options={}) {
  return new Request(origin + '/_engagement' + (options.search ?? ''), {
    method: options.method ?? 'POST', body: options.body, duplex: 'half',
    headers: {origin,'sec-fetch-site':'same-origin','x-sd-page':page,'x-sd-action':action,
      'x-sd-target':target,...options.headers},
  });
}

test('storage aggregates daily counters and removes stale totals on the next insert', async () => {
  const sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync('scripts/engagement.sql','utf8'));
  sql.exec("INSERT INTO daily_actions VALUES('2001-01-01','astrbot','view','',4)");
  const db = {prepare: stmt => ({bind: (...params) => ({run: () => sql.prepare(stmt).run(...params)})})};
  for (const args of [['astrbot','view'],['astrbot','view'],['astrbot','calculator'],
    ['hermes-vs-nanobot','setup','nanobot'],['compare','compare','astrbot-vs-hermes'],
    ['best-alternatives','setup','hermes'],['nanobot','repository','nanobot']]) {
    assert.equal((await countEngagement(request(...args),db,routes)).status,204);
  }
  const rows = sql.prepare("SELECT * FROM daily_actions ORDER BY total DESC").all();
  assert.equal(rows.length,6);
  assert.equal(rows[0].total,2);
  assert.deepEqual(Object.keys(rows[0]),['day','page','action','target','total']);
  sql.exec(readFileSync('scripts/growth-report.sql','utf8'));
  sql.close();
});

test('a zero-length Worker stream counts once, but a payload is rejected even with a zero length header', async () => {
  let writes = 0;
  const db = {prepare: () => ({bind: () => ({run: () => writes++})})};
  const headers = {'content-length':'0'};
  const empty = request('astrbot','view','',{body:new ReadableStream({start(c){c.close();}}),headers});
  assert.notEqual(empty.body,null);
  assert.equal((await countEngagement(empty,db,routes)).status,204);
  const data = request('astrbot','view','',{body:'no',headers});
  assert.equal((await countEngagement(data,db,routes)).status,400);
  assert.equal(writes,1);
});

test('foreign, invalid and opted-out requests never write', async () => {
  let writes = 0;
  const db = {prepare(){ writes++; throw Error('unexpected write'); }};
  for (const [req,status] of [
    [request('astrbot','view','',{method:'GET'}),405],
    [request('astrbot','view','',{headers:{origin:'https://example.org'}}),403],
    [request('astrbot','view','',{headers:{'sec-fetch-site':'cross-site'}}),403],
    [request('astrbot','view','',{headers:{'sec-gpc':'1'}}),204],
    [request('astrbot','view','',{headers:{dnt:'1'}}),204],
    [request('astrbot','view','',{body:'unexpected'}),400],
    [request('astrbot','view','',{search:'?q=anything'}),400],
    [request('user-input','view'),400],[request('astrbot','other'),400],
    [request('astrbot','calculator','1234'),400],[request('compare','compare','astrbot-vs-unknown'),400],
    [request('compare','compare','astrbot-vs-astrbot'),400],[request('hermes-vs-nanobot','setup','astrbot'),400],
    [request('astrbot','repository','nanobot'),400],
  ]) assert.equal((await countEngagement(req,db,routes)).status,status);
  assert.equal(writes,0);
  assert.equal((await countEngagement(request('astrbot','view'),null,routes)).status,503);
});

test('client sends only catalog headers, once per page and destination, without credentials or referrer paths', () => {
  const listeners = {}, events = [];
  const doc = {visibilityState:'hidden',querySelector: s => s === 'main' ? {dataset:{page:'astrbot'}} : null,
    addEventListener: (k,callback) => {listeners[k]=callback;}};
  const send = async (url,init) => events.push([url,init]);
  for (const nav of [{globalPrivacyControl:true},{doNotTrack:'1'}]) observeActions(doc,nav,send);
  assert.equal(Object.keys(listeners).length,0);
  observeActions(doc,{},send);
  assert.equal(events.length,0);
  doc.visibilityState='visible';
  listeners.visibilitychange();
  listeners.visibilitychange();
  const target = {closest: () => ({dataset:{action:'setup',project:'astrbot'}})};
  listeners.click({target,isTrusted:false});
  assert.equal(events.length,1);
  for (let i=0;i<2;i++) {
    listeners.input({isTrusted:true,target});
    listeners.click({isTrusted:true,target});
  }
  assert.deepEqual(events.map(([,r])=>r.headers['X-SD-Action']),['view','calculator','setup']);
  for (const [url,r] of events) {
    assert.equal(url,'/_engagement');
    assert.equal(r.body,undefined);
    assert.equal(r.credentials,'omit');
    assert.equal(r.referrerPolicy,'origin');
    assert.equal(r.mode,'same-origin');
    assert.deepEqual(Object.keys(r.headers),['X-SD-Page','X-SD-Action','X-SD-Target']);
  }
});

test('restored and interactive comparisons count each displayed pair once', () => {
  const listeners = {}, events = [];
  const state = {dataset: {pair:'astrbot-vs-nanobot'}};
  observeActions({visibilityState:'visible',querySelector: s => s === 'main' ? {dataset:{page:'compare'}} : state,
    addEventListener: (k,f) => { listeners[k]=f; }}, {}, async (_,init) => events.push(init.headers['X-SD-Target']));
  listeners['comparison-rendered']();
  state.dataset.pair = 'hermes-vs-nanobot';
  listeners['comparison-rendered']();
  assert.deepEqual(events,['','astrbot-vs-nanobot','hermes-vs-nanobot']);
});
