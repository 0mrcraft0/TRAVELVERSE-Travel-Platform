(()=>{
 const {L,esc,modal,intercept,button}=UpgradeKit;
 const slow=['Amalfi Coast','Kyoto'];
 renderDestinations=function(filter='All'){
  const items=destinations.filter(x=>filter==='All'||x.type===filter||(filter==='Slow travel'&&slow.includes(x.name)));
  destinationGrid.innerHTML=items.map(x=>'<article class="destination-card"><img loading="lazy" src="'+esc(x.image)+'" alt="'+esc(x.name)+'"><button class="save-place '+(saved.includes(x.name)?'saved':'')+'" data-save="'+esc(x.name)+'" aria-label="'+esc(L('Save ','Сохранить ')+x.name)+'">'+(saved.includes(x.name)?'♥':'♡')+'</button><div class="destination-content"><p>'+esc(x.place)+'</p><h3>'+esc(x.name)+'</h3><button class="upgrade-detail" data-place-detail="'+esc(x.name)+'">'+L('View guide ↗','Открыть гид ↗')+'</button></div></article>').join('')||'<p>'+L('No destinations found.','Направления не найдены.')+'</p>';
  destinationGrid.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>toggleSave(b.dataset.save));
 };
 const notes={
 'Amalfi Coast':['Walk the old town and visit the harbour','Take a coastal ferry to nearby villages','Leave a free morning for local cafés'],
 'Kyoto':['Explore the eastern temple district','Walk through the bamboo grove early','Visit a traditional tea house'],
 'Dolomites':['Settle into a mountain village','Choose a marked valley walking route','Explore a local mountain refuge'],
 'Marrakech':['Explore the medina with a local guide','Visit a garden and artisan workshops','Plan a relaxed market morning']
 };
 function guide(name){const x=destinations.find(d=>d.name===name);if(!x)return;const d=modal(name,'<img class="upgrade-cover" src="'+esc(x.image)+'" alt=""><p>'+esc(x.place)+'</p><ol class="upgrade-list">'+notes[name].map(n=>'<li>'+esc(n)+'</li>').join('')+'</ol><p class="upgrade-muted">'+L('Illustrative three-day outline. Check local availability before travelling.','Пример на три дня. Перед поездкой проверьте доступность.')+'</p>');d.append(button(saved.includes(name)?L('Remove from plan','Убрать из плана'):L('Save to plan','Добавить в план'),()=>{toggleSave(name);d.close()}))}
 intercept('[data-place-detail]',b=>guide(b.dataset.placeDetail));
 intercept('#searchButton',()=>{
  const fields=[...document.querySelectorAll('.search-field input')],mode=document.querySelector('.search-tab.active').dataset.mode;
  if(fields.some(f=>!f.reportValidity())||!fields[0].value.trim())return;
  const q=fields[1].value.trim().toLowerCase(),date=fields[2].value,people=Number(fields[3].value),origin=fields[0].value.trim();
  const aliases={'Amalfi Coast':'Амальфитанское побережье','Kyoto':'Киото','Dolomites':'Доломиты','Marrakech':'Марракеш'};
  const matches=destinations.filter(x=>!q||(x.name+' '+x.place+' '+aliases[x.name]).toLowerCase().includes(q));
  const labels=mode==='Flights'?['Flight options','Варианты перелёта']:mode==='Hotels'?['Stay options','Варианты проживания']:['Activity options','Варианты занятий'];
  const d=modal(L(...labels),'<p>'+esc(origin)+' → '+esc(q||L('Any destination','Любое направление'))+' · '+esc(date)+' · '+people+'</p><div class="upgrade-list"></div><p class="upgrade-muted">'+L('Sample options and prices. No live bookings.','Учебные варианты и цены. Бронирование недоступно.')+'</p>');
  const box=d.querySelector('.upgrade-list');
  if(!matches.length)box.textContent=L('No matching destinations.','Направления не найдены.');
  matches.forEach((x,i)=>{
   const row=document.createElement('div');row.className='upgrade-row';
   const description=mode==='Flights'?L('Economy · outbound flight','Эконом · перелёт туда'):mode==='Hotels'?L('Boutique stay · per night','Бутик-отель · за ночь'):L('Guided experience · 3 hours','Экскурсия · 3 часа');
   const price=Math.round(x.price*(mode==='Flights'?.55:mode==='Hotels'?.12:.08)*people);
   const label=document.createElement('strong');label.textContent=L(x.name,aliases[x.name]||x.name)+' · $'+price.toLocaleString();row.append(label,document.createTextNode(' '+description+' '),button(L('View guide','Открыть гид'),()=>{d.close();guide(x.name)}));box.append(row);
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
 intercept('.header-actions [aria-label="Search"]',()=>{document.querySelector('.search-panel-wrap').scrollIntoView({behavior:'smooth'});document.querySelectorAll('.search-field input')[1].focus()});
 intercept('.header-actions [aria-label="Profile"]',()=>document.querySelector('#stays').scrollIntoView({behavior:'smooth'}));
 renderDestinations(document.querySelector('.category.active').dataset.filter);
})();