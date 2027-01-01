// Reconcile ordered private records in memory. Emit only operation counts.
const assert=require('node:assert/strict');
function auditRenames(journals,plans,org,origin){
  const ids=new Set(),deleted=new Set(),counts={},statistics={};
  let preflightStops=0;
  for(const rows of journals){
    const stack=[];
    assert.ok(rows.length);
    for(const row of rows){
      const p=plans.find(p=>p.actions.create===row.create);
      assert.ok(p&&row.org===org&&row.origin===origin&&row.baseline);
      const child=!!p.writable;
      if(row.phase===(child?'baseline':'create-pending')){
        const site=stack.find(s=>s.p.guard==='parent');
        if(p.scope==='sites')assert.ok(site?.id);
        assert.equal(row.parent,p.scope==='sites'?site.id:org);
        if(p.guard==='parent')assert.equal(stack.length,0);
        if(p.requiresSite)assert.ok(site?.id);
        if(p.needsMap)assert.equal(stack.at(-1)?.p.guard,'emptyMap');
        stack.push({p,parent:row.parent,baseline:row.baseline,phases:[]});
      }
      const t=stack.at(-1);
      assert.ok(t&&p===t.p&&t.parent===row.parent&&t.baseline===row.baseline);
      t.phases.push(row.phase);
      if(row.phase==='reconcile'){
        assert.equal(t.phases.join(),'baseline,halted,reconcile');
        preflightStops++;
        stack.pop();
        continue;
      }
      if(row.phase==='create-pending')t.marker=row.marker;
      if(row.phase==='create-ack'){
        assert.ok(row.id&&!ids.has(row.id)&&row.marker===t.marker);
        ids.add(row.id);
        t.id=row.id;
      }
      if(t.id&&(!child||row.phase!=='restored')){
        assert.equal(t.id,row.id);
        if(row.phase==='update-pending'&&child)assert.equal(row.nextName,t.marker+'-b');
        if(row.phase==='update-ack'&&child)t.marker+='-b';
        assert.equal(row.marker,t.marker);
        if(row.phase==='verified')t.revision=row.revision;
        if(t.revision!==undefined)assert.equal(row.revision,t.revision);
      }
      if(row.phase==='remove-ack'||row.phase==='delete-ack'){
        assert.ok(ids.has(row.id)&&!deleted.has(row.id));
        deleted.add(row.id);
      }
      if(row.phase==='restored'){
        const remove=child?'remove':'delete';
        const expected=[...(child?['baseline']:[]),'create-pending','create-ack','update-pending','update-ack','verified'];
        if(p.stats){
          const status=t.phases[expected.length];
          assert.ok(['stats-empty','stats-verified'].includes(status));
          statistics[p.stats.read]=status;
          expected.push(status);
        }
        assert.deepEqual(t.phases,[...expected,remove+'-pending',remove+'-ack','restored']);
        assert.ok(Number.isFinite(t.revision));
        counts[p.actions.update]=(counts[p.actions.update]??0)+1;
        stack.pop();
      }
    }
    assert.equal(stack.length,0);
  }
  assert.deepEqual(ids,deleted);
  for(const plan of plans.filter(p=>p.writable))assert.equal(counts[plan.actions.update],1);
  return {journals:journals.length,preflightStops,created:ids.size,deleted:deleted.size,counts,statistics};
}
module.exports={auditRenames};
