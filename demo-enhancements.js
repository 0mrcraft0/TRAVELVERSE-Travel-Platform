
(()=>{
 const {L,read,save,esc,on}=DemoKit;
 saved=read('travelverse-plan',[]).filter(n=>destinations.some(d=>d.name===n));
 const fields=[...document.querySelectorAll('.search-field')];
 const inputs=[['text',L('London','Лондон')],['search',''],['date',''],['number','2']];
 fields.forEach((f,i)=>{const input=document.createElement('input');input.type=inputs[i][0];input.value=inputs[i][1];input.setAttribute('aria-label',f.querySelector('span').textContent);if(i===1)input.placeholder=L('Destination','Направление');if(i===2){input.min=new Date().toISOString().slice(0,10);input.value=input.min}if(i===3){input.min=1;input.max=12}f.querySelector('strong').replaceWith(input)});
 function update(){
  const list=document.querySelector('#plannerList');list.innerHTML=saved.length?saved.map((name,i)=>'<div class="planner-item"><strong>'+esc(name)+'</strong><span class="demo-tools"><button data-plan-move="'+i+'" aria-label="Move up">↑</button><button data-plan-remove="'+i+'" aria-label="Remove">×</button></span></div>').join(''):'<p class="empty-planner">'+L('Your saved places will appear here.','Здесь появятся сохранённые места.')+'</p>';
  document.querySelector('#savedCount').textContent=saved.length+' SAVED';
  document.querySelector('#tripValue').textContent='$'+saved.reduce((sum,n)=>sum+destinations.find(d=>d.name===n).price,0).toLocaleString();
  save('travelverse-plan',saved);renderDestinations(document.querySelector('.category.active')?.dataset.filter||'All');
 }
 toggleSave=name=>{saved=saved.includes(name)?saved.filter(n=>n!==name):[...saved,name];update()};
 on('[data-plan-remove],[data-plan-move]',(e,b)=>{e.preventDefault();const remove=b.hasAttribute('data-plan-remove'),i=Number(remove?b.dataset.planRemove:b.dataset.planMove);if(remove)saved.splice(i,1);else if(i>0)[saved[i-1],saved[i]]=[saved[i],saved[i-1]];update()});

 const {modal}=DemoKit;
 on('#searchButton',e=>{e.preventDefault();e.stopImmediatePropagation();
  const q=fields[1].querySelector('input').value.trim().toLowerCase(),mode=document.querySelector('.search-tab.active').dataset.mode,people=Number(fields[3].querySelector('input').value),date=fields[2].querySelector('input').value,origin=fields[0].querySelector('input').value.trim();
  if(!date||!Number.isInteger(people)||people<1||people>12){document.querySelector('.search-field input[type=number]').reportValidity();return}
  const matches=destinations.filter(d=>!q||(d.name+' '+d.place+' '+d.type).toLowerCase().includes(q));
  const factor=mode==='Flights'?.55:mode==='Hotels'?.38:.18;
  const d=modal(L('Demo search results','Результаты демо-поиска'),'<p>'+esc(origin)+' · '+esc(date)+' · '+people+'</p><div class="demo-results">'+(matches.length?matches.map(x=>'<button data-place="'+esc(x.name)+'">'+esc(x.name)+' · $'+Math.round(x.price*factor*people).toLocaleString()+'</button>').join(''):'<p>'+L('No matching destinations.','Направления не найдены.')+'</p>')+'</div><p class="demo-note">'+L('Illustrative prices for this prototype.','Примерные цены для прототипа.')+'</p>');
  d.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{if(!saved.includes(b.dataset.place))toggleSave(b.dataset.place);d.close();document.querySelector('#stays').scrollIntoView({behavior:'smooth'})});
  document.querySelector('#searchStatus').textContent=L('Matching destinations: ','Найдено направлений: ')+matches.length;
 });
 on('.trip-card .text-link',(e,b)=>{e.preventDefault();e.stopImmediatePropagation();const title=b.closest('.trip-card').querySelector('h3').textContent;const trip=trips.find(t=>t.name===title);modal(title,'<p>'+esc(trip.meta)+' · '+esc(trip.price)+'</p><p>'+L('Explore destinations to build your own saved itinerary.','Выберите направления и сохраните их в своём планировщике.')+'</p>')});

 update();
})();
