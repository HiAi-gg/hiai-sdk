import {test, expect} from "bun:test";
import {createAssistantClient} from "./assistant";
test("bind stream receipts to a turn",async()=>{
 const client=createAssistantClient(async function*({id}){
 yield {version:1,type:"chunk",id,text:"Hello"};
 yield {version:1,type:"receipt",id,status:"answered"};
 });
 const chunks:string[]=[];
 expect((await client.send({id:"1",text:"hi"},t=>chunks.push(t))).status).toBe("answered");
 expect(chunks).toEqual(["Hello"]);
});
test("reject unrelated events",async()=>{
 const client=createAssistantClient(async function*(){yield {version:1,type:"receipt",id:"wrong",status:"answered"}});
 await expect(client.send({id:"1",text:"hi"},()=>{})).rejects.toThrow();
});
