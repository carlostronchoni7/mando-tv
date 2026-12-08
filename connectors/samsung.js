// Samsung Tizen WebSocket connector.
export const samsungKeys={POWER:'KEY_POWER',VOLUME_UP:'KEY_VOLUP',VOLUME_DOWN:'KEY_VOLDOWN',MUTE:'KEY_MUTE',CHANNEL_UP:'KEY_CHUP',CHANNEL_DOWN:'KEY_CHDOWN',UP:'KEY_UP',DOWN:'KEY_DOWN',LEFT:'KEY_LEFT',RIGHT:'KEY_RIGHT',OK:'KEY_ENTER',BACK:'KEY_RETURN',HOME:'KEY_HOME',SOURCE:'KEY_SOURCE',GUIDE:'KEY_GUIDE',PLAY:'KEY_PLAY',PAUSE:'KEY_PAUSE'};
export function encodeCommand(command){const key=samsungKeys[command];if(!key)throw Error('Comando no disponible');return JSON.stringify({method:'ms.remote.control',params:{Cmd:'Click',DataOfCmd:key,Option:'false',TypeOfRemote:'SendRemoteKey'}});}

export function validIP(ip){return /^(192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})$/.test(ip)&&ip.split('.').every(n=>+n<=255)}
export class SamsungConnector{
 constructor(onState){this.onState=onState;this.state='offline';this.ip='';this.ws=null;this.retry=null;this.timeout=null;}
 stateTo(state,message){this.state=state;this.onState(state,message)}
 stop(){clearTimeout(this.retry);clearTimeout(this.timeout);const old=this.ws;this.ws=null;if(old)old.close();this.stateTo('offline','Sin conexión')}
 connect(ip){this.stop();this.ip=ip;if(!validIP(ip)){this.stateTo('offline','Configura una IP privada válida');return}this.stateTo('connecting','Conectando…');const key='tv-token:'+ip;const url=new URL('wss://'+ip+':8002/api/v2/channels/samsung.remote.control');url.searchParams.set('name',btoa('Mando TV'));const token=localStorage.getItem(key);if(token)url.searchParams.set('token',token);let s;try{s=new WebSocket(url);this.ws=s}catch{this.stateTo('offline','Safari rechazó la conexión');return}
 const fail=(msg,retry=true)=>{if(this.ws!==s)return;this.stop();this.stateTo('offline',msg);if(retry&&!document.hidden)this.retry=setTimeout(()=>this.connect(ip),5000)};
 this.timeout=setTimeout(()=>fail('Tiempo agotado. Revisa TV y permisos.',false),35000);
 s.onopen=()=>{if(this.ws===s)this.stateTo('connecting','Acepta el permiso en la TV si aparece')};
 s.onmessage=e=>{if(this.ws!==s)return;let m;try{m=JSON.parse(e.data)}catch{return}if(m.event==='ms.channel.connect'){clearTimeout(this.timeout);if(m.data?.token)localStorage.setItem(key,String(m.data.token));this.stateTo('online','TV conectada')}else if(m.event==='ms.channel.unauthorized'){localStorage.removeItem(key);fail('No autorizado. Pulsa Conectar en ajustes.',false)}};
 s.onerror=()=>fail('Error de conexión. Revisa certificado y red.');s.onclose=()=>fail('TV desconectada');
 }
 async send(cmd){if(this.state!=='online'||this.ws?.readyState!==WebSocket.OPEN)return {ok:false,message:'TV sin conexión. Comprueba ajustes.'};try{let payload;const apps={YOUTUBE:'111299001912',DISNEY:'3201901017640',NETFLIX:'11101200001',PRIME:'3201512006785'};if(Object.hasOwn(apps,cmd)){const appId=apps[cmd];payload=JSON.stringify({method:'ms.channel.emit',params:{event:'ed.apps.launch',to:'host',data:{appId,action_type:'DEEP_LINK'}}})}else payload=encodeCommand(cmd);this.ws.send(payload);return {ok:true,message:'Comando enviado: '+cmd}}catch{return {ok:false,message:'No se pudo enviar el comando'}}}
}
