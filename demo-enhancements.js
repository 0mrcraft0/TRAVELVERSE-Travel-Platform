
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

 update();
})();
