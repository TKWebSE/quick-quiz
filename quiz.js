window.quiz = {
  id: "fe-a-sample-v1",
  title: "基本情報技術者 科目A",
  color: "#5135cf",
  questions: [
    {id:"fe-binary", subject:"数学", question:"2進数の 10110 を10進数で表すとどれか。", choices:["18","22","24","26"], answer:"22", explanation:"1のある桁の重みを足すと、16＋4＋2＝22です。"},
    {id:"fe-coin", subject:"数学", question:"公平な硬貨を3回投げる。表がちょうど2回出る確率はどれか。", choices:["1/8","1/4","1/2","3/8"], answer:"3/8", explanation:"全8通りのうち、裏が1回目、2回目、3回目に出る3通りが該当します。"},
    {id:"fe-mean", subject:"数学", question:"100個の値の平均は42だった。入力値の一つを80から30に訂正すると、新しい平均はいくつか。", choices:["41.5","42.5","37","47"], answer:"41.5", explanation:"合計が50減るので、平均は50÷100＝0.5だけ下がります。"},
    {id:"fe-stack", subject:"アルゴリズム", question:"空のスタックにA、Bの順で追加し、1個取り出す。次にCを追加し、残りを全て取り出す。最初の1個を含む取出し順はどれか。", choices:["A、B、C","B、A、C","B、C、A","C、B、A"], answer:"B、C、A", explanation:"スタックは後入れ先出しです。最初にBを取り出し、次に追加したC、最後にAを取り出します。"},
    {id:"fe-search", subject:"アルゴリズム", question:"昇順の配列から二分探索で値を探す。中央の値が探索値より小さかった。次に調べる範囲はどれか。", choices:["中央より左側","中央より右側","中央の要素だけ","配列全体"], answer:"中央より右側", explanation:"中央とそれより左の値は全て探索値未満なので、候補から外せます。"},
    {id:"fe-where", subject:"データベース", question:"社員表から部署が「営業」の行だけを選ぶとき、SQLで行の抽出条件を指定する句はどれか。", choices:["WHERE","ORDER BY","GROUP BY","FROM"], answer:"WHERE", explanation:"WHERE 部署 = '営業' と指定します。ORDER BY は並べ替え、GROUP BY はグループ化に使います。"},
    {id:"fe-primary", subject:"データベース", question:"受注明細表で、同じ受注番号の中では明細番号が重複しない。異なる受注では同じ明細番号を使う。各行を一意に識別できるものはどれか。", choices:["受注番号だけ","明細番号だけ","受注日だけ","受注番号と明細番号の組"], answer:"受注番号と明細番号の組", explanation:"二つの列を組み合わせると、受注とその中の明細を特定できます。これを複合主キーにできます。"},
    {id:"fe-dns", subject:"ネットワーク", question:"ホスト名に対応するIPアドレスを調べるときに使う仕組みはどれか。", choices:["DHCP","NTP","DNS","SMTP"], answer:"DNS", explanation:"DNSは名前解決を行います。DHCPはネットワーク設定の配布、NTPは時刻同期、SMTPはメール転送に使います。"},
    {id:"fe-path", subject:"マネジメント", question:"作業Aに2日かかる。Aの後にB（3日）とC（5日）を並行して行い、両方の完了後にD（1日）を行う。最短で何日かかるか。", choices:["6日","8日","10日","11日"], answer:"8日", explanation:"並行区間は長い方の5日です。A、C、Dを通る経路が最長で、2＋5＋1＝8日です。"},
    {id:"fe-swot", subject:"ストラテジ", question:"SWOT分析で、自社の外部環境にある「機会」に該当するものはどれか。", choices:["自社の高い技術力","自社の人員不足","競合企業の参入","対象市場の需要拡大"], answer:"対象市場の需要拡大", explanation:"市場の需要拡大は外部の好材料です。自社の技術力は強み、人員不足は弱み、競合の参入は脅威に当たります。"}
  ]
}
