// This is a JavaScript file
document.addEventListener("DOMContentLoaded", () => {

  const lines = [
    "村長「この村は平穏でとても良い村じゃ。」\n(タップで次へ)","村長「おぬしが村のことをよく考えてくれた\nおかげじゃ。村を代表して礼を言う。\nありがとう。」(タップで次へ)","村長「住民たちもこの村での暮らしに\n満足してくれているようじゃ。」(タップで次へ)","村長「これからも古き良き村として、\nさらに暮らしやすい村を目指す。」\n(タップで次へ)","村長「おぬしもまた力を貸してくれると\n嬉しいぞ。」(タップで次へ)"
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
      window.location.href = "main4_dento2.html";
    }
  });

});



