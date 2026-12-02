{
const PKG=[
  {id:'classic',name:'Classic',hrs:4,flag:'',feat:['The truck and full rig','4 hours of DJ performance','Wireless microphone','Lighting matched to your colours','Travel anywhere in Munster']},
  {id:'sport',name:'Sport',hrs:5,flag:'Most booked',feat:['Everything in Classic','5 hours of DJ performance','Haze for the light beams','Music planning call','Drinks reception playlist']},
  {id:'launch',name:'Launch Edition',hrs:6,flag:'',feat:['Everything in Sport','6 hours of DJ performance','Additional sub-bass speaker','30 m of festoon lighting','Ceremony audio with second mic']}
];
const ADD=[
  {id:'hour',name:'Extra hour'},
  {id:'haze',name:'Haze machine',not:['sport','launch']},
  {id:'sign',name:'LED name sign'},
  {id:'festoon',name:'Festoon lighting',not:['launch']},
  {id:'ceremony',name:'Ceremony audio',not:['launch']},
  {id:'sax',name:'Live sax, 1 hour'}
];
const MONTHS=['May','June','July','August','September'];
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const st={pkg:'sport',month:5,date:null,add:new Set()};
const $=id=>document.getElementById(id);

$('trims').innerHTML=PKG.map(p=>`<article class="trim${p.flag?' hl':''}">${p.flag?`<span class="flag">${p.flag}</span>`:''}<h3>${p.name}</h3><div class="hrs">${p.hrs} hours</div><ul>${p.feat.map(f=>`<li>${f}</li>`).join('')}</ul><a class="btn ghost" href="#build" data-pick="${p.id}">Build with ${p.name}</a></article>`).join('');
$('trims').addEventListener('click',e=>{const a=e.target.closest('[data-pick]');if(a){st.pkg=a.dataset.pick;const r=document.querySelector(`input[name=pkg][value=${st.pkg}]`);if(r)r.checked=true;render()}});

$('pkgOpts').innerHTML=PKG.map(p=>`<label class="opt"><input type="radio" name="pkg" value="${p.id}"${p.id===st.pkg?' checked':''}><div><b>${p.name}</b><em>${p.hrs} hours</em></div></label>`).join('');
$('pkgOpts').addEventListener('change',e=>{st.pkg=e.target.value;render()});


$('addOpts').innerHTML=ADD.map(a=>`<label class="opt" data-a="${a.id}"><input type="checkbox" value="${a.id}"><div><b>${a.name}</b><em>Add</em></div></label>`).join('');
$('addOpts').addEventListener('change',e=>{e.target.checked?st.add.add(e.target.value):st.add.delete(e.target.value);render()});

$('months').innerHTML=MONTHS.map((m,i)=>`<button type="button" data-mo="${i+4}">${m}</button>`).join('');
$('months').addEventListener('click',e=>{const b=e.target.closest('[data-mo]');if(b){st.month=+b.dataset.mo;drawDates()}});
function drawDates(){
  document.querySelectorAll('#months button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mo===st.month));
  const out=[];const d=new Date(2027,st.month,1);
  while(d.getMonth()===st.month){const w=d.getDay();if(w===5||w===6||w===0){const k=`2027-${String(st.month+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;out.push(`<button type="button" data-d="${k}" aria-pressed="${k===st.date}">${d.getDate()}<small>${DOW[w]}</small></button>`)}d.setDate(d.getDate()+1)}
  $('dates').innerHTML=out.join('');
}
$('dates').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b){st.date=b.dataset.d;drawDates();render()}});
const fmtDate=k=>{const [y,m,d]=k.split('-').map(Number);const dt=new Date(y,m-1,d);return `${DOW[dt.getDay()]} ${d} ${MONTHS[m-5]} ${y}`};

function render(){
  const p=PKG.find(x=>x.id===st.pkg);
  document.querySelectorAll('#addOpts .opt').forEach(l=>{const a=ADD.find(x=>x.id===l.dataset.a);const inc=a.not&&a.not.includes(st.pkg);l.hidden=inc;if(inc){st.add.delete(a.id);l.querySelector('input').checked=false}});
  const adds=ADD.filter(a=>st.add.has(a.id));
  $('sumName').textContent='Tailgate Sessions · '+p.name;
  $('lines').innerHTML=[['Package',p.name+', '+p.hrs+' hours'],['Date',st.date?fmtDate(st.date):'Not chosen'],...adds.map(a=>['Extra',a.name])].map(([a,b])=>`<div><span>${a}</span><span>${b}</span></div>`).join('');
  $('mbName').textContent=p.name+(st.date?' · '+fmtDate(st.date).replace(' 2027',''):'');
  $('dateLbl').textContent=st.date?fmtDate(st.date):'Summer 2027';
  $('fDate').value=st.date?fmtDate(st.date):'';
  $('fBuild').value=`${p.name} package${adds.length?', plus '+adds.map(a=>a.name).join(', '):''}`;
}

/* hero slider: studio shot, then the field shot */
const track=$('track'),dots=[...document.querySelectorAll('#dots button')];let slide=0,slideTimer=null;
function goSlide(i){slide=i;track.style.transform=`translateX(${-100*i}%)`;dots.forEach((d,k)=>d.setAttribute('aria-pressed',k===i))}
function startSlides(){clearInterval(slideTimer);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)slideTimer=setInterval(()=>goSlide((slide+1)%dots.length),5000)}
dots.forEach(d=>d.addEventListener('click',()=>{goSlide(+d.dataset.i);startSlides()}));
startSlides();

/* mobile price bar shows while the builder is on screen */
const bio=new IntersectionObserver(es=>es.forEach(e=>$('mbar').classList.toggle('on',e.isIntersecting)),{rootMargin:'-20% 0px -30% 0px'});
bio.observe($('build'));

$('form').addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('fName').value.trim(),email=$('fEmail').value.trim(),phone=$('fPhone').value.trim();
  const miss=[!name&&'your name',!phone&&'a phone number',!/^\S+@\S+\.\S+$/.test(email)&&'a valid email',!$('fCounty').value.trim()&&'your county',!st.date&&'a date (choose one in Build your night)'].filter(Boolean);
  if(miss.length){$('err').textContent='Please add '+miss.join(', ')+'.';$('err').hidden=false;return}
  $('err').hidden=true;
  const body=`Name: ${name}\nPhone: ${phone}\nEmail: ${email}\nDate: ${$('fDate').value}\nCounty: ${$('fCounty').value}\nGuests: ${$('fGuests').value}\nVenue: ${$('fVenue').value}\nBuild: ${$('fBuild').value}\n\n${$('fMsg').value}`;
  const href='mailto:bookings@tailgatesessions.ie?subject='+encodeURIComponent('Booking request: '+$('fDate').value)+'&body='+encodeURIComponent(body);
  const d=$('done');d.hidden=false;d.innerHTML='';
  const h=document.createElement('b');h.textContent='Your request is ready for '+$('fDate').value+'.';
  const p=document.createElement('p');p.textContent='Open it in your email app to send, or email the details to bookings@tailgatesessions.ie. We reply within 24 hours.';
  const a=document.createElement('a');a.className='btn';a.href=href;a.textContent='Open in email';a.style.marginTop='14px';
  d.append(h,p,a);
});

/* default date: first Saturday in June */
st.date='2027-06-05';st.month=5;
drawDates();render();
}
