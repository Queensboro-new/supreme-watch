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

  try{

    const r=await fetch(

      FETCH_URL+"?t="+Date.now(),

      {

        cache:"no-store"

      }

    );

    if(!r.ok){

      throw Error("HTTP "+r.status);

    }

    const text=await r.text();

    const a=text.indexOf("ご案内中番号");

    const b=text.indexOf("ご案内待ち番号");

    if(a<0 || b<0 || b<=a){

      throw Error("ページ構造を確認できません");

    }

    const newCurrent=numbers(text.slice(a,b));

    const newWaiting=numbers(text.slice(b));

    if(newCurrent.length){

      current=newCurrent;

    }

    if(newWaiting.length){

      waiting=newWaiting;

    }

    render(current,$("current"));

    render(waiting,$("waiting"));

    updateStatus();

    $("updated").textContent=

      "最終更新："+new Date().toLocaleTimeString("ja-JP");

  }catch(e){

    console.log("更新失敗:",e);

    /*

      一時的に取得できなくても、

      直前に取得した番号を画面から消さない

    */

    if(current.length){

      render(current,$("current"));

    }

    if(waiting.length){

      render(waiting,$("waiting"));

    }

    $("updated").textContent=

      "前回取得："+new Date().toLocaleTimeString("ja-JP");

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
