// Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
    getFirestore,
    doc,
    onSnapshot,
    collection,
    query,
    orderBy,
    limit,
    getDocs,
    updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Firebase 設定
const firebaseConfig = {
    apiKey: "AIzaSyAAfyHWA28_vTolDG9OnVxR7gxXKn0yWqo",
    authDomain: "popori-3afd2.firebaseapp.com",
    projectId: "popori-3afd2",
    storageBucket: "popori-3afd2.firebasestorage.app",
    messagingSenderId: "952404483985",
    appId: "1:952404483985:web:e3664767ff9044b6934430",
    measurementId: "G-7Z1GSHH1LV"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// スコアアニメーション
function animateScore(element, targetScore) {
    const scoreDisplay = element.querySelector('.score-display');
    if (!scoreDisplay) return;

    const currentScore = parseInt(scoreDisplay.textContent.replace(/[^0-9]/g, '')) || 0;
    if (currentScore === targetScore) {
        scoreDisplay.textContent = `${targetScore.toLocaleString()}点`;
        return;
    }

    const duration = 800;
    const steps = 30;
    const increment = (targetScore - currentScore) / steps;
    let current = currentScore;
    let step = 0;

    const timer = setInterval(() => {
        step++;
        current += increment;
        if (step >= steps) {
            scoreDisplay.textContent = `${targetScore.toLocaleString()}点`;
            clearInterval(timer);
        } else {
            scoreDisplay.textContent = `${Math.round(current).toLocaleString()}点`;
        }
    }, duration / steps);
}

// ランキング読み込み
async function loadRanking() {
    const rankingList = document.getElementById("rankingList");
    if (!rankingList) return;

    try {
        const q = query(collection(db, "users"), orderBy("totalScore", "desc"), limit(3));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            rankingList.innerHTML = "<p>まだランキングデータがありません。</p>";
            return;
        }

        rankingList.innerHTML = "";
        let rank = 1;
        snapshot.forEach(docSnap => {
            const data = docSnap.data();
            const username = data.username || "(名前未設定)";
            const score = data.totalScore || 0;

            const rankItem = document.createElement('div');
            rankItem.className = `rank-item rank-${rank}`;
            rankItem.innerHTML = `
                <span class="rank-number">${rank}</span>
                <span class="rank-name">${username}</span>
                <span class="rank-score">${score.toLocaleString()} P</span>
            `;
            rankingList.appendChild(rankItem);
            rank++;
        });
    } catch (error) {
        console.error("ランキング読み込みエラー:", error);
        rankingList.innerHTML = "<p>読み込みに失敗しました。</p>";
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const usernameElement = document.querySelector('.username');
    const scoreElement = document.querySelector('.total-score');
    const changeBtn = document.querySelector('.change');
    const editContainer = document.querySelector('.username-edit');
    const input = document.querySelector('.username-input');
    const saveBtn = document.querySelector('.username-save-btn');
    const cancelBtn = document.querySelector('.username-cancel-btn');

    onAuthStateChanged(auth, (user) => {
        if (user) {
            const userDocRef = doc(db, 'users', user.uid);

            onSnapshot(userDocRef, (docSnap) => {
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    if (usernameElement) {
                        usernameElement.textContent = data.username || user.email;
                        usernameElement.classList.remove('loading'); // 点滅解除
                    }
                    animateScore(scoreElement, data.totalScore || 0);
                    loadRanking();
                } else {
                    if (usernameElement) {
                        usernameElement.textContent = user.email;
                        usernameElement.classList.remove('loading');
                    }
                    if (scoreElement.querySelector('.score-display'))
                        scoreElement.querySelector('.score-display').textContent = '0点';
                }
            });
        } else {
            if (usernameElement) {
                usernameElement.textContent = "ゲスト";
                usernameElement.classList.remove('loading');
            }
            if (scoreElement && scoreElement.querySelector('.score-display')) {
                scoreElement.querySelector('.score-display').textContent = '-';
            }
            loadRanking();
        }
    });

    // ユーザー名編集フォーム
    changeBtn.addEventListener('click', () => {
        editContainer.style.display = 'block';
        input.value = usernameElement.textContent;
    });

    cancelBtn.addEventListener('click', () => {
        editContainer.style.display = 'none';
    });

    saveBtn.addEventListener('click', async () => {
        const newName = input.value.trim();
        if (!newName) {
            alert("ユーザー名を入力してください");
            return;
        }

        const user = auth.currentUser;
        if (!user) return;

        try {
            const userDocRef = doc(db, 'users', user.uid);
            await updateDoc(userDocRef, { username: newName });
            editContainer.style.display = 'none';
            alert("ユーザー名を更新しました！");
        } catch (error) {
            console.error("ユーザー名更新エラー:", error);
            alert("更新に失敗しました。");
        }
    });
});
