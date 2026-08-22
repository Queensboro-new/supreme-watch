const FETCH_URL = "https://r.jina.ai/http://day.supregi2.com/s/index.php";

const INTERVAL = 30000;

const $ = (id) => document.getElementById(id);

let current = [];

let waiting = [];

/* =========================

   番号を保存

========================= */

function save() {

  const n = $("myNumber").value.trim();

  if (!n || +n < 1 || +n > 2000) {

    $("saved").textContent =

      "1〜2000の番号を入力してください";

    return;

  }

  localStorage.setItem("shibuyaNumber", n);

  $("saved").textContent =

    "保存済み：" + n;

  updateStatus();

}

/* =========================

   HTMLから番号を取り出す

========================= */

function numbers(text) {

  return [

    ...new Set(

      (text.match(/(?<!\d)\d{1,4}(?!\d)/g) || [])

    )

  ];

}

/* =========================

   番号を画面に表示

========================= */

function render(list, element) {

  const unique = [...new Set(list)];

  if (unique.length) {

    element.innerHTML =

      unique

        .map(

          (n) =>

            `<span class="num">${n}</span>`

        )

        .join("");

  } else {

    element.textContent =

      "現在の番号を取得できませんでした";

  }

}

/* =========================

   自分の番号を確認

========================= */

function updateStatus() {

  const n = $("myNumber").value.trim();

  if (!n) {

    $("message").textContent =

      "番号を入力してください";

    $("detail").textContent =

      "---";

    $("status").classList.remove("alert");

    return;

  }

  /* ご案内中に自分の番号がある */

  if (current.includes(n)) {

    $("status").classList.add("alert");

    $("message").textContent =

      "あなたの番号です！";

    $("detail").textContent =

      "現在「ご案内中」です。店舗へ向かってください。";

    return;

  }

  /* ご案内待ちに自分の番号がある */

  $("status").classList.remove("alert");

  const index =

    waiting.indexOf(n);

  if (index >= 0) {

    $("message").textContent =

      "まだご案内前です";

    $("detail").textContent =

      "ご案内待ち " +

      (index + 1) +

      "番目です";

  } else {

    $("message").textContent =

      "まだご案内前です";

    $("detail").textContent =

      "現在の待ち番号に表示されていません";

  }

}

/* =========================

   Supreme Shibuyaから取得

========================= */

async function load() {

  try {

    const response =

      await fetch(

        FETCH_URL +

        "?t=" +

        Date.now(),

        {

          cache: "no-store"

        }

      );

    if (!response.ok) {

      throw new Error(

        "HTTP " +

        response.status

      );

    }

    const text =

      await response.text();

    /* =========================

       ページ内の位置を確認

    ========================= */

    const activeStart =

      text.indexOf("ご案内中番号");

    const waitingStart =

      text.indexOf("ご案内待ち番号");

    if (

      activeStart < 0 ||

      waitingStart < 0 ||

      waitingStart <= activeStart

    ) {

      throw new Error(

        "ページ構造を確認できません"

      );

    }

    /* =========================

       ご案内中

    ========================= */

    const activeText =

      text.slice(

        activeStart,

        waitingStart

      );

    /* =========================

       ご案内待ち

    ========================= */

    const waitingText =

      text.slice(

        waitingStart

      );

    const newCurrent =

      numbers(activeText);

    const newWaiting =

      numbers(waitingText);

    /* =========================

       新しいデータが取れた時だけ更新

    ========================= */

    if (newCurrent.length > 0) {

      current =

        newCurrent;

    }

    if (newWaiting.length > 0) {

      waiting =

        newWaiting;

    }

    /* =========================

       画面更新

    ========================= */

    render(

      current,

      $("current")

    );

    render(

      waiting,

      $("waiting")

    );

    updateStatus();

    $("updated").textContent =

      "最終更新：" +

      new Date().toLocaleTimeString(

        "ja-JP"

      );

  } catch (error) {

    /* =========================

       一時的な取得失敗

       → 前回の番号を残す

    ========================= */

    console.log(

      "番号取得エラー:",

      error

    );

    if (current.length > 0) {

      render(

        current,

        $("current")

      );

    }

    if (waiting.length > 0) {

      render(

        waiting,

        $("waiting")

      );

    }

    updateStatus();

    $("updated").textContent =

      "前回取得：" +

      new Date().toLocaleTimeString(

        "ja-JP"

      );

  }

}

/* =========================

   保存ボタン

========================= */

$("save").onclick =

  save;

/* =========================

   更新ボタン

========================= */

$("refresh").onclick =

  load;

/* =========================

   Enterキー

========================= */

$("myNumber").onkeydown =

  function(event) {

    if (event.key === "Enter") {

      save();

    }

  };

/* =========================

   保存済み番号を読み込み

========================= */

const saved =

  localStorage.getItem(

    "shibuyaNumber"

  );

if (saved) {

  $("myNumber").value =

    saved;

  $("saved").textContent =

    "保存済み：" +

    saved;

}

/* =========================

   最初の取得

========================= */

load();

/* =========================

   30秒ごとに自動更新

========================= */

setInterval(

  load,

  INTERVAL

);
