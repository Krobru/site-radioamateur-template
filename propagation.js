/* Tableau de propagation HF.
   Indices solaires : NOAA SWPC (services.swpc.noaa.gov), chargés en direct par le navigateur, rafraîchis toutes les 15 min.
   Conditions de bandes (jour/nuit) et repli des indices : propagation.json, hébergé sur ce même site.
   Aucun cookie, aucun script tiers, aucun en-tête referrer. */
(function(){
'use strict';
var root=document.getElementById('propagation');
var body=document.getElementById('prop-body');
var updatedEl=document.getElementById('prop-updated');
if(!root||!body)return;

var SWPC='https://services.swpc.noaa.gov';
var H=60*60*1000;
var IDX_STALE=6*H;        /* propagation.json : indices trop vieux au-delà */
var BAND_STALE=36*H;      /* propagation.json : bandes trop anciennes au-delà */
var REFRESH=15*60*1000;   /* rafraîchissement tant que la page est ouverte */
var BANDS=[
  {id:'80m-40m',label:'80 – 40 m'},
  {id:'30m-20m',label:'30 – 20 m'},
  {id:'17m-15m',label:'17 – 15 m'},
  {id:'12m-10m',label:'12 – 10 m'}
];
var cache=null;   /* propagation.json */
var live=null;    /* indices NOAA : {sfi:{v,ts}, ...} */
var busy=false,lastLoad=0;

function lang(){return (window.I18N&&I18N.lang==='en')?'en':'fr'}
function t(fr,en){return lang()==='en'?en:fr}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){
  s=String(s||'').trim().toLowerCase();
  if(s==='good'||s==='excellent')return 'good';
  if(s==='fair'||s==='average'||s==='ok')return 'fair';
  if(s==='poor'||s==='bad'||s==='closed'||s==='band closed')return 'poor';
  return '';
}
function pill(v){
  var k=norm(v);
  var label=k==='good'?t('Bonne','Good'):k==='fair'?t('Moyenne','Fair'):k==='poor'?t('Fermée','Closed'):'—';
  return '<span class="prop-pill prop-'+(k||'unk')+'">'+label+'</span>';
}
function p2(n){return String(n).padStart(2,'0')}
function hm(ts){var d=new Date(ts);return p2(d.getUTCHours())+':'+p2(d.getUTCMinutes())+' UTC'}
function ymd(ts){var d=new Date(ts);return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())}
/* Les horodatages NOAA sans fuseau sont en UTC. */
function parseTs(s){
  if(!s)return NaN;
  s=String(s).trim();
  if(!/(Z|[+-]\d\d:?\d\d)$/.test(s))s+='Z';
  return Date.parse(s);
}
function num(x){var n=typeof x==='number'?x:parseFloat(x);return isFinite(n)?n:NaN}

