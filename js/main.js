(function(){
"use strict";
var $=function(s){return document.querySelector(s)},$$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
document.documentElement.classList.add("js");

/* Light and dark mode: follows the system until the toggle is used. index.html applies the saved choice before the page is drawn */
var root=document.documentElement,sys=matchMedia("(prefers-color-scheme:dark)"),tb=$("#theme");
function isDark(){return root.dataset.theme?root.dataset.theme==="dark":sys.matches}
function themeButton(){var d=isDark(),l="Switch to "+(d?"light":"dark")+" mode";tb.classList.toggle("dark",d);tb.setAttribute("aria-label",l);tb.title=l}
tb.addEventListener("click",function(){var t=isDark()?"light":"dark";root.dataset.theme=t;themeButton();try{localStorage.setItem("minato-wiki-theme",t)}catch(e){}});
sys.addEventListener("change",themeButton);themeButton();tb.hidden=false;

function glyph(n){var e=document.createElement("span");e.className="g";e.setAttribute("role","img");e.setAttribute("aria-label","Symbol for "+n);e.style.backgroundPosition=(-(25+150*(n-1))*.4)+"px -10px";return e}
for(var n=1;n<10;n++){var li=document.createElement("li");li.appendChild(glyph(n));li.appendChild(document.createTextNode(n));$("#glyphs").appendChild(li)}

/* Same generator as .NET System.Random, ported from tools/locked-room.py */
function NetRandom(seed){var B=2147483647,mj=161803398-Math.abs(seed),a=[],i,k,ii,mk=1;for(i=0;i<56;i++)a[i]=0;if(mj<0)mj+=B;a[55]=mj;
 for(i=1;i<55;i++){ii=21*i%55;a[ii]=mk;mk=mj-mk;if(mk<0)mk+=B;mj=a[ii]}
 for(k=0;k<4;k++)for(i=1;i<56;i++){a[i]-=a[1+(i+30)%55];if(a[i]<0)a[i]+=B}
 var p=0,q=21;this.next=function(){p=p%55+1;q=q%55+1;var r=a[p]-a[q];if(r===B)r--;if(r<0)r+=B;a[p]=r;return r};
 this.between=function(lo,hi){return Math.trunc(this.next()*(1/B)*(hi-lo))+lo}}
function sequence(seed){var r=new NetRandom(seed^0x51A1),key=[r.next(),r.next(),r.next()];var o=[0,1,2].sort(function(x,y){return key[x]-key[y]||x-y});r=new NetRandom(seed^0x51DE);return o.map(function(k){return[k,r.between(1,10)]})}
window.sequence=sequence;
var ACT=["Click the locked room","Flag the locked room","Click the Ancient sigil in your relics"];
$("#seed").addEventListener("input",function(){var v=this.value.replace(/\s/g,""),m=$("#seedmsg");m.textContent="";if(!v)return;
 if(!/^\d{1,10}$/.test(v)||+v>2147483647){m.textContent="Enter the seed as digits only, the way the game shows it.";return}
 var ol=document.createElement("ol");sequence(+v).forEach(function(s,i){var li=document.createElement("li"),d=document.createElement("div"),b=document.createElement("b"),sm=document.createElement("small");li.appendChild(glyph(s[1]));b.textContent=s[1]+(s[1]===1?" time":" times");d.appendChild(document.createTextNode((i+1)+". "+ACT[s[0]]+", "));d.appendChild(b);sm.textContent="Clue on A"+(i+1);d.appendChild(sm);li.appendChild(d);ol.appendChild(li)});m.appendChild(ol)});

var secs=$$(".items tbody"),rows=$$(".items tbody tr:not(.sec)").map(function(r){return{el:r,name:r.cells[1].textContent,type:r.cells[2].textContent,text:[1,2,3,6].map(function(i){var c=r.cells[i].cloneNode(true),g=c.querySelector(".get");if(g)g.remove();return c.textContent}).join(" ").toLowerCase(),desc:r.cells[6].firstChild.textContent}}),type="All";
["All"].concat(rows.map(function(r){return r.type}).filter(function(t,i,a){return a.indexOf(t)===i})).forEach(function(t){var b=document.createElement("button");b.type="button";b.textContent=t;b.setAttribute("aria-pressed",t==="All");b.addEventListener("click",function(){type=t;$$("#types button").forEach(function(x){x.setAttribute("aria-pressed",x===b)});filter()});$("#types").appendChild(b)});
function filter(){var q=$("#iq").value.trim().toLowerCase(),c=0;rows.forEach(function(r){var ok=(type==="All"||r.type===type)&&r.text.indexOf(q)>=0;r.el.hidden=!ok;if(ok)c++});secs.forEach(function(s){s.hidden=!s.querySelector("tr:not(.sec):not([hidden])")});$("#count").textContent=c?c+(c===1?" entry":" entries"):"Nothing matches. Try fewer letters or another type."}
$("#iq").addEventListener("input",filter);filter();

/* Achievement checklist, kept in this browser when it allows it */
var boxes=$$(".checks input"),AKEY="minato-wiki-achievements";
function tally(){$("#achcount").textContent=boxes.filter(function(b){return b.checked}).length+" of "+boxes.length+" done"}
try{var got=JSON.parse(localStorage.getItem(AKEY))||[];boxes.forEach(function(b){b.checked=got.indexOf(b.id)>=0})}catch(e){}
boxes.forEach(function(b){b.addEventListener("change",function(){tally();try{localStorage.setItem(AKEY,JSON.stringify(boxes.filter(function(x){return x.checked}).map(function(x){return x.id})))}catch(e){}})});tally();

var pages=$$(".page");
function plain(el){return Array.prototype.map.call(el.querySelectorAll("h1,h2,p,li,td,th"),function(x){return x.textContent.trim()}).join(" · ").replace(/\s+/g," ")}
function show(){var h=decodeURIComponent(location.hash.slice(1)).split("/"),id=pages.some(function(p){return p.id===h[0]})?h[0]:"home";
 pages.forEach(function(p){p.classList.toggle("on",p.id===id)});
 $$(".side nav a").forEach(function(a){if(a.getAttribute("href")==="#"+id){a.setAttribute("aria-current","page");var g=a.closest("details");if(g)g.open=true}else a.removeAttribute("aria-current")});
 if(id==="items"&&h[1]){$("#iq").value=h[1];type="All";$$("#types button").forEach(function(x,i){x.setAttribute("aria-pressed",i===0)});filter()}
 document.title=(id==="home"?"":$("#"+id+" h1").textContent+" · ")+"Minato mini wiki";if(id!=="home"&&matchMedia("(max-width:760px)").matches)$("#"+id).scrollIntoView();else scrollTo(0,0);
 var sub=h[1]&&document.getElementById(h.join("/"));if(sub)sub.scrollIntoView()}
/* Remember which menu groups are open */
var groups=$$(".side details"),KEY="minato-wiki-menu";
try{var saved=JSON.parse(localStorage.getItem(KEY))||[];groups.forEach(function(g){g.open=saved.indexOf(g.querySelector("summary").textContent)>=0})}catch(e){}
groups.forEach(function(g){g.addEventListener("toggle",function(){try{localStorage.setItem(KEY,JSON.stringify(groups.filter(function(x){return x.open}).map(function(x){return x.querySelector("summary").textContent})))}catch(e){}})});
addEventListener("hashchange",show);show();

$("#q").addEventListener("input",function(){var q=this.value.trim().toLowerCase(),ul=$("#hits"),out=[];ul.textContent="";ul.hidden=!q;if(!q)return;
 pages.forEach(function(p){if(p.id==="items")return;var t=plain(p),i=t.toLowerCase().indexOf(q);if(i>=0){var s=Math.max(0,t.lastIndexOf(" ",Math.max(0,i-25)));out.push([p.querySelector("h1").textContent,t.slice(s,i+q.length+45).trim(),"#"+p.id])}});
 rows.filter(function(r){return r.text.indexOf(q)>=0}).sort(function(a,b){return(b.name.toLowerCase().indexOf(q)>=0)-(a.name.toLowerCase().indexOf(q)>=0)}).slice(0,8).forEach(function(r){out.push([r.name,r.type+": "+r.desc.slice(0,80),"#items/"+encodeURIComponent(r.name)])});
 if(!out.length){var e=document.createElement("li");e.textContent="Nothing found.";ul.appendChild(e)}
 out.forEach(function(o){var li=document.createElement("li"),a=document.createElement("a"),s=document.createElement("small");a.href=o[2];a.textContent=o[0];s.textContent=o[1];a.appendChild(s);li.appendChild(a);ul.appendChild(li)})});
$("#hits").addEventListener("click",function(e){if(e.target.closest("a")){$("#q").value="";this.hidden=true}});
})();
