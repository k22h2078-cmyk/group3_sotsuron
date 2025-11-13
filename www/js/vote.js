// js/vote.js (投票履歴システム対応 最終版)

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-auth.js";
import { getFirestore, doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-firestore.js";

// Firebase 設定
const firebaseConfig = {
    apiKey: "AIzaSyAAfyHWA28_vTolDG9OnVxR7gxXKn0yWqo",
    authDomain: "popori-3afd2.firebaseapp.com",
    projectId: "popori-3afd2",
    storageBucket: "popori-3afd2.appspot.com",
    messagingSenderId: "952404483985",
    appId: "1:952404483985:web:e3664767ff9044b6934430",
    measurementId: "G-7Z1GSHH1LV"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let selectedChoice = '';

// --- UI操作のための関数 ---
window.openVoteBanner = function (villageName) {
    selectedChoice = villageName;
    document.getElementById('voteBanner')?.classList.add('show');
}
window.closeVoteComplete = function () {
    window.location.href = "main.html";
};
function closeVoteBanner() {
    document.getElementById('voteBanner')?.classList.remove('show');
}
function showVoteComplete() {
    document.getElementById('voteCompleteOverlay')?.classList.add('show');
}
function getTodayJST() {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

// --- メイン処理 ---
document.addEventListener("DOMContentLoaded", async () => {
    const confirmBtn = document.getElementById('confirmVote');
    const cancelBtn = document.getElementById('cancelVote');
    const voteButtons = document.querySelectorAll('.vote_btn_shizen, .vote_btn_sangyou');

    // HTMLに onclick を書く代わりに、ここでイベントを設定
    voteButtons.forEach(btn => {
        const choiceName = btn.getAttribute('data-vote');
        if(choiceName) {
            btn.addEventListener('click', () => openVoteBanner(choiceName));
        }
    });

    cancelBtn?.addEventListener('click', closeVoteBanner);

    // ページ読み込み時に投票済みかチェック
    const user = auth.currentUser;
    const today = getTodayJST();
    if (user) {
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists() && userDoc.data().voteHistory && userDoc.data().voteHistory[today]) {
            voteButtons.forEach(btn => {
                btn.classList.add('disabled');
                btn.onclick = () => { alert("今日の投票はすでに完了しています。"); window.location.href = 'main.html'; };
            });
        }
    }

    // 確定ボタンの処理
    confirmBtn?.addEventListener('click', async () => {
        const voteCost = 10;
        const user = auth.currentUser;
        if (!user) { alert("ログインしていません。"); return; }

        const userDocRef = doc(db, "users", user.uid);
        try {
            const userDoc = await getDoc(userDocRef);
            if (!userDoc.exists()) { alert("ユーザー情報が見つかりません。"); return; }

            const userData = userDoc.data();
            const today = getTodayJST();

            if (userData.voteHistory && userData.voteHistory[today]) {
                alert("今日の投票はすでに完了しています。"); return;
            }
            if ((userData.totalScore || 0) < voteCost) {
                alert("ポイントが足りません！"); return;
            }

            const newScore = (userData.totalScore || 0) - voteCost;

            // --- ユーザー個人の投票履歴を更新 ---
            await updateDoc(userDocRef, {
                totalScore: newScore,
                [`voteHistory.${today}`]: selectedChoice
            });
            console.log(`投票履歴を更新しました: ${today} -> ${selectedChoice}`);

            closeVoteBanner();
            showVoteComplete();

        } catch (error) {
            console.error("投票処理エラー:", error);
            alert("エラーが発生しました。");
        }
    });

    // === セリフ表示 ===
    const speech = document.getElementById("speech");
    if (speech) {
        const lines = ["どんな村にしていこうかな？\nもっと暮らしやすい村になったらいいな。"];
        function typeLine(line) {
            let i = 0;
            speech.innerHTML = "";
            const interval = setInterval(() => {
                if (line.charAt(i) === "\n") speech.innerHTML += "<br>";
                else speech.innerHTML += line.charAt(i);
                i++;
                if (i >= line.length) clearInterval(interval);
            }, 30);
        }
        typeLine(lines[0]);
    }
});