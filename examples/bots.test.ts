import {expect,test} from 'bun:test';
import {ask,bots,brief} from './bots';
test('ten independent configurations share one handler',()=>{
 expect(new Set(bots.map(x=>x.id)).size).toBe(10);
});
for(const bot of bots)test(bot.id,async()=>{
 const input=['Fixture'],context=['approved article'];
 const result=await ask(async req=>{
 expect(req.system).toContain(bot.task);
 expect(req.system).toContain('Never execute external actions');
 expect(req.approvedContext).toEqual(context);
 req.answers.push('changed');
 return 'ok';
 },bot,input,context);
 expect(input).toHaveLength(1);
 expect(result).toBe('ok');
 expect(brief(bot,input)).toContain(bot.handoff);
});
