const $=s=>document.querySelector(s)
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('jam:'+key))??fallback}catch{return fallback}}
const save=(k,v)=>{try{localStorage.setItem('jam:'+k,JSON.stringify(v))}catch{}}
let ar=read('ar',false), bag=read('bag',{}), fav=read('fav',[]),slide=0,filter='all',current='',photo=0
const t=(en,arabic)=>ar?arabic:en
const icons={
search:'<circle cx="10.5" cy="10.5" r="7.7"/><path d="m16.3 16.3 5.2 5.2"/>',
heart:'<path d="M12 21 3.7 12.6C-2.6 5.6 6.9-1.3 12 5.9 17.1-1.3 26.6 5.6 20.3 12.6Z"/>',
bag:'<path d="M4.5 7.5h15l1 14h-17zM8 9V6a4 4 0 0 1 8 0v3"/>',
play:'<path fill="currentColor" stroke="none" d="M7 4.3v15.4L20 12z"/>',
prev:'<path d="m14.8 5-7 7 7 7"/>',next:'<path d="m9.2 5 7 7-7 7"/>',
down:'<path d="m5 9 7 7 7-7"/>',menu:'<path d="M2 8h20M2 16h20"/>',
close:'<path d="m5 5 14 14M5 19 19 5"/>',plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
zoom:'<circle cx="10" cy="10" r="7"/><path d="M15.5 15.5 21 21M7 10h6M10 7v6"/>'
}
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="icon '+k+'">'+icons[k]+'</svg>'
const btn=(act,name,icon,cls='')=>`<button class="iconBtn ${cls}" data-action="${act}" aria-label="${name}" title="${name}">${ico(icon)}</button>`
const cities={CDG:['Paris','باريس'],LHR:['London','لندن'],JFK:['New York','نيويورك'],IST:['Istanbul','إسطنبول'],SYD:['Sydney','سيدني'],FCO:['Rome','روما']}
const colors={
aubergine:['Aubergine','باذنجاني','431535'],mustard:['Mustard','خردلي','aa7e30'],olive:['Olive','زيتي','66634a'],copper:['Copper','نحاسي','a05134'],terracotta:['Terracotta','تيراكوتا','c96747'],navy:['Navy','كحلي','202842'],pink:['Pink','وردي','ea9db2'],sage:['Sage','أخضر ميرمية','9ca392'],sand:['Sand','بيج','cbb396'],mint:['Mint','نعناعي','adeddf'],denim:['Denim blue','أزرق جينز','6c86b2'],brown:['Brown','بني','6e4b36'],rust:['Rust','قرميدي','994834'],plum:['Plum','باذنجاني','532534'],black:['Black','أسود','232123'],wine:['Wine','عنابي','79223b'],mocha:['Mocha','بني موكا','956c58'],beige:['Beige','بيج','d5c2a9'],coral:['Coral','مرجاني','e47760'],yellow:['Yellow','أصفر','efbb1d']}
const catalog=[
['velvet','Velvet Abaya','عباية مخمل',0,0,'An open abaya in deep aubergine velvet. Mauve pleats fan out below three fabric-covered buttons on each cuff.','عباية مفتوحة من المخمل الباذنجاني. تزيّن كل كمّ ثلاثة أزرار مكسوّة بالقماش تعلو ثنيات باللون الموف.',[['aubergine','look','',false,['look','pose','cuff','man']]]],
['amalfi','Amalfi Set','طقم أمالفي',379,499,'A short-sleeved collared shirt with a button front and matching wide-leg trousers.','قميص بأكمام قصيرة وياقة كلاسيكية وأزرار أمامية مع بنطلون واسع بنفس اللون.',[['terracotta','d3fa83','CDG'],['sage','970225','JFK'],['pink','d11874','SYD'],['navy','499641','IST'],['sand','d56450','LHR',true],['mint','045511','FCO',true]]],
['versailles','Versailles Set','طقم فرساي',647,899,'A two-piece set pairing an open velvet abaya with a patterned dress. Both pieces are included.','طقم من قطعتين يجمع بين عباية مخمل مفتوحة وفستان منقوش. السعر يشمل القطعتين.',[['olive','versailles-olive-set','LHR'],['mustard','versailles-mustard-set','CDG'],['copper','versailles-copper-set','IST']]],
['capri','Capri Set','طقم كابري',379,499,'A soft V-neckline and short sleeves with a relaxed drape over matching wide-leg trousers.','بلوزة بياقة على شكل V وأكمام قصيرة تنسدل فوق بنطلون واسع بنفس اللون.',[['denim','838ed4','FCO'],['navy','a25c93','SYD'],['brown','b3a364','CDG'],['rust','d3ec5d','IST'],['olive','ba8719','LHR'],['plum','495fa3','JFK',true]]],
['suzhou','Suzhou Set','طقم سوجو',379,499,'A long-sleeved top with knotted closures, paired with matching wide-leg trousers.','بلوزة بأكمام طويلة وأزرار صينية مع بنطلون واسع بنفس اللون.',[['wine','b7ac4b','JFK'],['black','e9bb70','CDG'],['sage','748cce','LHR'],['mocha','435900','SYD'],['beige','10e782','FCO'],['navy','9ab76d','IST',true]]],
['riviera','Riviera Set','طقم ريفييرا',379,499,'A relaxed, short-sleeved button-up shirt and wide-leg trousers in the same shade.','قميص بأزرار وأكمام قصيرة وقصّة مريحة مع بنطلون واسع من نفس اللون.',[['beige','459862','LHR'],['coral','df3d6e','FCO'],['yellow','62588b','SYD'],['rust','addb63','IST'],['black','1a26ac','JFK']]]
].map(([id,en,arabic,price,was,desc,descAr,variants])=>({id,en,arabic,price,was,desc,descAr,type:['versailles','velvet'].includes(id)?'abayas':'sets',variants:variants.map(([color,img,city,out=false,images=[img]])=>({key:id+'/'+color,color,img,city,out,images}))}))
const products=catalog.flatMap(p=>p.variants.map(v=>({...p,...v})))
const item=key=>products.find(p=>p.key===key)
const selection=Object.fromEntries(catalog.map(p=>[p.id,p.variants[0].key]))
const label=p=>t(p.en,p.arabic),color=p=>t(...colors[p.color]),city=p=>p.city?t(...cities[p.city]):''
const title=p=>label(p)+' · '+color(p)
const money=n=>`<bdi>${n} ${t('SAR','ر.س')}</bdi>`
const price=p=>p.price?`<span class="price">${money(p.price)} <s>${money(p.was)}</s></span>`:`<span class="request">${t('Price on request','السعر عند الطلب')}</span>`
const image=(file,alt,attrs='')=>`<img src="media/${file}.webp" alt="${alt}" ${attrs}>`
const brand='<a href="#top" class="brand" aria-label="JAM Paris" dir="ltr"><strong>JAM</strong><span>PARIS</span></a>'
const wa=message=>'https://wa.me/966504227762?text='+encodeURIComponent(message)

