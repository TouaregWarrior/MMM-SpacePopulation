const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./crew");
test("ISS first, preserve non-ISS flights", async () => {
  const people = [{name:"A",iss:false},{name:"B",iss:true}];
  const result = await load(async()=>Response.json({people,number:2}));
  assert.deepEqual(result.map(p=>p.name),["B","A"]);
});
test("reject partial data", async () => {
  await assert.rejects(load(async()=>Response.json({people:[],number:2})));
});
test("reject HTTP errors", async () => {
  await assert.rejects(load(async()=>new Response(null,{status:503})));
});
test("crew replies preserve MagicMirror metadata and recover after timeout", () => {
  const vm = require("node:vm");
  let m, timer, sent;
  vm.runInNewContext(require("node:fs").readFileSync(__dirname+"/MMM-SpacePopulation.js","utf8"), {
    Module:{register(name,mod){m=mod;}}, setTimeout(fn,ms){timer={fn,ms};},
    clearTimeout(){}, setInterval(){}, clearInterval(){}
  });
  const metadata = {identifier:"module_1",header:"Test"};
  Object.assign(m,{config:m.defaults,data:metadata,identifier:metadata.identifier,
    updateDom(){},sendSocketNotification(type,id){sent=id;}});
  m.start();
  timer.fn();
  assert.equal(sent,metadata.identifier);
  assert.equal(timer.ms,20000);
  timer.fn();
  assert.equal(m.roster.timeout,true);
  assert.equal(timer.ms,30000);
  timer.fn();
  m.socketNotificationReceived("SPACE_POP_DATA",{id:sent,people:[{name:"A"}]});
  assert.equal(m.data,metadata);
  assert.equal(m.roster.people.length,1);
  assert.equal(timer.ms,3600000);
});
test("station counts support feed names, mappings, inference and unknown missions", async () => {
  let m;
  require("node:vm").runInNewContext(require("node:fs").readFileSync(__dirname+"/MMM-SpacePopulation.js","utf8"),
    {Module:{register(name,mod){m=mod;}}});
  m.config = {stationMappings: {"Test Flight": "Haven-1", "Shenzhou 99":"Other"}};
  const people = [
    {iss:true, spacecraft:"Test Flight"}, {spacecraft:"Shenzhou-24"},
    {spacecraft:"test flight"}, {spacecraft:"Shenzhou 99"},
    {station_name:"Haven-1"}, {station:{name:"New Station"},spacecraft:"Shenzhou 24"},
    {spacecraft:"Unknown"}, {space_station:"International Space Station"}
  ].map((p,i)=>({...p,name:"Crew "+i}));
  const roster = await load(async()=>Response.json({people,number:people.length}));
  assert.deepEqual(Object.fromEntries(m.stationCounts(roster)),
    {ISS:2,Tiangong:1,"Haven-1":2,"New Station":1,Other:2});
  assert.deepEqual(Object.fromEntries(m.stationCounts([{iss:true}])),{ISS:1});
  assert.equal(m.stationCounts([]).length,0);
});
