document.addEventListener('DOMContentLoaded', () => {

    // Firebase 初期化
    const firebaseConfig = {
        apiKey: "AIzaSyAAfyHWA28_vTolDG9OnVxR7gxXKn0yWqo",
        authDomain: "popori-3afd2.firebaseapp.com",
        projectId: "popori-3afd2",
        storageBucket: "popori-3afd2.firebasestorage.app",
        messagingSenderId: "952404483985",
        appId: "1:952404483985:web:e3664767ff9044b6934430",
        measurementId: "G-7Z1GSHH1LV"
    };
    firebase.initializeApp(firebaseConfig);
    const db = firebase.firestore();
    const auth = firebase.auth();

    const quizContainer = document.querySelector('.quiz-container');
    let choicesDiv;
    let currentQuestion = null;
    let selectedIndex = null;
    let answered = false;
    let score = 0;
    let correctCount = 0;
    let askedQuestionIds = [];
    let allQuestions = [];
    let selectedQuestions = []; // ランダムに選ばれた5問を保持
    let currentUserId = null;

    auth.onAuthStateChanged((user) => {
        if (user) {
            currentUserId = user.uid;
            fetchAllQuestions();
        } else {
            window.location.href = "login.html";
        }
    });
    
    async function fetchAllQuestions() {
        if (!quizContainer) return;
        quizContainer.innerHTML = '<h1>政治知識クイズ-中級編-</h1><div class="quiz-box"><div class="question-text">クイズデータを準備中...</div></div>';
        try {
            const snapshot = await db.collection('quizzes2').get();

            if (snapshot.empty) {
                quizContainer.querySelector('.question-text').textContent = '問題が登録されていません';
                return;
            }
            allQuestions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            
            // ランダムに5問を選択
            selectedQuestions = getRandomQuestions(allQuestions, 5);
            
            startCountdown();
        } catch (err) {
            console.error("問題の読み込みに失敗しました:", err);
            quizContainer.querySelector('.question-text').textContent = '問題の読み込みに失敗しました。';
        }
    }

    // 配列からランダムにn個の要素を取得する関数
    function getRandomQuestions(arr, n) {
        const shuffled = [...arr].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, Math.min(n, arr.length));
    }

    function startCountdown() {
        let timeLeft = 3;
        const countdownContainer = quizContainer.querySelector('.quiz-box');
        countdownContainer.innerHTML = `<div class="question-text" style="text-align: center; font-size: 2rem; color: #5b87ff;">クイズスタートまで ${timeLeft} 秒！</div>`;
        const countdownText = countdownContainer.querySelector('.question-text');

        const timerId = setInterval(() => {
            timeLeft--;
            if (timeLeft > 0) {
                countdownText.textContent = `クイズスタートまで ${timeLeft} 秒！`;
            } else if (timeLeft === 0) {
                countdownText.textContent = 'スタート！';
            } else {
                clearInterval(timerId);
                startQuiz();
            }
        }, 1000);
    }

    function startQuiz() {
        score = 0;
        correctCount = 0;
        askedQuestionIds = [];
        loadRandomQuestion();
    }

    function loadRandomQuestion() {
        // selectedQuestions（5問）から未出題の問題を取得
        const unaskedQuestions = selectedQuestions.filter(q => !askedQuestionIds.includes(q.id));
        if (unaskedQuestions.length === 0) {
            showQuizResult();
            return;
        }
        currentQuestion = unaskedQuestions[Math.floor(Math.random() * unaskedQuestions.length)];
        askedQuestionIds.push(currentQuestion.id);
        answered = false;
        selectedIndex = null;
        
        const choicesHTML = currentQuestion.choices.map((choice, index) => 
            `<div class="choice" data-index="${index}">${index + 1}. ${choice}</div>`
        ).join('');

        quizContainer.innerHTML = `
            <h1>政治知識クイズ-中級編-</h1>
            <div class="quiz-box">
                <div class="question-text">${currentQuestion.question}</div>
                <div id="choices">${choicesHTML}</div>
                <p class="explanation" style="display:none;"></p>
                <div class="submit-button"><span class="submit-text">回答する</span></div>
            </div>`;
        
        addQuizEventListeners();
    }
    
    function addQuizEventListeners() {
        choicesDiv = document.getElementById('choices');
        const submitButton = document.querySelector('.submit-button');

        choicesDiv?.addEventListener('click', onChoiceClick);
        submitButton?.addEventListener('click', handleSubmit);
    }

    function onChoiceClick(event) {
        if (answered || !event.target.classList.contains('choice')) return;
        choicesDiv.querySelectorAll('.choice').forEach(c => c.classList.remove('selected'));
        event.target.classList.add('selected');
        selectedIndex = parseInt(event.target.dataset.index, 10);
    }

    function handleSubmit() {
        if (answered) {
            loadRandomQuestion();
            return;
        }
        if (selectedIndex === null) {
            alert('選択肢を選んでください。');
            return;
        }
        answered = true;
        const correctIndex = currentQuestion.correctIndex;
        if (selectedIndex === correctIndex) {
            score += 10;
            correctCount++;
        }
        choicesDiv.querySelectorAll('.choice').forEach((div, index) => {
            if (index === correctIndex) div.classList.add('correct');
            else if (index === selectedIndex) div.classList.add('wrong');
        });
        const explanationP = document.querySelector('.explanation');
        explanationP.textContent = `解説: ${currentQuestion.explanation || ''}`;
        explanationP.style.display = 'block';
        document.querySelector('.submit-text').textContent = '次に進む';
    }

    async function showQuizResult() {
        quizContainer.innerHTML = `
            <h1>クイズ終了！</h1>
            <div class="quiz-box" style="text-align: center;">
                <p style="font-size: 1.2rem; font-weight: 700;">${selectedQuestions.length}問中、${correctCount}問正解！</p>
                <p style="font-size: 2rem; color: #5b87ff; font-weight: 900;">合計 ${score}点</p>
                <div class="submit-button" id="restart-button" style="margin-top: 20px;"><span class="submit-text">もう一度プレイする</span></div>
                <div class="submit-button" id="finish-button" style="margin-top: 10px; background-color: #777;"><span class="submit-text">クイズ一覧に戻る</span></div>
            </div>`;

        if (currentUserId && score > 0) {
            try {
                await db.collection('scores').add({
                    userId: currentUserId,
                    score: score,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
            } catch (err) {
                console.error("クイズ履歴の保存に失敗:", err);
            }
            
            try {
                const userDocRef = db.collection('users').doc(currentUserId);
                await userDocRef.update({
                    totalScore: firebase.firestore.FieldValue.increment(score)
                });
            } catch (err) {
                if (err.code === 'not-found') {
                    try {
                        await db.collection('users').doc(currentUserId).set({ totalScore: score });
                    } catch (setErr) {
                         console.error("累計スコアの新規作成に失敗:", setErr);
                    }
                } else {
                    console.error("累計スコアの更新に失敗:", err);
                }
            }
        }

        document.getElementById('restart-button')?.addEventListener('click', () => {
            // 再度ランダムに5問を選び直してクイズを開始
            selectedQuestions = getRandomQuestions(allQuestions, 5);
            startQuiz();
        });
        document.getElementById('finish-button')?.addEventListener('click', () => {
            window.location.href = "quiz.html";
        });
    }
});