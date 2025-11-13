document.addEventListener("DOMContentLoaded", () => {
    // ================================================
    // Firebaseの初期化と設定
    // ================================================
    const firebaseConfig = {
        apiKey: "AIzaSyAAfyHWA28_vTolDG9OnVxR7gxXKn0yWqo",
        authDomain: "popori-3afd2.firebaseapp.com",
        projectId: "popori-3afd2",
        storageBucket: "popori-3afd2.firebasestorage.app",
        messagingSenderId: "952404483985",
        appId: "1:952404483985:web:e3664767ff9044b6934430",
        measurementId: "G-7Z1GSHH1LV"
    };
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const db = firebase.firestore();
    const auth = firebase.auth();
    let currentUserId = null;

    // ================================================
    // ニュースデータにユニークIDを追加
    // ================================================
    const newsData = [
        { id: 'news001', date: '2025/10/21', category: '大学生活・政治', title: '7月参院選の投票率、若年層で大幅上昇！', url: 'https://www.asahi.com/articles/AST9N04XJT9NUTFK01KM.html', source: '朝日新聞デジタル', intro: 'あなたの世代の投票率が急上昇！実際の投票率はどれくらいなのでしょうか？' },
        { id: 'news002', date: '2025/10/21', category: '大学生活・経済', title: '物価高の影響は、学食にも？', url: 'https://mainichi.jp/articles/20251001/k00/00m/040/108000c?utm_source=chatgpt.com', source: '毎日新聞', intro: '大学生協の食堂でライス価格が値上がりしており、物価高の影響が学生生活にも及んでいる。' },
        { id: 'news003', date: '2025/10/21', category: '経済・社会制度', title: '【扶養の壁】学生アルバイトがより働きやすく？', url: 'https://www.yomiuri.co.jp/otekomachi/20250916-OYT8T50037/', source: '読売新聞オンライン', intro: '多くの人が気になる「扶養の壁」についてチェックしよう' },
        { id: 'news004', date: '2025/10/22', category: '経済・社会保障', title: '今から知っておこう年金の仕組み', url: 'https://www.nikkei.com/article/DGXZQOUB196RO0Z10C24A1000000/', source: '日本経済新聞', intro: '20代や30代でも受け取れる可能性がある？' },
        { id: 'news005', date: '2025/10/22', category: '経済', title: '円安ってなに？私たちの生活との影響', url: 'https://toyokeizai.net/articles/-/873612', source: '東洋経済オンライン', intro: '円安の仕組みを解説。' },
        { id: 'news006', date: '2025/10/22', category: '大学生活・社会問題', title: '闇バイトの危険性について', url: 'https://www.npa.go.jp/bureau/safetylife/yamibaito/hanzaishaboshu.html', source: '警視庁', intro: '気づかないうちに闇バイトに巻き込まれるかも？' },
        { id: 'news007', date: '2025/10/23', category: '経済・社会保障', title: '社会人になる前に知っておこう！国民年金・厚生年金', url: 'https://www.nikkei.com/article/DGXZQOUB249AF0U4A120C2000000/', source: '日本経済新聞', intro: '公的年金に当てはまるもの答えられますか？大学生の正解率は3分の1でした。' },
        { id: 'news008', date: '2025/10/23', category: '経済・労働', title: '東京都最低賃金', url: 'https://jsite.mhlw.go.jp/tokyo-roudoukyoku/news_topics/houdou/20230901chinginka_00001.html', source: '厚生労働省東京労働局', intro: '東京都最低賃金、1226円に引き上げ' },
        { id: 'news009', date: '2025/10/23', category: '経済・政治', title: '2026年の国の予算が過去最大！', url: 'https://www.jiji.com/jc/article?k=2025090300828&g=eco#goog_rewarded', source: 'JIJI.com', intro: '来年度の国の予算が過去最大の120兆円を超えました。' },
        { id: 'news010', date: '2025/10/24', category: '政治・社会', title: '自民党総裁に初の女性', url: 'https://news.tv-asahi.co.jp/feature/timeline/57.html', source: 'テレ朝NEWS', intro: '自民党の新しい総裁に高市早苗氏が選ばれました。' },
        { id: 'news011', date: '2025/10/24', category: '経済・社会保障', title: '年金の猶予・免除の仕組みについて', url: 'https://www.nikkei.com/article/DGXZQOUB015VV0R00C24A2000000/', source: '日本経済新聞', intro: '国民年金は加入期間に応じて年金額が決まります。' },
        { id: 'news012', date: '2025/10/24', category: '働き方', title: '育児・介護と両立できる新制度', url: 'https://www.rakuten-insurance.co.jp/media/article/2025/150/', source: '楽天保険', intro: '国が給付金を支給予定将来の働き方に注目！' },
        { id: 'news013', date: '2025/10/25', category: '経済・社会保障', title: '年金受給年齢はいつから？', url: 'https://www.nikkei.com/article/DGXZQOUB015ZN0R00C24A2000000/', source: '日本経済新聞', intro: '意外と知らない！年金受給年齢について' },
        { id: 'news014', date: '2025/10/25', category: '政治・SNS', title: 'Z世代のこたつ民主主義とは？', url: 'https://news.yahoo.co.jp/articles/147cb98533e37438b501dd2b94e2ab42c3b74717?page=1', source: '集英社オンライン', intro: 'SNS上では政治的な議論が活発に行われ、Z世代の政治への関心が新たな形で表れています。' },
        { id: 'news015', date: '2025/10/25', category: '政治・世論', title: 'みんなの意見で見る、総裁選の反応', url: 'https://news.yahoo.co.jp/polls/55705', source: 'Yahoo!ニュース', intro: '自民党総裁選の結果に対して、自分の考えを持つきっかけになるでしょう。' },
        { id: 'news016', date: '2025/10/26', category: '就職活動・社会問題', title: 'LGBTQ当事者が直面する就活の壁', url: 'https://news.yahoo.co.jp/articles/8eb36869a30c61c91e0fda0dbf1e21e212624ca8', source: 'Yahoo!ニュース', intro: 'LGBTQの大学生が、カミングアウトや性別的質問に直面する就活の現実。' },
        { id: 'news017', date: '2025/10/26', category: '選挙入門', title: '上京組必見！不在者投票の方法🗳️', url: 'https://news.yahoo.co.jp/expert/articles/be5f3e9a97677931a3a68f8494f7255a367cfe9c', source: 'Yahoo!news', intro: '選挙の仕組みや投票方法をわかりやすく解説。' },
        { id: 'news018', date: '2025/10/26', category: '経済・生活', title: '10月の食品値上げ', url: 'https://www.nikkei.com/article/DGXZQOUC301660Q5A930C2000000/', source: '日本経済新聞', intro: '学生の生活費にも直接影響！3000品目以上の食品が値上げ' },
        { id: 'news019', date: '2025/10/27', category: '経済・生活', title: '米の危機と農家', url: 'https://news.yahoo.co.jp/expert/articles/8ef7c909cd83d7dee52b780e4181dd446b1fff98', source: 'Yahoo!ニュース', intro: '農業や食の未来を考えるきっかけになります。' },
        { id: 'news020', date: '2025/10/27', category: '働き方', title: '企業に新たな義務、仕事と育児の両立支援', url: 'https://news.yahoo.co.jp/articles/77b2167d90468ddf080274170d24747608a7db5a', source: 'Yahoo!news', intro: '柔軟な働き方を選べるよう企業に制度導入や希望確認が義務化' },
        { id: 'news021', date: '2025/10/27', category: '大学・教育', title: '京都女子大学、新学部設置', url: 'https://www.nikkei.com/article/DGXZQOUF2519C0V20C25A9000000/', source: '日本経済新聞', intro: '京都女子大学は女子大としての特色を活かし、新たに3学部設置' },
        { id: 'news022', date: '2025/10/28', category: '就活・採用', title: 'ユニークな企業の就活選考事例', url: 'https://www.yomiuri.co.jp/kyoiku/syuukatsu/special/20250717-OYT8T50043/', source: '読売新聞オンライン', intro: '企業が学生の個性や特技を重視したユニークな採用方法を導入' },
        { id: 'news023', date: '2025/10/28', category: '社会・少子高齢化', title: '上半期出生数、過去最少ペース', url: 'https://news.yahoo.co.jp/articles/2587d55b50afb900c4319f252e1a400e822f7f1a', source: 'KYODO', intro: '今年上半期に生まれた子供は33万9000人余り。' },
        { id: 'news024', date: '2025/10/28', category: '選挙入門', title: '18歳選挙権から10年。若者の政治参加の現状', url: 'https://news.yahoo.co.jp/articles/b8fd019af797296f712f1f2dbb258c0f6fd2e5c2', source: 'ABEMA TIMES', intro: '若者の政治リテラシーについて議論がされている。' },
        { id: 'news025', date: '2025/10/29', category: '社会課題・ジェンダー', title: 'ジェンダー平等まで123年？政治の遅れが深刻', url: 'https://www.asahi.com/sdgs/article/15836643', source: '朝日新聞デジタル', intro: '世界経済フォーラムの2025年版で、日本の男女格差について発表されました。' },
        { id: 'news026', date: '2025/10/29', category: '政治・選挙', title: '「白票」って何？', url: 'https://newsdig.tbs.co.jp/articles/-/2049591?display=1', source: 'TBS NEWS DIG', intro: '「白票」は、無効票でありながら意思表示として受け止められることもある。' },
        { id: 'news027', date: '2025/10/29', category: '学生生活', title: '物価高と大学生の暮らし', url: 'https://news.yahoo.co.jp/articles/2524ecd4af3d00161f5f30010ff2419c098af440', source: '広島家族RCC', intro: '物価高に直面する学生に規格外農産物を無料配布' },
        { id: 'news028', date: '2025/10/30', category: '社会課題・ジェンダー', title: 'パートナーシップ制度ってなに？同性婚と違いは？', url: 'https://globe.asahi.com/article/15624285', source: 'Globe+Asahi', intro: '日本ではまだ同性婚が認められておらず、その代替としてパートナーシップ制度を導入する自治体が増えている。' },
        { id: 'news029', date: '2025/10/30', category: '社会・少子高齢化', title: '100歳以上の高齢者過去最多', url: 'https://www.asahi.com/articles/AST9C35GYT9CUTFL01BM.html?iref=pc_life_social-security_list_n', source: '朝日新聞デジタル', intro: '最新の統計で、国内100歳以上の高齢者数が過去最多を更新' },
        { id: 'news030', date: '2025/10/30', category: '社会・制度', title: 'SNSの誹謗中傷対策法　表現の自由とのバランスは？', url: 'https://protectstance.com/column/20250416/komon009', source: '弁護士法人プロテクトスタンス', intro: 'SNS事業者に対し誹謗中傷などの投稿に迅速対応を求める新法が施行された。' },
        { id: 'news031', date: '2025/10/31', category: 'ジェンダー・教育', title: '女子大の未来を考えるシンポジウム開催', url: 'https://www.asahi.com/articles/ASTB4363LTB4TIPE002M.html?iref=pc_edu_university_list_n', source: '朝日新聞デジタル', intro: '女性研究者や管理職の少なさを課題とする声や、学びの選択肢の拡大が指摘された。' },
        { id: 'news032', date: '2025/10/31', category: '教育・政策', title: '高校授業料の無償化', url: 'https://www.yomiuri.co.jp/politics/20251004-OYT1T50017/', source: '読売新聞オンライン', intro: '高校授業料無償化の制度設計について大筋で合意しました。' },
        { id: 'news033', date: '2025/10/31', category: '社会・制度', title: '移民問題ってなに？', url: 'https://www.worldvision.jp/children/report/20250325-390/index.html', source: 'xorld vision', intro: '2019年から施行された「改正入管法」により、外国人おる同士向けの新たな在留資格が創設されました。' },
        { id: 'news034', date: '2025/11/01', category: '社会・生活', title: '物価上昇、みんなはどう感じてる？', url: 'https://news.yahoo.co.jp/polls/55807', source: 'Yahoo!ニュース', intro: 'Yahoo!ニュースが実施した投票ページで最近の物価上昇について色々な意見を見てみよう。' },
        { id: 'news035', date: '2025/11/01', category: '税制度', title: '"独身税"って本当？', url: 'https://news.yahoo.co.jp/articles/c6008e8199035b53233095e880397fba9847fc2f', source: 'ファイナンシャルフィールド', intro: '2026年4月から、「子ども・子育て支援金制度」が始まります。' },
        { id: 'news036', date: '2025/11/01', category: '教育・ジェンダー', title: '四国唯一の女子大学が共学化へ', url: 'https://news.yahoo.co.jp/articles/412be76500e7d5e7f32def7e34fd59130fa7bf1e', source: 'KYODO', intro: '松山東雲女子大学は、2028年4月から共学化を決定' },
        { id: 'news037', date: '2025/11/1', category: '生活・お金', title: '推し活も「節約時代」へ', url: 'https://news.yahoo.co.jp/articles/d7cc6f00e2d7d5965fb2353c23e5a8105c5474fc', source: 'Yahoo!news', intro: '推し活人口は約1380万人、3.5兆円市場と拡大する一方で、円安やホテル代高騰などで支出が増加。' },
        { id: 'news038', date: '2025/11/2', category: '就職・キャリア', title: 'Z世代の約６割が「退職代行」を選択肢に', url: 'https://news.yahoo.co.jp/articles/4b5ad1036168ab9521706317e3700f7b26db7edb', source: 'スマホライフplus', intro: '20〜29歳の若手社会人の約6割が、上司との関係性が原因で退職する際に「退職代行サービス」の利用を検討すると回答。' },
        { id: 'news039', date: '2025/11/02', category: '生活・お金', title: '推し活も「節約時代」へ', url: 'https://news.yahoo.co.jp/articles/d7cc6f00e2d7d5965fb2353c23e5a8105c5474fc', source: 'マネーポストweb', intro: '推し活人口は約1380万人、3.5兆円市場と拡大する一方で、円安やホテル代高騰などで支出が増加。' },
        { id: 'news040', date: '2025/11/02', category: 'ジェンダー・社会課題', title: '「生理の貧困」に向きう大学生', url: 'https://www.gender.go.jp/link/policy_olink/olink_periodpoverty2.html', source: '朝日新聞デジタル', intro: '広告収入で生理用品を無料提供する仕組みを提案。学内に220カ所以上の無料設備が設置された。' },
        { id: 'news041', date: '2025/11/02', category: '社会・SNS', title: 'あなたはSNSリテラシーに自信はありますか？？', url: 'https://www.mbs.jp/news/feature/sangiin2025/article/2025/07/107389.shtmll', source: 'mbs news', intro: 'SNS上の多くのデマは「面白そう」「みんなに知ってほしい」と思っただけで広まってしまうことがほとんどです。' },
        { id: 'news042', date: '2025/11/03', category: '働き方', title: 'Z世代は3年で3割以上が辞める？', url: 'https://toyokeizai.net/articles/-/844582?display=b', source: '東洋経済オンライン', intro: '実は、新卒の約35%が3年以内に離職。' },
        { id: 'news043', date: '2025/11/03', category: '政治・ジェンダー', title: '自民党総裁選、ジェンダー論戦ほぼゼロ', url: 'https://news.yahoo.co.jp/articles/890b8702070591d7d4050d55628cb9e6f88e2752', source: '北海道新聞', intro: '自民党総裁選でジェンダーや多様性に関する政策論戦がほとんど行わなかった。' },
        { id: 'news044', date: '2025/11/03', category: '教育・政策', title: '授業料免除と給付型奨学金「修学支援新制度」とは！', url: 'https://www.mext.go.jp/kyufu/student/daigaku.html', source: '文部科学省', intro: '世帯収入や学修意欲などの条件を満たせば、私立大学でも年間数十万円規模の支援を受けられる可能性があります！' },
        { id: 'news045', date: '2025/11/03', category: '生活・経済', title: 'スーパーのコメ価格が2週連続で値下がり', url: 'https://news.web.nhk/newsweb/na/na-k10014940001000', source: 'NHKnews', intro: '全国のスーパーで販売されたコメの平均価格が2週連続で下がりました。' },
        { id: 'news046', date: '2025/11/04', category: '大学生活・政治', title: '7月参院選の投票率、若年層で大幅上昇！', url: 'https://www.asahi.com/articles/AST9N04XJT9NUTFK01KM.html', source: '朝日新聞デジタル', intro: 'あなたの世代の投票率が急上昇！実際の投票率はどれくらいなのでしょうか？' },
        { id: 'news047', date: '2025/11/04', category: '大学生活・経済', title: '物価高の影響は、学食にも？', url: 'https://mainichi.jp/articles/20251001/k00/00m/040/108000c?utm_source=chatgpt.com', source: '毎日新聞', intro: '大学生協の食堂でライス価格が値上がりしており、物価高の影響が学生生活にも及んでいる。' },
        { id: 'news048', date: '2025/11/04', category: '経済・社会制度', title: '【扶養の壁】学生アルバイトがより働きやすく？', url: 'https://www.yomiuri.co.jp/otekomachi/20250916-OYT8T50037/', source: '読売新聞オンライン', intro: '多くの人が気になる「扶養の壁」についてチェックしよう' }
    ];
    // ================================================
    // 【最重要】ポイント付与処理
    // ================================================
    async function givePoints(articleId) {
        if (!currentUserId) {
            alert('ポイントを獲得するにはログインが必要です');
            return;
        }
        const pointsToAdd = 5;
        const userDocRef = db.collection('users').doc(currentUserId);

        try {
            const userDoc = await userDocRef.get();

            // --- 1. ユーザーデータがまだ存在しない場合（初めてのポイント獲得） ---
            if (!userDoc.exists) {
                await userDocRef.set({
                    totalScore: pointsToAdd,
                    readNews: [articleId] // 既読リストも作成
                });
                console.log(`✅ 初回ポイント獲得！ ${pointsToAdd}点`);
                alert(`+${pointsToAdd} ポイント獲得！`);
                return;
            }

            // --- 2. ユーザーデータが既に存在する場合 ---
            const userData = userDoc.data();
            const readNewsList = userData.readNews || [];

            // 既にこの記事を読んでいるかチェック
            if (readNewsList.includes(articleId)) {
                console.log(`⚠️ 記事ID:${articleId} は既にポイント獲得済みです`);
                alert('この記事のポイントは獲得済みです');
                return;
            }

            // --- 3. まだ読んでいない記事の場合 ---
            await userDocRef.update({
                totalScore: firebase.firestore.FieldValue.increment(pointsToAdd),
                readNews: firebase.firestore.FieldValue.arrayUnion(articleId) // 既読リストにIDを追加
            });
            console.log(`✅ 記事ID:${articleId} で ${pointsToAdd} 点を加算しました。`);
            alert(`+${pointsToAdd} ポイント獲得！`);

        } catch (error) {
            console.error("❌ ポイント加算処理でエラーが発生しました:", error);
        }
    }

    // ================================================
    // ニュースカード生成とイベント設定
    // ================================================
    function createNewsCard(news) {
        const card = document.createElement('a');
        card.href = news.url;
        card.className = 'news-card news-link';
        card.dataset.id = news.id; // 記事のユニークIDを設定
        card.innerHTML = `
            <div class="news-meta">
                <span class="news-category">${news.category}</span>
                <span class="news-date">${formatDate(news.date)}</span>
            </div>
            <div class="news-title">${news.title}</div>
            <p class="news-intro">${news.intro}</p>
            <div class="news-source">${news.source}</div>`;
        return card;
    }

    function addEventListenersToNewsLinks() {
        document.querySelectorAll(".news-link").forEach(link => {
            link.addEventListener("click", (e) => {
                e.preventDefault(); // ページ遷移を一旦止める

                const articleId = link.dataset.id;
                const url = link.href;

                // CordovaのInAppBrowserを使う
                if (typeof cordova !== 'undefined' && cordova.InAppBrowser) {
                    // 🔧 WebView最適化オプションを追加
                    const options = 'location=yes,hardwareback=yes,clearcache=yes,clearsessioncache=yes,zoom=no,enableViewportScale=yes';
                    const ref = cordova.InAppBrowser.open(url, '_blank', options);

                    // ✅ 読み込み完了ログだけ出す（リロード時の確認用）
                    ref.addEventListener('loadstop', () => {
                        console.log('📄 記事の読み込み完了');

                        // 🚀 遅延読み込み対策：ページを自動スクロールさせる
                        ref.executeScript({
                            code: `
                            setTimeout(() => {
                                window.scrollTo(0, document.body.scrollHeight / 2);
                                setTimeout(() => window.scrollTo(0, 0), 200);
                            }, 500);
                        `
                        });
                    });

                    // ✅ 記事を閉じたときだけポイントを付与
                    ref.addEventListener('exit', () => {
                        console.log('🏁 記事を閉じました → ポイント付与開始');
                        givePoints(articleId);
                    });
                } else {
                    // PCブラウザでのテスト用
                    window.open(url, '_blank');
                    setTimeout(() => {
                        if (confirm("記事を読み終えましたか？")) {
                            givePoints(articleId);
                        }
                    }, 2000);
                }
            });
        });
    }



    // ================================================
    // 初期化処理（今日のニュースだけ表示）
    // ================================================
    function init() {
        const dateDisplay = document.getElementById('dateDisplay');
        const newsList = document.getElementById('newsList');
        if (!dateDisplay || !newsList) return;

        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const todayStr = `${yyyy}/${mm}/${dd}`;

        // 日付を表示
        dateDisplay.textContent = `${yyyy}年${mm}月${dd}日のニュース`;

        // 📍今日の日付と一致するニュースだけ抽出
        const todayNews = newsData.filter(news => news.date === todayStr);

        // ニュース一覧をクリア
        newsList.innerHTML = '';

        if (todayNews.length === 0) {
            // 今日のニュースがない場合の表示
            newsList.innerHTML = `<p>本日のニュースはまだありません。</p>`;
        } else {
            // 今日のニュースがある場合、カードを追加
            todayNews.forEach(news => newsList.appendChild(createNewsCard(news)));
        }

        // ニュースカードにクリックイベントを設定
        addEventListenersToNewsLinks();
    }


    // ================================================
    // 認証状態を監視してアプリを開始
    // ================================================
    auth.onAuthStateChanged((user) => {
        if (user) {
            currentUserId = user.uid;
        } else {
            currentUserId = null;
        }
        init(); // ログイン状態を問わずニュースは表示
    });

    // 日付フォーマット用のヘルパー関数
    function formatDate(dateStr) {
        const d = new Date(dateStr);
        const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
        return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${weekdays[d.getDay()]}）`;
    }
});

