const assert=require('node:assert/strict');
const {finnishTime,scheduledOpen}=require('./opening.js');
const week=['09:00–12:00,12:30–16:00','24 h','Suljettu','Suljettu','Suljettu','08:00–24:00','22:00–02:00'];
for(const [day,minute,want] of [[0,540,true],[0,720,false],[0,750,true],[0,960,false],
 [1,0,true],[2,0,false],[5,1439,true],[6,0,false],[6,1320,true],[0,119,true],[0,120,false]]){
  assert.equal(scheduledOpen(week,{day,minute}),want);
}
assert.equal(scheduledOpen([],{day:0,minute:540}),false);
assert.deepEqual(finnishTime(new Date('2026-01-04T22:00Z')),{day:0,minute:0});
assert.deepEqual(finnishTime(new Date('2026-07-05T21:00Z')),{day:0,minute:0});
