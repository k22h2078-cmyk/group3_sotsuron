document.addEventListener("DOMContentLoaded", () => {

  const lines = [
    "ここは「ポポリの村」。\nこの村では定期的に「選挙祭」が開かれます。\n(タップで次へ)",
    "選挙祭での投票によって村の方針が決まり、\n方針によって村が変化していきます。\n(タップで次へ)","村での暮らしには、毎日運営費がかかります。\n(タップで次へ)","掲示板からクイズに挑戦したり\n記事を読んだりすると、村の通貨ポイントが\n手に入ります。(タップで次へ)",
    "村人たちの悩みや相談を聞きながら\n課題を発見し、投票で村を良くして\nいきましょう！(タップで次へ)",
  ];

  let currentIndex = 0;
  let isTyping = false;

  const speech = document.getElementById("speech");
  const textArea = document.getElementById("textArea");
  const nextHint = document.getElementById("nextHint");

  // タイプライター表示（改行対応版）
  function typeLine(line, callback) {
    let i = 0;
    isTyping = true;
    speech.innerHTML = "";
    const interval = setInterval(() => {
      if (line.charAt(i) === "\n") {
        speech.innerHTML += "<br>";   // 改行を <br> に変換
      } else {
        speech.innerHTML += line.charAt(i);
      }
      i++;
      if (i >= line.length) {
        clearInterval(interval);
        isTyping = false;
        if (callback) callback();
      }
    }, 30);
  }

  // 最初のセリフを表示
  typeLine(lines[currentIndex]);

  // タップでセリフ進行
  textArea.addEventListener("click", () => {
    if (isTyping) return;

    if (currentIndex < lines.length - 1) {
      currentIndex++;
      typeLine(lines[currentIndex], () => {
        // 最後のセリフになったら「タップで次へ」を表示
        if (currentIndex === lines.length - 1) {
          nextHint.style.display = "block";
        }
      });
    } else {
      // 最後のセリフで次ページへ
      window.location.href = "login.html";
    }
  });

});