const menu=document.querySelector('#menu'), nav=document.querySelector('nav');
const toggle=open=>menu.setAttribute('aria-expanded',String(open));
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true');
nav.onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){ toggle(false);menu.focus() }
});
const query=document.querySelector('#query'), cards=[...document.querySelectorAll('article')];
const filters=document.querySelector('#filters'), empty=document.querySelector('#empty');
let topic='All';
function update(){
 const words=query.value.trim().toLowerCase().split(/\s+/);
 for(const button of filters.children)button.setAttribute('aria-pressed',String(topic===button.textContent));
 let n=0;
 for(const card of cards){
  const content=(card.textContent+' '+card.dataset.topic).toLowerCase();
  card.hidden=!(topic==='All'||card.dataset.topic.includes(topic))||!words.every(w=>content.includes(w));
  if(!card.hidden)n++;
 }
 empty.hidden=n>0;
 document.querySelector('#results').textContent=n+' matching project'+(n===1?'':'s');
}
for(const label of ['All','Accessibility','Adaptive systems','AI evaluation','Privacy','ICTD']){
 const button=document.createElement('button');button.textContent=label;
 button.onclick=()=>{topic=label;update()};filters.append(button);
}
query.oninput=update;
empty.querySelector('button').onclick=()=>{topic='All';query.value='';update();query.focus()};
update();document.body.classList.add('ready');

const viewer=document.querySelector('#viewer');
if(viewer && typeof viewer.showModal==='function'){
 const shots=[...document.querySelectorAll('[data-group]')];
 const get=id=>viewer.querySelector('#'+id);
 let group=[],index=0;
 function renderShot(i){
  index=(i+group.length)%group.length;
  const link=group[index];
  get('shot-title').textContent=link.dataset.group+' · '+link.dataset.title;
  get('enlarged').src=link.href;
  viewer.querySelector('.stage').scrollTop=0;
  get('original').href=link.href;
  get('shot-caption').textContent=link.dataset.alt||link.querySelector('img').alt;
  get('paging').hidden=group.length===1;
  get('position').textContent=(index+1)+' of '+group.length;
 }
 for(const link of shots){
  link.parentElement.classList.add('gallery-ready');
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click',event=>{
   if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   group=shots.filter(item=>item.dataset.group===link.dataset.group);
   renderShot(group.indexOf(link));
   viewer.showModal();
   viewer.scrollTop=0;
  });
 }
 get('dismiss').onclick=()=>viewer.close();
 get('previous').onclick=()=>renderShot(index-1);
 get('next').onclick=()=>renderShot(index+1);
 viewer.addEventListener('keydown',event=>{
  if(group.length>1 && ['ArrowLeft','ArrowRight'].includes(event.key)){
   event.preventDefault();
   renderShot(index+(event.key==='ArrowLeft'?-1:1));
  }
 });
 viewer.addEventListener('click',e=>{
  if(e.target!==viewer)return;
  const r=viewer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close();
 });
}
