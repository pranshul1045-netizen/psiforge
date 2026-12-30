(function(){
var WHATSAPP='919571570903',EMAIL='pranshul1045@gmail.com';
var $=function(i){return document.getElementById(i)};

var nav=$('nav'),menu=$('menu');
function setMenu(o){nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Close menu':'Open menu');document.body.style.overflow=o?'hidden':''}
menu.onclick=function(){setMenu(!nav.classList.contains('open'))};
nav.onclick=function(e){if(e.target.closest('a'))setMenu(false)};
addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
document.addEventListener('click',function(e){if(!e.target.closest('header'))setMenu(false)});
matchMedia('(min-width:861px)').addEventListener('change',function(){setMenu(false)});


if('IntersectionObserver' in window){
document.documentElement.classList.add('js');
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
}

if($('calc')){
var base=[[15000,7],[45000,18],[80000,30]],
scales=[['1–5 pages',1,0],['6–12 pages or up to 10 SKUs',1.3,4],['13–25 pages or SKUs',1.65,8],['25+ SKUs / multi-page',2.1,14]],
rupee=function(n){return '₹'+n.toLocaleString('en-IN')},spec='';
function calc(){
var t=+$('type').value,s=scales[+$('scale').value],price=base[t][0]*s[1],days=base[t][1]+s[2],mods=[];
document.querySelectorAll('.sw:checked').forEach(function(c){price+=+c.dataset.p;days+=+c.dataset.d;mods.push(c.dataset.n)});
price=Math.round(price/500)*500;
var usesAI=$('ai').checked||t===2,server=usesAI?'₹0 + AI usage':'₹0 / mo';
$('scaleOut').textContent=s[0];$('scale').setAttribute('aria-valuetext',s[0]);
$('price').textContent=rupee(price);$('days').textContent=days+' days';$('server').textContent=server;$('domain').textContent=rupee(+$('tld').value);
spec='Project: '+$('type').selectedOptions[0].text+'\nScale: '+s[0]+'\nModules: '+(mods.join(', ')||'None')+'\nDomain: '+$('tld').selectedOptions[0].text+'\nEstimate: '+rupee(price)+', '+days+' days\nServer: '+server;
}
$('calc').addEventListener('input',calc);$('calc').onsubmit=function(e){e.preventDefault()};calc();

$('send').onclick=function(){location.href='contact.html?type='+$('type').value+'&spec='+encodeURIComponent(spec)};
}
if($('form')){
var q=new URLSearchParams(location.search);
if(q.get('spec')){$('brief').value=q.get('spec');$('ptype').selectedIndex=+q.get('type')||0}
function check(el){
var v=el.value.trim(),m='';
if(!v)m='Enter your '+el.labels[0].textContent.toLowerCase()+'.';
else if(el.id==='phone'&&!/^\+?[\d\s()-]{10,18}$/.test(v))m='Enter a valid number with at least 10 digits.';
if(el.id==='phone'&&v&&v.replace(/\D/g,'').length<10)m='Enter a valid number with at least 10 digits.';
el.setAttribute('aria-invalid',!!m);el.nextElementSibling.textContent=m;return !m;
}
var req=[].slice.call(document.querySelectorAll('#form [required]'));
req.forEach(function(el){el.addEventListener('blur',function(){if(el.value)check(el)});el.addEventListener('input',function(){if(el.getAttribute('aria-invalid')==='true')check(el)})});
$('form').onsubmit=function(e){
e.preventDefault();
var bad=req.filter(function(el){return !check(el)});
if(bad.length){bad[0].focus();return}
var msg='Psiforge inquiry\nName: '+$('name').value.trim()+'\nBusiness: '+$('biz').value.trim()+'\nPhone: '+$('phone').value.trim()+'\nType: '+$('ptype').value+'\nBrief:\n'+$('brief').value.trim(),
r=$('receipt');r.hidden=false;
var url='https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(msg),a=document.createElement('a');
a.href=url;a.target='_blank';a.rel='noopener';a.className='btn';a.textContent='Open WhatsApp to Send';
r.textContent='Your inquiry is ready. It reaches us once you send it by WhatsApp or email.\n\n'+msg+'\n\n';r.appendChild(a);
var em=document.createElement('a');em.href='https://mail.google.com/mail/?view=cm&fs=1&to='+EMAIL+'&su='+encodeURIComponent('Psiforge inquiry')+'&body='+encodeURIComponent(msg);em.target='_blank';em.rel='noopener';em.className='btn ghost';em.textContent='Send via Gmail';r.append(' ',em);
var cp=document.createElement('button');cp.type='button';cp.className='btn ghost';cp.textContent='Copy Inquiry';
cp.onclick=function(){var fail=function(){cp.textContent='Copy failed: select the text above'};
if(navigator.clipboard)navigator.clipboard.writeText('To: '+EMAIL+'\n\n'+msg).then(function(){cp.textContent='Copied'},fail);else fail()};
r.append(' ',cp);
r.scrollIntoView({block:'nearest'});
};

}
})();
