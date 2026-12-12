import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRequire} from 'node:module';
const {runner,initial}=createRequire(import.meta.url)('../scripts/demo-adapter.js');
test('Fictional screens and fail-closed local adapter',async()=>{
 const call=(key,...args)=>new Promise((resolve,reject)=>runner().withSuccessHandler(resolve).withFailureHandler(reject)[key](...args));
 const result=await call('getInitialAppData');
 assert.equal(result.data.screens.length,6);
 assert.equal(result.data.forms.length,0);
 assert.equal(result.data.aiStatus.enabled,false);
 for(const screen of initial().screens)assert.equal((await call('getScreenData',screen.key)).data.screen.key,screen.key);
 await assert.rejects(call('submitQuickEntry',{}),/Public preview/);
 await assert.rejects(call('getCompanionStoryBrief'),/Public preview/);
 await assert.rejects(call('unknown'),/Public preview/);
});
