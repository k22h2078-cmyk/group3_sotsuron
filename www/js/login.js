document.addEventListener('DOMContentLoaded', () => {
    // Firebase 初期化
    const firebaseConfig = {
        // quiz.js と同じAPIキーを使用
        apiKey: "AIzaSyAAfyHWA28_vTolDG9OnVxR7gxXKn0yWqo", 
        authDomain: "popori-3afd2.firebaseapp.com",
        projectId: "popori-3afd2",
        storageBucket: "popori-3afd2.firebasestorage.app",
        messagingSenderId: "952404483985",
        appId: "1:952404483985:web:e3664767ff9044b6934430",
        measurementId: "G-7Z1GSHH1LV"
    };
    firebase.initializeApp(firebaseConfig);
    const auth = firebase.auth();

    const form = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const message = document.getElementById('message');

    // ----------------------------------------
    // 認証状態の確認 (ログイン済みなら即座にクイズ画面へ)
    // ----------------------------------------
    // ブラウザにログインセッションが残っていれば、即座にクイズ画面へリダイレクト
    auth.onAuthStateChanged((user) => {
        if (user) {
            // ログイン済みであればクイズ画面へリダイレクト
            window.location.href = 'main.html';
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = emailInput.value;
        const password = passwordInput.value;
        message.textContent = 'ログイン中...';
        message.style.color = 'blue';

        try {
            const userCredential = await auth.signInWithEmailAndPassword(email, password);
            const user = userCredential.user;
            
            message.textContent = 'ログイン成功！';
            message.style.color = 'green';
            
            // ログイン成功後、quiz.js の onAuthStateChanged がこれを受け取ってクイズを開始します。
            
            // ユーザーに成功を見せるため、わずかな遅延後にリダイレクト
            setTimeout(() => {
                window.location.href = 'quiz.html';
            }, 500);

        } catch (error) {
            message.textContent = 'ログイン失敗: ' + error.message;
            message.style.color = 'red';
            console.error(error);
        }
    });
});