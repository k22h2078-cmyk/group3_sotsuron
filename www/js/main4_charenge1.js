// This is a JavaScript file
document.addEventListener("DOMContentLoaded", () => {

  const lines = [
    "村は発展を続けながら成長し、\n非常に大きく進化した村になった。\n(タップで次へ)","住民たちは新しい技術を使いこなして\n毎日を暮らしている。(タップで次へ)","この村に挑戦する心がある限り、\nこれからも村は発展し続けるだろう。\n(タップで次へ)"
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
      window.location.href = "main4_charenge2.html";
    }
  });

});



