const URL="https://day.supregi2.com/s/index.php";
const PROXY="https://api.allorigins.win/raw?url="+encodeURIComponent(URL);
const INTERVAL=30000;
let current=[], waiting=[];

const $=id=>document.getElementById(id);
function save(){
 const n=$("myNumber").value.trim();
 if(!n||+n<1||+n>2000){$("saved").textContent="1〜2000の番号を入力してください";return}
 localStorage.setItem("shibuyaNumber",n); $("saved").textContent="保存済み："+n; update();
}
function init(){
 const n=localStorage.getItem("shibuyaNumber");
 if(n){$("myNumber").value=n;$("saved").textContent="保存済み："+n}
 load();
}
function textNumbers(root){
 return [...root.querySelectorAll("*")].map(e=>e.children.length===0?e.textContent.trim():"")
 .filter(t=>/^\d{1,4}$/.test(t));
}
function render(list,el,empty="なし"){
 el.innerHTML=list.length?list.map(n=>`<span class="num">${n}</span>`).join(""):empty;
}
function update(){
 const n=$("myNumber").value.trim();
 if(!n){$("message").textContent="番号を入力してください";$("detail").textContent="---";return}
 if(current.includes(n)){
   $("status").classList.add("alert");
   $("message").textContent="あなたの番号です！";
   $("detail").textContent="現在のご案内中番号に入っています。店舗へ向かってください。";
 }else{
   $("status").classList.remove("alert");
   const idx=waiting.indexOf(n);
   $("message").textContent="まだご案内前です";
   $("detail").textContent=idx>=0?`待ち番号の${idx+1}番目（取得できた範囲）`:"現在の表示内にはありません";
 }
}
async function load(){
 $("current").textContent="取得中…"; $("waiting").textContent="取得中…";
 try{
  const r=await fetch(PROXY,{cache:"no-store"});
  if(!r.ok)throw Error("HTTP "+r.status);
  const html=await r.text();
  const doc=new DOMParser().parseFromString(html,"text/html");
  const all=[...new Set(textNumbers(doc))];
  // ページの見出しを基準に「ご案内中」と「ご案内待ち」の周辺を推定。
  const h=[...doc.querySelectorAll("h1,h2,h3,h4")];
  const activeHead=h.find(x=>x.textContent.includes("ご案内中"));
  const waitHead=h.find(x=>x.textContent.includes("ご案内待ち"));
  current=activeHead?sectionNumbers(activeHead):[];
  waiting=waitHead?sectionNumbers(waitHead):[];
  if(!current.length&&!waiting.length){
    current=all.slice(0,20);
  }
  render(current,$("current"),"取得できませんでした");
  render(waiting,$("waiting"),"取得できませんでした");
  update();
  $("updated").textContent="最終更新："+new Date().toLocaleTimeString("ja-JP");
 }catch(e){
  $("current").innerHTML='<span class="error">取得できませんでした</span>';
  $("waiting").innerHTML='<span class="error">取得できませんでした</span>';
  $("updated").textContent="取得エラー："+e.message;
 }
}
function sectionNumbers(head){
 let out=[]; let e=head.nextElementSibling; let count=0;
 while(e && count<30 && !/ご案内待ち/.test(e.textContent)){
   out.push(...textNumbers(e)); e=e.nextElementSibling; count++;
 }
 return [...new Set(out)];
}
$("save").onclick=save;
$("refresh").onclick=load;
$("myNumber").onkeydown=e=>{if(e.key==="Enter")save()};
init();
setInterval(load,INTERVAL);