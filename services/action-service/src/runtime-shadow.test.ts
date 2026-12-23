import test from "node:test";
import assert from "node:assert/strict";
import { projectRuntimeShadow } from "./runtime-shadow.js";
const link = {actionId:"act_1",tenantId:"tenant_1",runId:"run_1",executionId:"exe_1"};
const row = {tenantId:link.tenantId,runId:link.runId,executionId:link.executionId,status:"succeeded",outcomeId:"out_1"};
test("shadow denies cross-tenant or mismatched execution and unknown status",()=>{
  assert.equal(projectRuntimeShadow(link,{...row,tenantId:"other"}),"unavailable");
  assert.equal(projectRuntimeShadow(link,{...row,runId:"other"}),"unavailable");
  assert.equal(projectRuntimeShadow(link,{...row,status:"unknown"}),"unavailable");
});
test("shadow never conflates successful execution with verified outcome",()=>{
  assert.equal(projectRuntimeShadow(link,row),"outcome_pending");
  assert.equal(projectRuntimeShadow(link,row,{outcomeId:"out_1",tenantId:"other",executionId:"exe_1",verified:true}),"outcome_pending");
  assert.equal(projectRuntimeShadow(link,row,{outcomeId:"out_1",tenantId:"tenant_1",executionId:"exe_1",verified:true}),"verified_outcome");
});
test("shadow preserves approval and treats ambiguous failure as reconciliation",()=>{
  assert.equal(projectRuntimeShadow(link,{...row,status:"awaiting_approval"}),"awaiting_approval");
  assert.equal(projectRuntimeShadow(link,{...row,status:"failed",metadata:{indeterminate:true}}),"reconciliation_required");
  assert.equal(projectRuntimeShadow(link,{...row,status:"failed"}),"reconciliation_required");
});
