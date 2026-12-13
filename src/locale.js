// Translate only at the display boundary. Saved events, action IDs and commands stay canonical.
const languageKey='adminskaya-language';
let language='ru';
try{if(localStorage.getItem(languageKey)==='en')language='en'}catch{}
const russian=/[а-яё]/i;
let phrases;
function localText(value){
  if(language!=='en'||typeof value!=='string')return value;
  value=value.replace(/№/g,'#').replace(/(\d) Вт(?![а-яё])/gi,'$1 W');
  if(!russian.test(value))return value;
  if(!phrases){
    const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const keys=Object.keys(enWords).sort((a,b)=>b.length-a.length).map(escape);
    phrases=new RegExp('(?<![а-яёА-ЯЁ])(?:'+keys.join('|')+')(?![а-яёА-ЯЁ])','g');
  }
  return value.replace(phrases,k=>enWords[k]).replace(/(\d),(\d)/g,'$1.$2');
}
function localHTML(html){
  if(language!=='en'||!html)return html;
  // Preserve all markup and internal values, including the department filter.
  return html.replace(/<[^>]*>|[^<]+/g,part=>part.startsWith('<')
    ?part.replace(/((?:title|aria-label|alt|placeholder)=")([^"]*)"/g,(_,attr,v)=>attr+localText(v)+'"')
    :localText(part));
}
function localShell(){
  document.documentElement.lang=language;
  document.title=localText('Админская v1.3.1 · Симулятор ИТ-отдела');
  document.querySelector('.brand').lastChild.textContent=localText('Админская');
  document.querySelector('#mood').nextSibling.textContent=localText('Стресс админа');
  document.querySelector('#office').setAttribute('aria-label',localText('Админская с видом на город'));
  for(const [id,title] of Object.entries({music:'Музыка',help:'Как играть',settings:'Настройки'}))
    document.querySelector('[data-do="'+id+'"]').title=localText(title);
}
function languagePicker(){
  const option=(id,name)=>'<button data-do="lang:'+id+'" lang="'+id+'" aria-pressed="'+(language===id)+'">'+name+'</button>';
  return '<div class="languages" role="group" aria-label="Language"><b>Язык / Language</b>'+
    option('ru','Русский')+option('en','English')+'</div>';
}
function switchLanguage(id){
  if(!['ru','en'].includes(id)||id===language)return;
  language=id;
  try{localStorage.setItem(languageKey,id)}catch{}
  document.querySelector('#toast').className='';
  document.querySelector('#toast').textContent='';
  localShell();musicLabel();render();hud();settings();
}
localShell();
