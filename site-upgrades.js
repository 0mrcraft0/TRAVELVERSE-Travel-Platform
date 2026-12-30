(()=>{
 const {L,read,save,esc,modal,intercept,button}=UpgradeKit;

 const costs=read('travelverse-budget',[]),aside=document.querySelector('.planner-card'),budget=document.createElement('section');
 budget.className='trip-budget';aside.append(budget);
 const kind=m=>m==='Hotels'?L('Hotel','Отель'):m==='Flights'?L('Flight','Перелёт'):L('Activity','Экскурсия');
 function showBudget(){
  save('travelverse-budget',costs);
  budget.innerHTML='<h3>'+L('Trip calendar','Календарь поездки')+'</h3>';
  if(!costs.length)budget.append(L('Add an offer from search to plan your spending.','Добавьте предложение из поиска, чтобы спланировать расходы.'));
  [...costs].sort((a,b)=>a.date.localeCompare(b.date)).forEach(o=>{
   const row=document.createElement('div');row.className='upgrade-row';
   row.innerHTML='<div><small>'+esc(o.date)+(o.end?' → '+esc(o.end):'')+' · '+L('Guests','Гостей')+' '+o.people+'</small><strong>'+esc(kind(o.mode))+' · <span>'+esc(o.name)+'</span></strong><br>$'+o.unit+(o.end?' × '+o.nights+' = $'+o.total:'')+'</div>';
   row.append(button(L('Remove','Убрать'),()=>{costs.splice(costs.indexOf(o),1);showBudget()}));budget.append(row)
  });
  const total=costs.reduce((a,o)=>a+o.total,0);
  budget.insertAdjacentHTML('beforeend','<div class="planner-total"><span>'+L('Selected offers','Выбранные услуги')+'</span><strong id="offer-total">$'+total.toLocaleString('en-US')+'</strong></div>')
 }
 showBudget();
 const dates=[...document.querySelectorAll('.search-field input')],checkout=dates[2].parentElement.cloneNode(true),end=checkout.querySelector('input');
 checkout.className='trip-end';checkout.querySelector('span').textContent=L('Check-out','Выезд');end.setAttribute('aria-label',L('Check-out','Выезд'));
 const today=new Date();dates[2].value=dates[2].min=new Date(today-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
 function nextDay(){if(!dates[2].value)return;end.min=new Date(dates[2].valueAsNumber+86400000).toISOString().slice(0,10);if(!end.value||end.value<end.min)end.value=end.min}
 dates[2].onchange=nextDay;nextDay();end.required=true;dates[2].required=true;dates[3].required=true;
 document.querySelector('.search-fields').after(checkout);checkout.hidden=true;
 document.querySelectorAll('.search-tab').forEach(t=>t.addEventListener('click',()=>{checkout.hidden=t.dataset.mode!=='Hotels';dates[0].disabled=t.dataset.mode!=='Flights'}));
 intercept('#explore .section-heading a',()=>{document.querySelector('.category[data-filter=All]').click();destinationGrid.scrollIntoView({block:'center'})});
 const map=document.createElement('div');map.className='route-map';map.id='map';destinationGrid.after(map);
 const coords=[[14.6,40.63],[135.77,35],[12,46.4],[-8,31.63]];
 const detail=document.createElement('div');detail.className='map-detail';map.append(detail);
 const pins=destinations.map((x,i)=>{const [lon,lat]=coords[i],p=button(String(i+1),()=>point(i),'map-pin');p.style.left=(lon+22)/177*100+'%';p.style.top=(70-lat)/68*100+'%';p.title=x.name;p.setAttribute('aria-label',x.name);map.append(p);return p});
 function point(i){pins.forEach((p,j)=>p.setAttribute('aria-pressed',String(j===i)));detail.replaceChildren();const x=destinations[i],title=document.createElement('strong');title.textContent=x.name;detail.append(title,button(L('View guide','Открыть гид'),()=>guide(x.name)))}
 point(0);

 const slow=['Amalfi Coast','Kyoto'];
 renderDestinations=function(filter='All'){
  const items=destinations.filter(x=>filter==='All'||x.type===filter||(filter==='Slow travel'&&slow.includes(x.name)));
  destinationGrid.innerHTML=items.map(x=>'<article class="destination-card"><img loading="lazy" src="'+esc(x.image.replace("photos/","photos/thumb-"))+'" alt="'+esc(x.name)+'"><button class="save-place '+(saved.includes(x.name)?'saved':'')+'" data-save="'+esc(x.name)+'" aria-label="'+esc(L('Save ','Сохранить ')+x.name)+'">'+(saved.includes(x.name)?'♥':'♡')+'</button><div class="destination-content"><p>'+esc(x.place)+'</p><h3>'+esc(x.name)+'</h3><button class="upgrade-detail" data-place-detail="'+esc(x.name)+'">'+L('View guide ↗','Открыть гид ↗')+'</button></div></article>').join('')||'<p>'+L('No destinations found.','Направления не найдены.')+'</p>';
  destinationGrid.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>toggleSave(b.dataset.save));
 };
 const notes={
 'Amalfi Coast':['Walk the old town and visit the harbour','Take a coastal ferry to nearby villages','Leave a free morning for local cafés'],
 'Kyoto':['Explore the eastern temple district','Walk through the bamboo grove early','Visit a traditional tea house'],
 'Dolomites':['Settle into a mountain village','Choose a marked valley walking route','Explore a local mountain refuge'],
 'Marrakech':['Explore the medina with a local guide','Visit a garden and artisan workshops','Plan a relaxed market morning']
 };
 function guide(name){const x=destinations.find(d=>d.name===name);if(!x)return;const d=modal(name,'<img class="upgrade-cover" src="'+esc(x.image)+'" alt=""><p>'+esc(x.place)+'</p><p>'+L('Destination estimate','Ориентир по направлению')+' · $'+x.price+'</p><ol class="upgrade-list">'+notes[name].map(n=>'<li>'+esc(n)+'</li>').join('')+'</ol><p class="upgrade-muted">'+L('Illustrative three-day outline. Check local availability before travelling.','Пример на три дня. Перед поездкой проверьте доступность.')+'</p>');d.append(button(saved.includes(name)?L('Remove from plan','Убрать из плана'):L('Save place','Сохранить место'),()=>{toggleSave(name);d.close()}))}
 intercept('[data-place-detail]',b=>guide(b.dataset.placeDetail));
 intercept('#searchButton',()=>{
  const fields=[...document.querySelectorAll('.search-field input')],mode=document.querySelector('.search-tab.active').dataset.mode;
  fields[0].required=mode==='Flights';if(fields.some(f=>!f.reportValidity())||mode==='Hotels'&&!end.reportValidity())return;
  const q=fields[1].value.trim().toLowerCase(),date=fields[2].value,people=Number(fields[3].value),origin=fields[0].value.trim();
  const aliases={'Amalfi Coast':'Амальфитанское побережье','Kyoto':'Киото','Dolomites':'Доломиты','Marrakech':'Марракеш'};
  const matches=destinations.filter(x=>!q||(x.name+' '+x.place+' '+aliases[x.name]).toLowerCase().includes(q));
  const labels=mode==='Flights'?['Flight options','Варианты перелёта']:mode==='Hotels'?['Stay options','Варианты проживания']:['Activity options','Варианты занятий'];
  const d=modal(L(...labels),'<p>'+(mode==='Flights'?esc(origin)+' → ':'')+esc(q||L('Any destination','Любое направление'))+' · '+esc(date)+' · '+people+'</p><div class="upgrade-list"></div><p class="upgrade-muted">'+L('Sample options and prices. No live bookings.','Учебные варианты и цены. Бронирование недоступно.')+'</p>');
  const box=d.querySelector('.upgrade-list');
  if(!matches.length)box.textContent=L('No matching destinations.','Направления не найдены.');
  matches.forEach((x,i)=>{
   const row=document.createElement('div');row.className='upgrade-row';
   const description=mode==='Flights'?L('Economy · outbound flight','Эконом · перелёт туда'):mode==='Hotels'?L('Boutique stay · per night','Бутик-отель · за ночь'):L('Guided experience · 3 hours','Экскурсия · 3 часа');
   const price=Math.round(x.price*(mode==='Flights'?.55:mode==='Hotels'?.12:.08)*people);
   const label=document.createElement('strong');label.textContent=L(x.name,aliases[x.name]||x.name)+' · $'+price.toLocaleString();row.append(label,document.createTextNode(' '+description+' '),button(L('View guide','Открыть гид'),()=>{d.close();guide(x.name)}));
   const nights=mode==='Hotels'?(end.valueAsNumber-fields[2].valueAsNumber)/86400000:1;
   const total=price*nights;row.classList.add('offer');
   row.append(button(L('Add to budget','Добавить в бюджет')+' · $'+total.toLocaleString('en-US'),()=>{costs.push({name:x.name,mode,date,people,unit:price,nights,total,end:mode==='Hotels'?end.value:''});showBudget();d.close();budget.scrollIntoView({block:'center'})}));box.append(row);
  });
  document.querySelector('#searchStatus').textContent=L('Results: ','Результатов: ')+matches.length;
 });
 intercept('.trip-card .text-link',b=>{
  const t=trips[[...document.querySelectorAll('.trip-card')].indexOf(b.closest('.trip-card'))],name=t.name;
  const routes={'A week in the Cyclades':['Arrive in Athens and transfer to the islands','Explore coastal villages','Take a ferry between islands','Finish with a free day by the sea'],'The quiet side of Bali':['Arrive and settle near Ubud','Explore rice terraces with a guide','Visit local craft villages','Spend the final days on the coast'],'Desert, sea & city lights':['Arrive in Dubai','Explore the old town and creek','Take a guided desert excursion','Return to the coast before departure']};
  modal(name,'<p>'+esc(t.meta)+' · '+esc(t.price)+'</p><ol class="upgrade-list">'+(routes[name]||[]).map(n=>'<li>'+esc(n)+'</li>').join('')+'</ol><p class="upgrade-muted">'+L('Sample itinerary. Dates and availability are illustrative.','Пример маршрута. Даты и доступность условные.')+'</p>');
 });
 intercept('.main-nav a[href="#stays"]',()=>{document.querySelector('.search-tab[data-mode="Hotels"]').click();document.querySelector('.search-panel-wrap').scrollIntoView({behavior:'smooth'})});
 intercept('.editorial-copy .button-link',()=>{modal(L('Field notes','Путевые заметки'),'<p>'+L('Choose a slower pace. Explore one neighbourhood at a time, check local opening hours and leave space for unplanned stops.','Путешествуйте в спокойном темпе. Изучайте районы по очереди, проверяйте часы работы и оставляйте время для неожиданных остановок.')+'</p>')});
 intercept('.header-actions [data-search-trigger]',()=>{document.querySelector('.search-panel-wrap').scrollIntoView({behavior:'smooth'});document.querySelectorAll('.search-field input')[1].focus()});
 intercept('.header-actions [data-profile-trigger]',()=>document.querySelector('#stays').scrollIntoView({behavior:'smooth'}));
 renderDestinations(document.querySelector('.category.active').dataset.filter);
})();
if(new URLSearchParams(location.search).get('try')==='travel')requestAnimationFrame(()=>{document.querySelector('#map').scrollIntoView({block:'center'})});
