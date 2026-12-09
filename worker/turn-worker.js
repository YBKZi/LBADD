// Cloudflare Worker: restituisce credenziali TURN temporanee al gioco.
// Secrets richiesti: TURN_KEY_ID, TURN_KEY_API_TOKEN
const OK_ORIGINS=['https://ybkzi.github.io','http://localhost:8123','http://localhost:8000'];
export default {
  async fetch(request,env){
    const origin=request.headers.get('Origin')||'';
    const cors={'Access-Control-Allow-Origin':OK_ORIGINS.includes(origin)?origin:OK_ORIGINS[0],'Vary':'Origin','Access-Control-Allow-Methods':'GET,OPTIONS','Access-Control-Max-Age':'86400'};
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
    if(origin&&!OK_ORIGINS.includes(origin))return new Response('Forbidden',{status:403,headers:cors});
    const up=await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`,{
      method:'POST',headers:{Authorization:`Bearer ${env.TURN_KEY_API_TOKEN}`,'Content-Type':'application/json'},body:JSON.stringify({ttl:43200})});
    if(!up.ok)return new Response('TURN non disponibile',{status:502,headers:cors});
    return new Response(await up.text(),{status:200,headers:{...cors,'Content-Type':'application/json','Cache-Control':'no-store'}});
  }
};
