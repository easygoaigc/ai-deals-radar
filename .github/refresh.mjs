import fs from 'node:fs'
import assert from 'node:assert/strict'

const site = 'https://easygoaigc.com'
const response = await fetch(site + '/radar-export.json', {redirect:'error',signal:AbortSignal.timeout(30000)})
assert(response.ok, '主站快照不可用，保留上一版')
const payload = await response.text()
assert(payload.length < 5000000)
const {feed,readme,detail}=JSON.parse(payload)
assert.equal(feed.website,site+'/deals')
assert.equal(feed.feedbackRepo,'https://github.com/easygoaigc/ai-deals-radar')
assert(Array.isArray(feed.deals) && feed.activeCount === feed.deals.length)
assert(feed.deals.every(d=>d.guideUrl.startsWith(site+'/deals/')))
assert([readme,detail].every(t=>typeof t==='string' && t.includes(feed.website) && t.includes(feed.watermark)))
const previous=JSON.parse(fs.readFileSync('data/radar-feed.json','utf8'))
assert(Date.parse(feed.updatedAt)>=Date.parse(previous.updatedAt), '快照时间倒退')
for(const [path,data] of Object.entries({'README.md':readme,'DEALS_FEED.md':detail,'data/radar-feed.json':JSON.stringify(feed,null,2)+'\n'})) {
  assert(!fs.lstatSync(path).isSymbolicLink())
  fs.writeFileSync(path,data)
}
console.log('已核验上线快照',feed.syncDate,feed.activeCount)