/* ---------- Lecture des données NOAA SWPC ---------- */
function getJSON(url){
  var ctl=(typeof AbortController==='function')?new AbortController():null;
  var to=ctl?setTimeout(function(){ctl.abort()},12000):0;
  var opt={credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'};
  if(ctl)opt.signal=ctl.signal;
  return fetch(url,opt).then(function(r){if(!r.ok)throw new Error('http');return r.json()})
    .then(function(d){clearTimeout(to);return d},function(e){clearTimeout(to);throw e});
}
function getText(url){
  var ctl=(typeof AbortController==='function')?new AbortController():null;
  var to=ctl?setTimeout(function(){ctl.abort()},12000):0;
  var opt={credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'};
  if(ctl)opt.signal=ctl.signal;
  return fetch(url,opt).then(function(r){if(!r.ok)throw new Error('http');return r.text()})
    .then(function(d){clearTimeout(to);return d},function(e){clearTimeout(to);throw e});
}
function last(a){return Array.isArray(a)&&a.length?a[a.length-1]:null}

/* Flux solaire 10,7 cm (SFI) */
function pSfi(d){
  var e=last(d);if(!e)return null;
  var v=num(e.flux),ts=parseTs(e.time_tag);
  if(!(v>0)||isNaN(ts))return null;
  return {v:Math.round(v),ts:ts,max:72*H};
}
/* Kp estimé (1 minute) : dernière valeur disponible */
function pKp(d){
  if(!Array.isArray(d))return null;
  for(var i=d.length-1;i>=0;i--){
    var v=num(d[i]&&d[i].estimated_kp),ts=parseTs(d[i]&&d[i].time_tag);
    if(v>=0&&v<=9&&!isNaN(ts))return {v:Math.round(v*10)/10,ts:ts,max:IDX_STALE};
  }
  return null;
}
/* Classe du flux X (GOES) : classe actuelle */
function pXray(d){
  var e=d&&d[0];if(!e)return null;
  var c=String(e.current_class||'').trim().toUpperCase(),ts=parseTs(e.time_tag);
  if(!/^[ABCMX]\d(\.\d)?$/.test(c)||isNaN(ts))return null;
  return {v:c,ts:ts,max:IDX_STALE};
}
/* Nombre de taches solaires (SESC) : dernière ligne du fichier quotidien */
function pSsn(txt){
  var best=null;
  String(txt).split('\n').forEach(function(l){
    var m=/^(\d{4})\s+(\d{2})\s+(\d{2})\s+(-?\d+)\s+(-?\d+)\b/.exec(l);
    if(!m)return;
    var v=parseInt(m[5],10),ts=Date.UTC(+m[1],+m[2]-1,+m[3]);
    if(v>=0)best={v:v,ts:ts,max:96*H};
  });
  return best;
}
/* Indice A planétaire : dernier jour complet du fichier DGD */
function pA(txt){
  var best=null;
  String(txt).split('\n').forEach(function(l){
    var m=/^(\d{4})\s+(\d{2})\s+(\d{2})\s+(.+)$/.exec(l);
    if(!m)return;
    var tk=m[4].trim().split(/\s+/);
    if(tk.length!==27)return;
    var kp=tk.slice(19);
    for(var i=0;i<8;i++)if(!/^\d+\.\d\d$/.test(kp[i]))return;
    if(!/^\d+$/.test(tk[18]))return;
    best={v:parseInt(tk[18],10),ts:Date.UTC(+m[1],+m[2]-1,+m[3]),max:96*H};
  });
  return best;
}

function loadLive(){
  var jobs={
    sfi:getJSON(SWPC+'/products/summary/10cm-flux.json').then(pSfi),
    kindex:getJSON(SWPC+'/json/planetary_k_index_1m.json').then(pKp),
    xray:getJSON(SWPC+'/json/goes/primary/xray-flares-latest.json').then(pXray),
    ssn:getText(SWPC+'/text/daily-solar-indices.txt').then(pSsn),
    aindex:getText(SWPC+'/text/daily-geomagnetic-indices.txt').then(pA)
  };
  var keys=Object.keys(jobs),now=Date.now();
  return Promise.all(keys.map(function(k){return jobs[k].catch(function(){return null})})).then(function(res){
    var out={},n=0;
    keys.forEach(function(k,i){
      var r=res[i];
      if(r&&(now-r.ts)<=r.max&&r.ts<=now+10*60*1000){out[k]=r;n++}
    });
    return n?out:null;
  });
}
function loadJson(){
  return fetch('propagation.json',{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'})
    .then(function(r){if(!r.ok)throw new Error('http');return r.json()})
    .catch(function(){return null});
}

/* ---------- Affichage ---------- */
function val(v){return (v===0||v||v==='0')?esc(v):'—'}
function idx(label,f){
  var title=f&&f.src?(f.src+' · '+ymd(f.ts)+(f.day?'':' '+hm(f.ts))):'';
  return '<div'+(title?' title="'+esc(title)+'"':'')+'><small>'+esc(label)+'</small><b>'+val(f?f.v:null)+'</b></div>';
}
function render(){
  var now=Date.now();
  var jts=cache&&cache.updated?Date.parse(cache.updated):NaN;
  var jAge=isNaN(jts)?Infinity:now-jts;
  var idxOK=jAge<=IDX_STALE, bandsOK=jAge<=BAND_STALE&&cache&&cache.bands;
  var F={},any=false;
  [['sfi','sfi'],['ssn','ssn'],['aindex','aindex'],['kindex','kindex'],['xray','xray']].forEach(function(p){
    var k=p[0],f=null;
    if(live&&live[k]){
      f={v:live[k].v,ts:live[k].ts,src:'NOAA SWPC',day:(k==='ssn'||k==='aindex')};
    }else if(idxOK&&cache&&(cache[p[1]]===0||cache[p[1]])){
      f={v:cache[p[1]],ts:jts,src:t('Repli : propagation.json','Fallback: propagation.json'),day:false};
    }
    if(f){F[k]=f;any=true}
  });
  if(!any&&!bandsOK){
    if(updatedEl)updatedEl.textContent='';
    body.innerHTML='<p class="prop-na">'+t('Données indisponibles','Data unavailable')+'</p>';
    return;
  }
  /* Titre : heure de la mesure NOAA la plus récente, sinon heure du fichier */
  var lt=0;
  if(live)Object.keys(live).forEach(function(k){if(live[k].ts>lt)lt=live[k].ts});
  if(updatedEl){
    updatedEl.textContent=lt?t('NOAA en direct · '+hm(lt),'NOAA live · '+hm(lt)):
      (idxOK?t('mis à jour à '+hm(jts),'updated at '+hm(jts)):'');
  }
  var html='';
  if(bandsOK){
    var rows=BANDS.map(function(b){
      var ev=cache.bands[b.id]||{};
      return '<tr><th scope="row">'+b.label+'</th><td>'+pill(ev.day)+'</td><td>'+pill(ev.night)+'</td></tr>';
    }).join('');
    html+='<table class="prop-table"><thead><tr><th>'+t('Bande','Band')+'</th><th>'+t('Jour','Day')+'</th><th>'+t('Nuit','Night')+'</th></tr></thead><tbody>'+rows+'</tbody></table>';
  }else{
    html+='<p class="prop-na">'+t('Conditions par bande momentanément indisponibles','Band conditions temporarily unavailable')+'</p>';
  }
  if(any)html+='<div class="prop-idx">'+idx('SFI',F.sfi)+idx('SSN',F.ssn)+idx('A',F.aindex)+idx('K',F.kindex)+idx('X-ray',F.xray)+'</div>';
  if(bandsOK){
    html+='<p class="prop-credit">'+t('Conditions par bande (N0NBH) : calculées le '+ymd(jts)+' à '+hm(jts)+'.','Band conditions (N0NBH): calculated on '+ymd(jts)+' at '+hm(jts)+'.')+'</p>';
  }
  body.innerHTML=html;
}

function load(){
  if(busy)return;
  busy=true;lastLoad=Date.now();
  Promise.all([loadLive().catch(function(){return null}),loadJson()]).then(function(r){
    live=r[0];
    if(r[1])cache=r[1];
    busy=false;
    render();
  },function(){busy=false;render()});
}

load();
setInterval(function(){if(!document.hidden)load()},REFRESH);
document.addEventListener('visibilitychange',function(){
  if(!document.hidden&&Date.now()-lastLoad>=REFRESH)load();
});
if(window.I18N)I18N.on(function(){if(live||cache)render();else if(body.querySelector('.prop-na'))render()});
})();
