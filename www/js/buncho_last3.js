// This is a JavaScript file
document.addEventListener("DOMContentLoaded", () => {

  const lines = [
    "村長「この村はずいぶん進化した。」\n(タップで次へ)","村長「村は発展し、このように駅まで\n出来たのじゃ。」(タップで次へ)","村長「便利で暮らしやすい村になった。\n一方で自然など犠牲があったことも事実。」\n(タップで次へ)","村長「挑戦は続けたいが、\n良いところは残していかないといけぬな。」\n(タップで次へ)","村長「おぬしがいればきっと村は良くなる。\nこれからもよろしく頼むぞ。」(タップで次へ)"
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



