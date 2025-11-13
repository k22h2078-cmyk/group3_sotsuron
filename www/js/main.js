// js/main.js (日付ズレ対策 最終版)

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-firestore.js";

const VOTE_EVENTS = [
    { date: '2025-10-23', page: 'vote.html' },
    { date: '2025-10-27', page: 'vote2.html' },
    { date: '2025-10-31', page: 'vote3.html' }
];

const VILLAGE_PAGES = {
    "デフォルト": "main.html",
    "自然と共に生きる村": "main2_shizen.html",
    "産業を発展させる村": "main2_sangyo.html",
    "市場拡大条例": "main3_shijo1.html",
    "村祭り特化条例": "main3_matsuri1.html",
    "農業補助金条例": "main3_nougyo1.html",
    "伝統を守り穏やかな未来": "main4_dento1.html",
    "挑戦を続け発展し続ける村": "main4_charenge1.html",
    "全資源を賭けた一発逆転計画": "main4_gyakuten1.html"
};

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

document.addEventListener("DOMContentLoaded", () => {
    onAuthStateChanged(auth, (user) => {
        redirectBasedOnHistory(user);
        checkVoteStatus(user);
    });
});

// 投票履歴に基づいてページを振り分ける関数 (変更なし)
async function redirectBasedOnHistory(user) {
    if (!user) return;

    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);

    let targetPage = VILLAGE_PAGES["デフォルト"];

    if (userDoc.exists() && userDoc.data().voteHistory) {
        const voteHistory = userDoc.data().voteHistory;
        const today = new Date();
        const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

        const pastVoteDates = Object.keys(voteHistory).filter(date => date < todayStr);

        if (pastVoteDates.length > 0) {
            const lastVoteDate = pastVoteDates.sort().pop();
            const lastChoice = voteHistory[lastVoteDate];

            if (VILLAGE_PAGES[lastChoice]) {
                targetPage = VILLAGE_PAGES[lastChoice];
            }
        }
    }




    const currentPage = window.location.pathname.split('/').pop();
    const excludePages = ['main2_sangyo2.html', 'main2_shizen2.html']; // 必要に応じて追加
    if (excludePages.includes(currentPage)) {
        return; // リダイレクトせずに終了
    }
    if (targetPage !== currentPage && currentPage !== "") {
        console.log(`投票履歴に基づきリダイレクトします: ${currentPage} -> ${targetPage}`);
        window.location.replace(targetPage);
    }
}

// 投票ステータスをチェックする関数
async function checkVoteStatus(user) {
    const countdownBanner = document.getElementById('voteCountdown');
    const voteButton = document.querySelector('.vote');
    const voteButtonLink = document.querySelector('.vote a');

    if (!countdownBanner || !voteButton || !voteButtonLink) return;
    voteButton.classList.add('disabled');

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    const nextEvent = VOTE_EVENTS.sort((a, b) => a.date.localeCompare(b.date)).find(event => event.date >= todayStr);
    let message = '';

    if (nextEvent && nextEvent.date === todayStr) {
        // --- 投票日当日の処理 ---
        voteButtonLink.href = nextEvent.page;

        if (user) {
            const userDocRef = doc(db, 'users', user.uid);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists() && userDoc.data().voteHistory && userDoc.data().voteHistory[todayStr]) {
                message = "本日の投票は完了しました";
                countdownBanner.classList.add('voted-today');
            } else {
                message = "投票祭が開催中です！";
                voteButton.classList.remove('disabled');
            }
        } else {
            message = "投票するにはログインしてください";
        }
    } else {
        // --- 投票日ではない日の処理 ---
        if (nextEvent) {
            // ▼▼▼ ここが修正箇所です ▼▼▼
            // タイムゾーンのズレをなくすため、日付の文字列からDateオブジェクトを生成
            const targetDate = new Date(nextEvent.date + "T00:00:00");
            const todayDate = new Date(todayStr + "T00:00:00");

            // ミリ秒単位の差を計算
            const diffTime = targetDate.getTime() - todayDate.getTime();
            // 日数に変換して切り上げ
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            message = `次の投票祭（${targetDate.getMonth() + 1}/${targetDate.getDate()}）まであと ${diffDays} 日`;
            // ▲▲▲ 修正ここまで ▲▲▲
        } else {
            message = "今年の投票祭はすべて終了しました。";
        }
    }

    countdownBanner.textContent = message;
    countdownBanner.style.display = 'block';
}