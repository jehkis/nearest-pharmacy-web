'use strict';
const $ = s => document.querySelector(s);
const map = L.map('map',{zoomControl:false});
L.control.zoom({position:'topright'}).addTo(map);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
  maxZoom:19, attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);
const pins=L.layerGroup().addTo(map);
const input=$('input'), statusLine=$('#status'), results=$('#results');
let generation=0, origin, nearby, caption;

function display(point,label) {
  generation++;
  origin=point;
  caption=label;
  nearby=pharmacies.map(([name,y,x])=>{
    const location=L.latLng(y,x);
    return {name, location, distance:map.distance(point,location)};
  }).sort((a,b)=>a.distance-b.distance).slice(0,8);
  const far=nearby[0].distance>50000;
  statusLine.textContent=caption+' · '+(far?'Lähin Suomen aineiston osuma yli 50 km päässä':'Linnuntietä');
  results.scrollTop=0;
  select(0,false,true);
  map.fitBounds([point,...nearby.slice(0,5).map(p=>p.location)],{padding:[40,40],maxZoom:16,animate:false});
}

function select(index, fromMap=false, initial=false) {
  pins.clearLayers();
  L.circleMarker(origin,{radius:9,weight:3,color:'white',fillColor:'#2264cc',fillOpacity:1})
    .bindTooltip(caption).addTo(pins);
  results.replaceChildren();
  nearby.forEach(({name,location,distance},i)=>{
    const selected=i===index;
    const icon=L.divIcon({className:'',iconSize:[36,36],
      html:'<div class="pin '+(selected?'selected':'')+'">'+(i+1)+'</div>'});
    const marker=L.marker(location,{icon,title:name,alt:name,zIndexOffset:selected?1000:0})
      .addTo(pins).on('click',()=>select(i,true));
    const label=document.createElement('span');
    label.textContent=name;
    marker.bindTooltip(label);
    const card=document.createElement('article');
    const button=document.createElement('button');
    button.className='row';
    button.setAttribute('aria-pressed',selected);
    const number=document.createElement('span'), dist=document.createElement('small');
    number.textContent=i+1;
    dist.textContent=distance<1000?Math.round(distance)+' m':
      (distance/1000).toLocaleString('fi-FI',{maximumFractionDigits:1})+' km';
    button.append(number,name,dist);
    button.onclick=()=>select(i);
    card.append(button);
    results.append(card);
    if(selected){
      card.className='active';
      const link=document.createElement('a');
      link.className='route';
      link.textContent='Avaa reittiohjeet →';
      link.href='https://www.google.com/maps/dir/?api=1&origin='+origin+'&destination='+location.lat+','+location.lng;
      link.target='_blank';
      link.rel='noopener noreferrer';
      card.append(link);
    }
  });
  const active=$('.active');
  if(fromMap) active.scrollIntoView({block:'nearest'});
  else if(document.activeElement===document.body && index!==0) active.querySelector('button').focus({preventScroll:true});
  if(!initial) map.panTo(nearby[index].location,{animate:false});
}
map.on('click',e=>display([e.latlng.lat,e.latlng.lng],'Karttapiste'));
$('#info').onclick=()=>$('dialog').showModal();
$('#gps').onclick=()=>{
  const id=++generation;
  const fail=()=>{
    if(id===generation) statusLine.textContent='Paikannus ei onnistunut. Hae paikkakuntaa tai valitse kartalta. Näytetään edelleen '+caption+'.';
  };
  if(!navigator.geolocation) return fail();
  statusLine.textContent='Haetaan sijaintia…';
  navigator.geolocation.getCurrentPosition(({coords:c})=>{
    if(id===generation) display([c.latitude,c.longitude],'Oma sijainti (±'+Math.round(c.accuracy)+' m)');
  },fail,{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
};
const options=$('#options');
function matches(){
  const q=input.value.trim().toLowerCase();
  return q?towns.filter(t=>t[0].toLowerCase().startsWith(q)).slice(0,5):[];
}
function choose([name,y,x]){
  input.value=name;
  options.replaceChildren();
  display([y,x],name);
}
input.oninput=()=>{
  options.replaceChildren();
  for(const town of matches()){
    const b=document.createElement('button');
    b.type='button';
    b.textContent=town[0];
    b.onclick=()=>choose(town);
    options.append(b);
  }
};
$('form').onsubmit=e=>{
  e.preventDefault();
  const first=matches()[0];
  if(first) choose(first);
  else statusLine.textContent='Ei osumia. Kokeile toista nimeä tai valitse kartalta.';
};
document.addEventListener('click',e=>{if(!e.target.closest('form')) options.replaceChildren()});
document.addEventListener('keydown',e=>{if(e.key==='Escape') options.replaceChildren()});
display(towns[0].slice(1),'Esimerkki · Helsinki');