const panel=$('#panel')
function categories(){
return [['all',t('Shop all','الكل')],['abayas',t('Abayas','العبايات')],['sets',t('Matching sets','الأطقم')]]
}
function header(){
const n=Object.values(bag).reduce((a,b)=>a+b,0)
$('#notice').textContent=t('Complimentary shipping on orders of 700 SAR and above','شحن مجاني للطلبات بقيمة 700 ريال فأكثر')
$('header').innerHTML=`<nav class="desktop">${categories().map(([k,v])=>`<button data-action="go:${k}">${v}</button>`).join('')}<a href="#films">${t('Films','الأفلام')}</a></nav>
<div class="mobile">${btn('menu',t('Menu','القائمة'),'menu')}${btn('search',t('Search','بحث'),'search')}</div>${brand}
<div class="tools"><button class="lang" data-action="lang">${t('العربية','EN')}</button>
${btn('search',t('Search','بحث'),'search','desktop')}${btn('fav',t('Wishlist','المفضلة'),'heart',fav.length?'marked':'')}
<button class="bagBtn" data-action="bag" aria-label="${t('Shopping bag','حقيبة التسوق')} (${n})">${ico('bag')}<span>${n}</span></button></div>`
}
function hero(){
const stories=[
[t('New arrival','وصل حديثًا'),t('Aubergine<br><em>Velvet</em>','مخمل<br>باذنجاني'),t('Discover the abaya','اكتشفي العباية'),'view:velvet/aubergine',0],
[t('Matching sets','الأطقم'),t('Six <em>Cities</em>','ست مدن'),t('Shop the sets','تسوّقي الأطقم'),'go:sets',1],
[t('The abaya collection','مجموعة العبايات'),t('The <em>Versailles</em><br>Set','طقم فرساي'),t('Shop Versailles','تسوّقي فرساي'),'view:versailles/olive',null]]
const [k,h,cta,act,film]=stories[slide]
$('.hero').className='hero story'+slide
$('.scene').innerHTML=[`<picture><source media="(max-width:700px)" srcset="media/pose.webp">${image('hero',t('Aubergine velvet with pleated mauve cuffs','مخمل باذنجاني بأكمام موف مكسّرة'),'fetchpriority="high"')}</picture>`,['d3fa83','838ed4','748cce'].map(f=>image(f,'')).join(''),['versailles-copper-set','versailles-olive-set','versailles-mustard-set'].map(f=>image(f,'')).join('')][slide]
$('#story').dir=ar?'rtl':'ltr'
$('#story').innerHTML=`<p class="kicker">${k}</p><h1>${h}</h1><div class="actions"><button class="solid" data-action="${act}">${cta}</button>${film===null?'':`<button class="watch" data-action="film:${film}"><i>${ico('play')}</i>${t('Watch film','شاهدي الفيلم')}</button>`}</div>`
$('.pager').innerHTML=`<div class="counter">0${slide+1}<div class="track">${stories.map((s,i)=>`<button data-action="slide:${i}" aria-label="${s[0]}" aria-pressed="${slide===i}"></button>`).join('')}</div>03</div><div class="arrows">${btn('slide:'+(slide+2)%3,t('Previous campaign','الحملة السابقة'),'prev')}${btn('slide:'+(slide+1)%3,t('Next campaign','الحملة التالية'),'next')}</div>`
}
const heart=p=>btn('like:'+p.key,fav.includes(p.key)?t('Remove from wishlist','إزالة من المفضلة'):t('Save to wishlist','حفظ في المفضلة'),'heart','like '+(fav.includes(p.key)?'active':''))
function swatches(p,action){
return `<div class="colors">${p.variants.map(v=>`<button data-action="${action}:${v.key}" aria-pressed="${p.key===v.key}" class="${v.out?'out':''}" title="${color(v)}${v.out?t(' · Sold out',' · نفد'):''}" aria-label="${color(v)}${v.out?t(' · Sold out',' · نفد'):''}"><span style="background:#${colors[v.color][2]}"></span></button>`).join('')}</div>`
}
function card(p){
return `<article id="${p.id}"><div class="frame"><button class="open" data-action="view:${p.key}">${image(p.img,title(p),'loading="lazy"')}${p.id==='velvet'?image('cuff','','class="alt" loading="lazy"'):''}</button>
${heart(p)}${p.out||!p.price?`<span class="flag">${p.out?t('Sold out','نفد'):t('New in','جديد')}</span>`:''}
${p.price&&!p.out?btn('add:'+p.key,t('Add to bag','أضيفي للحقيبة')+' · '+title(p),'plus','quick'):''}</div>
<div class="line"><button data-action="view:${p.key}" class="name">${label(p)}</button>${price(p)}</div>
<div class="shadeName">${color(p)}</div>${swatches(p,'choose')}</article>`
}
function shop(){
$('.sectionHead').innerHTML=`<h2>${t('The Collection','المجموعة')}</h2><div class="tabs">${categories().map(([id,name])=>`<button aria-pressed="${filter===id}" data-action="filter:${id}">${id==='all'?t('All','الكل'):name}</button>`).join('')}</div>`
$('#grid').innerHTML=catalog.filter(p=>filter==='all'||filter===p.type).map(p=>card(item(selection[p.id]))).join('')
}
function films(){
$('#films').innerHTML=[['cuff',t('Aubergine Velvet','المخمل الباذنجاني')],['',t('Six Cities','ست مدن')]].map(([pic,name],i)=>`<button class="poster" data-action="film:${i}"><div>${pic?image(pic,'','loading="lazy"'):['970225','df3d6e','499641'].map(f=>image(f,'','loading="lazy"')).join('')}</div><span class="filmTitle"><i>${ico('play')}</i>${name}<small>${t('Watch film','شاهدي الفيلم')}</small></span></button>`).join('')
}
function footer(){
$('footer').innerHTML=`<div class="end">${brand}<div><h3>${t('Shop','تسوّقي')}</h3>${categories().map(([k,n])=>`<button data-action="go:${k}">${n}</button>`).join('')}</div><div><h3>${t('Client care','خدمة العملاء')}</h3><button data-action="help">${t('Delivery & returns','الشحن والاسترجاع')}</button><a href="https://wa.me/966504227762" target="_blank" rel="noopener">WhatsApp</a><a href="https://sa-jam.com/" target="_blank" rel="noopener">sa-jam.com</a></div><div><h3>${t('Language','اللغة')}</h3><button data-action="lang">${t('العربية','English')}</button></div></div><div class="copyright"><span>© JAM PARIS 2026</span><span>${t('Saudi Arabia · SAR','السعودية · ر.س')}</span></div>`
}
function render(){
document.documentElement.dir=ar?'rtl':'ltr'
document.documentElement.lang=ar?'ar':'en'
header();hero();shop();films();footer()
}
function close(){if(panel.open)panel.close();panel.innerHTML='';current=''}
function openPanel(type,content,heading=''){
current=type
panel.className=type
panel.setAttribute('aria-label',heading||t('Product and campaign','المنتج والحملة'))
panel.innerHTML=`<div class="inside">${btn('close',t('Close','إغلاق'),'close','x')}${heading?`<h2>${heading}</h2>`:''}${content}</div>`
if(!panel.open)panel.showModal()
panel.scrollTop=0
}
const delivery=()=>t('Aramex delivery is 29 SAR, or free on orders of 700 SAR and above.','الشحن عبر أرامكس بـ 29 ريال، ومجاني للطلبات بقيمة 700 ريال فأكثر.')
const returns=()=>`<p>${delivery()}</p><p>${t('Returns or exchanges within 30 days.','الاسترجاع أو الاستبدال خلال 30 يومًا.')} <a class="underline" href="https://sa-jam.com/#/returns" target="_blank" rel="noopener">${t('Read the policy','تفاصيل السياسة')}</a></p>`
const filmNames=()=>[t('Aubergine Velvet','المخمل الباذنجاني'),t('Six Cities','ست مدن')]
function film(i){
openPanel('cinema',`<video controls autoplay playsinline src="media/JAM-${i?'Six-Cities':'Velvet'}.mp4" aria-label="${filmNames()[i]}"></video><button class="solid" data-action="${i?'go:sets':'view:velvet/aubergine'}">${i?t('Shop matching sets','تسوّقي الأطقم'):t('Discover the abaya','اكتشفي العباية')}</button>`)
}
let chosen
function detail(key,n=0){
chosen=key;photo=n
const p=item(key)
const inquiry=t('Hi JAM, could you confirm the price, sizing and availability of the Aubergine Velvet Abaya?','السلام عليكم، ممكن أعرف سعر ومقاس عباية المخمل الباذنجاني وهل هي متوفرة؟')
openPanel('detail',`<div class="gallery"><button class="enlarge" data-action="zoom" aria-label="${t('Zoom in','تكبير')}">${image(p.images[n],title(p))}${ico('zoom')}</button>
${p.images.length>1?`<div class="thumbs">${p.images.map((file,j)=>`<button aria-pressed="${n===j}" data-action="thumb:${j}">${image(file,[t('Full length','الإطلالة كاملة'),t('On model','على العارضة'),t('Cuff detail','تفاصيل الأكمام'),t('On mannequin','على المانيكان')][j])}</button>`).join('')}</div>`:''}</div>
<div class="info"><small>${p.city?city(p):t('New arrival','وصل حديثًا')}</small><h2>${label(p)}</h2>${price(p)}
<p>${t(p.desc,p.descAr)}</p><div class="choice">${t('Color','اللون')} · ${color(p)}</div>${swatches(p,'view')}
${p.price?`<p>${t('Size · One size','المقاس · فري سايز')}</p>`:''}
<div class="buy">${p.price?`<button class="solid" data-action="add:${p.key}" ${p.out?'disabled':''}>${p.out?t('Sold out','نفد المخزون'):t('Add to bag','أضيفي للحقيبة')}</button>`:`<a class="solid" href="${wa(inquiry)}" target="_blank" rel="noopener">${t('Enquire on WhatsApp','استفسري عبر واتساب')}</a>`}${heart(p)}</div>
${p.id!=='versailles'?`<button class="watch" data-action="film:${p.price?1:0}"><i>${ico('play')}</i>${t('Watch film','شاهدي الفيلم')}</button>`:''}
${p.price?`<details><summary>${t('Delivery & returns','الشحن والاسترجاع')}</summary>${returns()}</details><a class="underline original" href="https://sa-jam.com/#/p/${p.key}" target="_blank" rel="noopener">${t('View on sa-jam.com','التفاصيل على sa-jam.com')}</a>`:''}</div>`)
}
function row(p,mode){
let q=bag[p.key]
return `<div class="row"><button data-action="view:${p.key}">${image(p.img,title(p))}</button><div><button class="name" data-action="view:${p.key}">${label(p)}</button>
<div class="shadeName">${color(p)}${p.out?t(' · Sold out',' · نفد'):''}</div>${mode==='bag'?money(q*p.price):price(p)}
${mode==='bag'?`<div class="quantity">${btn('less:'+p.key,t('Decrease','تقليل'),'minus')}<span>${q}</span>${btn('add:'+p.key,t('Increase','زيادة'),'plus')}</div>`:''}</div>
${mode==='bag'?btn('remove:'+p.key,t('Remove','حذف'),'close'):heart(p)}</div>`
}
const shopMore=()=>`<button class="solid" data-action="go:all">${t('Shop the collection','تسوّقي المجموعة')}</button>`
function wishlist(){openPanel('wishlist',fav.length?fav.map(k=>row(item(k),'fav')).join(''):`<p>${t('Tap a heart to save a style and color here.','اضغطي على القلب لحفظ إطلالاتك المفضلة هنا.')}</p>${shopMore()}`,t('Wishlist','المفضلة'))}
function search(){
openPanel('searchPanel',`<div class="searchbox">${ico('search')}<input type="search" placeholder="${t('Search by style, color or city','ابحثي بالتصميم أو اللون أو المدينة')}" aria-label="${t('Search','بحث')}"></div><div class="results"></div>`,t('Search','بحث'))
const input=$('dialog input')
input.oninput=()=>{
const words=input.value.toLowerCase().trim().split(/\s+/)
const matches=products.filter(p=>words.every(w=>[p.id,p.en,p.arabic,...colors[p.color],...(cities[p.city]||[]),p.color,p.type,p.type==='sets'?'أطقم matching':'عباية abaya velvet'].join(' ').toLowerCase().includes(w)))
$('.results').innerHTML=matches.length?matches.map(p=>row(p,'search')).join(''):`<p>${t('No matches. Try a different style, color or city.','لا توجد نتائج. جرّبي لونًا أو تصميمًا أو مدينة أخرى.')}</p>`
}
input.oninput();input.focus()
}
function cart(){
const entries=Object.entries(bag).map(([k,n])=>[item(k),n]),sub=entries.reduce((sum,[p,q])=>sum+p.price*q,0),shipping=sub>=700?0:29
const message=[t('Hello JAM, I’d like to order the following items.','السلام عليكم، أرغب بطلب القطع التالية'),...entries.map(([p,n])=>n+' × '+title(p)+' — '+(n*p.price)+' '+t('SAR','ر.س')+'\nhttps://sa-jam.com/#/p/'+p.key),t('Estimated total including delivery','المجموع التقديري مع الشحن')+' '+(sub+shipping)+' '+t('SAR','ر.س'),t('Please confirm availability and payment details.','فضلاً أكّدوا لي التوفر وطريقة الدفع.')].join('\n')
openPanel('cart',sub?`<div class="progress">${shipping?t('You’re '+(700-sub)+' SAR away from free shipping.','باقي '+(700-sub)+' ريال للشحن المجاني.'):t('Your order qualifies for free shipping.','طلبك مؤهل للشحن المجاني.')}<div><b style="width:${Math.min(sub/7,100)}%"></b></div></div>
${entries.map(([p])=>row(p,'bag')).join('')}
<div class="totals"><div>${t('Subtotal','المجموع الفرعي')}${money(sub)}</div><div>${t('Aramex delivery','شحن أرامكس')}${shipping?money(shipping):t('Free','مجاني')}</div><div>${t('Estimated total','المجموع التقديري')}${money(sub+shipping)}</div></div>
<a class="solid" href="${wa(message)}" target="_blank" rel="noopener">${t('Order via WhatsApp','اطلبي عبر واتساب')}</a><p class="note">${t('Review and send your message to JAM to confirm availability and payment.','راجعي الطلب وأرسلي الرسالة إلى JAM لتأكيد التوفر والدفع.')}</p><button class="underline" data-action="close">${t('Continue shopping','متابعة التسوّق')}</button>`:`<p>${t('Your bag is empty.','حقيبتك فارغة.')}</p>${shopMore()}`,t('Shopping bag','حقيبة التسوق'))
}
function toggleFav(k){
fav=fav.includes(k)?fav.filter(v=>v!==k):[k,...fav];save('fav',fav)
header()
document.querySelectorAll('[data-action="like:'+k+'"]').forEach(el=>el.outerHTML=heart(item(k)))
if(current==='wishlist')wishlist()
}
document.addEventListener('click',e=>{
const control=e.target.closest('[data-action]')
if(!control)return
const [act,k]=control.dataset.action.split(':')
switch(act){
case 'close':close();break
case 'lang':ar=!ar;save('ar',ar);render();break
case 'slide':slide=Number(k);hero();break
case 'go':close();filter=k;shop();$('#shop').scrollIntoView();break
case 'filter':filter=k;shop();break
case 'choose':{let p=item(k);selection[p.id]=k;$('#'+p.id).outerHTML=card(p);break}
case 'view':detail(k);break
case 'thumb':detail(chosen,+k);break
case 'zoom':$('.gallery').classList.toggle('zoomed');break
case 'film':film(+k);break
case 'fav':wishlist();break
case 'like':toggleFav(k);break
case 'search':search();break
case 'bag':cart();break
case 'add':case 'less':case 'remove':
if(!item(k)?.price||item(k).out)break
bag[k]=act==='remove'?0:(bag[k]||0)+(act==='add'?1:-1);if(bag[k]<=0)delete bag[k]
save('bag',bag);header();cart();break
case 'menu':openPanel('menuPanel',categories().map(([id,n])=>`<button data-action="go:${id}">${n}</button>`).join('')+`<a href="#films" data-action="close">${t('Films','الأفلام')}</a><button data-action="help">${t('Delivery & returns','الشحن والاسترجاع')}</button>`,'JAM Paris');break
case 'help':openPanel('help',returns()+'<a class="solid" href="https://wa.me/966504227762" target="_blank" rel="noopener">WhatsApp</a>',t('Delivery & returns','الشحن والاسترجاع'));break
}
})
panel.addEventListener('click',e=>{if(e.target===panel)close()})
panel.addEventListener('cancel',()=>{panel.innerHTML='';current=''})
let touch
$('.hero').addEventListener('touchstart',e=>touch=e.touches[0],{passive:true})
$('.hero').addEventListener('touchend',e=>{if(!touch)return;let pt=e.changedTouches[0],dx=pt.clientX-touch.clientX;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(pt.clientY-touch.clientY)*1.5){slide=(slide+(dx>0?2:1))%3;hero()}touch=null},{passive:true})
render()
