// This is a JavaScript file
document.addEventListener("DOMContentLoaded", () => {

  const lines = [
    "こん「村がすごく発展して駅まで\n出来たんだよ！」(タップで次へ)","こん「駅開発のために自然も減ったけど、\n自然を感じられる場所も残ってるんだ。」\n(タップで次へ)","こん「僕はこの場所が大好きなんだ！\nこれからも自然と村が共存すると嬉しいな。」\n(タップで次へ)","こん「村のこと考えてくれてありがとう！\nこれからもよろしくね！」(タップで終わる)"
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
      window.location.href = "end.html";
    }
  });

});



