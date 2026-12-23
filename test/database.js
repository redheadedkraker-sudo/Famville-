const M={u1:"Player1",u2:"Player2",u3:"Player3",u4:"Player4"};let L={u3:{on:true}},cbs=[];window.W=[];
export const getDatabase=()=>({});export const ref=(d,p)=>({p});export const push=r=>({p:r.p+"/k"});export const serverTimestamp=()=>1;export const remove=async r=>{W.push("rm "+r.p)};
export const get=async()=>{if(window.STR)throw Error("Permission denied");return{val:()=>M}};
export const set=async(r,v)=>{if(r.p.includes("houses"))throw{code:"PERMISSION_DENIED"};W.push(r.p);if(r.p.includes("live")){L={...L,[r.p.split("/")[2]]:v};cbs.forEach(f=>f({val:()=>L}))}};
export const onDisconnect=()=>({set:async()=>{}});
export const onValue=(r,f)=>{if(r.p[0]===".")f({val:()=>true});else{cbs.push(f);f({val:()=>L})}return()=>{cbs=cbs.filter(x=>x!==f)}};
export const onChildAdded=(r,f)=>{setTimeout(()=>f({val:()=>({type:"wave",from:"u2"}),ref:{p:"mail/u1/z"}}),300);return()=>{}};
