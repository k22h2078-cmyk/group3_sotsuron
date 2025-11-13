// ================================================
// Firebase版ポイント管理コード
// ================================================

// Firebase初期化済み前提
// import { getFirestore, doc, getDoc, setDoc, updateDoc, increment } from "firebase/firestore";
// const db = getFirestore(firebaseApp);

async function hasGotPointsTodayFirebase(userId) {
    try {
        const userDocRef = firebase.firestore().collection('users').doc(userId);
        const userDocSnap = await userDocRef.get();
        const today = new Date().toISOString().split('T')[0];

        if (!userDocSnap.exists) {
            // ユーザーが存在しなければ作成
            await userDocRef.set({
                totalScore: 0,
                lastPointDate: ''
            });
            return false;
        }

        const userData = userDocSnap.data();
        console.log('🔍 Firebaseポイント獲得チェック:', userData.lastPointDate, '今日:', today);

        return userData.lastPointDate === today;

    } catch (e) {
        console.error('❌ Firebase読み込みエラー:', e);
        return false;
    }
}

async function addPointsFirebase(userId, points) {
    try {
        const userDocRef = firebase.firestore().collection('users').doc(userId);
        const today = new Date().toISOString().split('T')[0];

        // Firestoreトランザクションで安全に更新
        await firebase.firestore().runTransaction(async (transaction) => {
            const userDoc = await transaction.get(userDocRef);
            if (!userDoc.exists) {
                transaction.set(userDocRef, {
                    totalScore: points,
                    lastPointDate: today
                });
                return;
            }

            const data = userDoc.data();
            if (data.lastPointDate === today) {
                // すでに今日付与済み
                return;
            }

            transaction.update(userDocRef, {
                totalScore: firebase.firestore.FieldValue.increment(points),
                lastPointDate: today
            });
        });

        // 取得した最新ポイントを取得
        const updatedDoc = await firebase.firestore().collection('users').doc(userId).get();
        const totalPoints = updatedDoc.data().totalScore || 0;
        console.log('💰 Firebaseポイント加算: +' + points + ' 合計: ' + totalPoints);
        return totalPoints;

    } catch (e) {
        console.error('❌ Firebaseポイント加算エラー:', e);
        return null;
    }
}

// ポイント付与のラッパー（既存 givePoints() と同じ形で呼べる）
async function givePointsFirebase(userId, articleUrl) {
    const gotToday = await hasGotPointsTodayFirebase(userId);
    if (gotToday) {
        console.log('⚠️ 本日は既にポイント獲得済み（Firebase版）');
        showNotification('本日のポイントは獲得済みです', '#FF9800');
        return;
    }

    const points = 10;
    const newTotal = await addPointsFirebase(userId, points);

    console.log('✅ Firebase: 記事閲覧完了: ' + articleUrl + '、' + points + 'ポイント付与、合計: ' + newTotal);
    showNotification('+' + points + ' ポイント獲得！(合計: ' + newTotal + 'P)', '#667eea');

    // UI更新
    updatePointsDisplayFirebase(userId);
}

// Firebase版ポイント表示
async function updatePointsDisplayFirebase(userId) {
    try {
        const userDocRef = firebase.firestore().collection('users').doc(userId);
        const userDoc = await userDocRef.get();
        const totalPoints = userDoc.exists ? (userDoc.data().totalScore || 0) : 0;

        let pointsDisplay = document.getElementById('pointsDisplay');
        if (!pointsDisplay) {
            // 既存UIがない場合は作成
            pointsDisplay = document.createElement('div');
            pointsDisplay.id = 'pointsDisplay';
            pointsDisplay.style.cssText =
                'position: absolute;' +
                'top: 50%;' +
                'right: 20px;' +
                'transform: translateY(-50%);' +
                'background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);' +
                'color: #333;' +
                'padding: 8px 16px;' +
                'border-radius: 20px;' +
                'font-size: 14px;' +
                'font-weight: bold;' +
                'box-shadow: 0 2px 8px rgba(255, 215, 0, 0.3);';

            const header = document.querySelector('.header');
            if (header) {
                header.style.position = 'relative';
                header.appendChild(pointsDisplay);
            }
        }

        pointsDisplay.textContent = totalPoints + ' P';
    } catch (e) {
        console.error('❌ Firebaseポイント表示エラー:', e);
    }
}

// ================================================
// 使い方例
// ================================================

// 既存のgivePoints(url)呼び出しを置き換えたい場合は
// givePointsFirebase(userId, url) を呼ぶだけです。
// 例:
// givePointsFirebase('user_001', 'https://example.com/article1');
