/** Public data only. Transport authentication and channel binding belong to the host. */
export type AssistantTurn = {
 id:string;
 text:string;
 attachments?:{id:string;type:"image"|"audio"|"document"}[];
 handoff?:{consent:true;language:string;summary:string};
};
export type AssistantEvent =
 | {version:1;type:"chunk";id:string;text:string}
 | {version:1;type:"receipt";id:string;status:"answered"|"human"|"resumed"|"cancelled"|"budget"|"unavailable"|"clarify";text?:string;sources?:string[];ticket?:string};
export type AssistantTransport=(turn:AssistantTurn,signal:AbortSignal)=>AsyncIterable<AssistantEvent>;
export function createAssistantClient(transport:AssistantTransport){
 const running=new Map<string,AbortController>();
 return {
 async send(turn:AssistantTurn,onChunk:(text:string)=>void){
 if(!turn.id||!turn.text.trim()||running.has(turn.id))throw Error("Invalid or active turn");
 const controller=new AbortController();
 running.set(turn.id,controller);
 const {id,text,attachments,handoff}=turn;
 try{
 for await(const event of transport({id,text,attachments,handoff},controller.signal)){
 if(controller.signal.aborted)break;
 if(event.version!==1||event.id!==id)throw Error("Unexpected assistant event");
 if(event.type==="chunk")onChunk(event.text);
 else if(event.type==="receipt")return event;
 }
 throw Error(controller.signal.aborted?"Cancelled":"Missing assistant receipt");
 }finally{running.delete(id)}
 },
 cancel(id:string){running.get(id)?.abort()}
 };
}
