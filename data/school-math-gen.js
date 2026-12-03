/**
 * 數位小探險家學院 (Digital Explorer Academy)
 * 國小三至六年級數學（台灣 108 課綱）程序化題庫產生器
 * Exposes window.SCHOOL_MATH_GEN (no ES module syntax)
 */
(function (root) {
  'use strict';

  // =========================================================================
  // 1. 24 Units Metadata (Taiwan 108 Curriculum, Grades 3-6)
  // =========================================================================
  var UNITS = [
    // ---------- Grade 3 ----------
    {
      id: 'math-g3-u1',
      grade: 3,
      subject: 'math',
      unitNum: 1,
      name: '四位數加減與估算',
      nameEn: '4-Digit Add & Subtract',
      summary: '練習四位數的進位加法、退位減法，並運用整百估算解決生活購物問題。',
      keyPoints: [
        '直式加減時，個、十、百、千位要對齊再計算',
        '滿十進一、不夠減時要向前一位借一當十',
        '估算時先將數字看成最接近的整百數，再相加或相減'
      ],
      icon: '🔢'
    },
    {
      id: 'math-g3-u2',
      grade: 3,
      subject: 'math',
      unitNum: 2,
      name: '乘除法與倍數應用',
      nameEn: 'Multiplication & Division',
      summary: '熟練多位數乘除一位數、有餘數的除法，以及生活中的倍數關係應用。',
      keyPoints: [
        '乘法從個位開始依序相乘，別忘記加上進位的數',
        '除法驗算公式：被除數 = 除數 × 商 + 餘數',
        '餘數一定要比除數小'
      ],
      icon: '✖️'
    },
    {
      id: 'math-g3-u3',
      grade: 3,
      subject: 'math',
      unitNum: 3,
      name: '同分母分數加減',
      nameEn: 'Like-Denominator Fractions',
      summary: '理解分母相同時的分數加減法，並學會用 1 減去真分數。',
      keyPoints: [
        '同分母分數相加減時，分母不變，分子直接相加或相減',
        '數字 1 可以看成「分子與分母相同」的分數，例如 1 = 8/8',
        '平分成幾份，分母就是幾'
      ],
      icon: '🍕'
    },
    {
      id: 'math-g3-u4',
      grade: 3,
      subject: 'math',
      unitNum: 4,
      name: '周長與長方形面積',
      nameEn: 'Perimeter & Rectangle Area',
      summary: '分辨周長與面積的意義，熟練正方形與長方形的周長與面積公式。',
      keyPoints: [
        '長方形周長 = (長 + 寬) × 2；正方形周長 = 邊長 × 4',
        '長方形面積 = 長 × 寬；正方形面積 = 邊長 × 邊長',
        '周長單位是公分(cm)，面積單位是平方公分(cm²)'
      ],
      icon: '📐'
    },
    {
      id: 'math-g3-u5',
      grade: 3,
      subject: 'math',
      unitNum: 5,
      name: '時間計算與24小時制',
      nameEn: 'Time & 24-Hour Clock',
      summary: '認識 12 小時制與 24 小時制的轉換，並能計算活動經過時間與結束時刻。',
      keyPoints: [
        '下午 1 時到晚上 11 時，加上 12 就是 24 小時制',
        '1 小時 = 60 分鐘，分鐘滿 60 要進位成 1 小時',
        '經過時間 = 結束時刻 − 開始時刻'
      ],
      icon: '⏰'
    },
    {
      id: 'math-g3-u6',
      grade: 3,
      subject: 'math',
      unitNum: 6,
      name: '公斤公克與公升毫升',
      nameEn: 'Weight & Capacity Units',
      summary: '掌握重量（公斤、公克）與容量（公升、毫升）的單位換算與加減應用。',
      keyPoints: [
        '1 公斤 (kg) = 1000 公克 (g)',
        '1 公升 (L) = 1000 毫升 (mL)',
        '複名數計算時，同單位對齊相加減，滿 1000 就進位'
      ],
      icon: '⚖️'
    },

    // ---------- Grade 4 ----------
    {
      id: 'math-g4-u1',
      grade: 4,
      subject: 'math',
      unitNum: 1,
      name: '四則運算先乘除後加減',
      nameEn: 'Order of Operations',
      summary: '建立正確的整數四則運算順序，靈活運用括號解決兩步驟應用問題。',
      keyPoints: [
        '算式中有括號 ( ) 時，一定要先算括號裡面',
        '沒有括號時，要先算乘除，再算加減',
        '只有加減或只有乘除時，由左往右依序計算'
      ],
      icon: '🧮'
    },
    {
      id: 'math-g4-u2',
      grade: 4,
      subject: 'math',
      unitNum: 2,
      name: '假分數與帶分數轉換',
      nameEn: 'Improper & Mixed Fractions',
      summary: '認識真分數、假分數與帶分數，熟練假分數與帶分數之間的互換。',
      keyPoints: [
        '假分數化帶分數：分子 ÷ 分母，商當整數，餘數當新分子',
        '帶分數化假分數：整數 × 分母 + 分子，作為新分子，分母不變',
        '帶分數相減不夠減時，可以向整數借 1 化成假分數'
      ],
      icon: '🍰'
    },
    {
      id: 'math-g4-u3',
      grade: 4,
      subject: 'math',
      unitNum: 3,
      name: '小數加減與大小比較',
      nameEn: 'Decimal Add & Subtract',
      summary: '學習二位小數的大小比較，以及直式對齊小數點的加減運算。',
      keyPoints: [
        '小數加減時，一定要先「對齊小數點」再計算',
        '整數減小數時，可以在整數後面補小數點與 0（如 10 = 10.00）',
        '比較大小時，從整數部分開始，再依序比十分位、百分位'
      ],
      icon: '🔹'
    },
    {
      id: 'math-g4-u4',
      grade: 4,
      subject: 'math',
      unitNum: 4,
      name: '角度與三角形內角和',
      nameEn: 'Angles & Triangles',
      summary: '運用直角、平角、周角與三角形內角和 180° 的性質推算未知角度。',
      keyPoints: [
        '直角 = 90°、平角 = 180°、周角 = 360°',
        '任意三角形的三個內角和一定是 180°',
        '等腰三角形的兩個底角相等；鐘面每大格是 30°'
      ],
      icon: '🔺'
    },
    {
      id: 'math-g4-u5',
      grade: 4,
      subject: 'math',
      unitNum: 5,
      name: '長方形與複合面積換算',
      nameEn: 'Area & Unit Conversion',
      summary: '熟悉平方公尺與平方公分的換算，並利用切割或填補法求複合圖形面積。',
      keyPoints: [
        '1 平方公尺 (m²) = 10000 平方公分 (cm²)',
        'L 形複合圖形可「切割」成兩個長方形再相加',
        '回字形框狀圖形可用「大面積 − 中間空洞面積」計算'
      ],
      icon: '🧱'
    },
    {
      id: 'math-g4-u6',
      grade: 4,
      subject: 'math',
      unitNum: 6,
      name: '公里公尺與概數四捨五入',
      nameEn: 'Rounding & Kilometers',
      summary: '掌握公里與公尺的換算，並學會四捨五入法、無條件進入法與捨去法取概數。',
      keyPoints: [
        '1 公里 (km) = 1000 公尺 (m)',
        '四捨五入取概數時，看指定位數的下一位：0~4 捨去，5~9 進位',
        '付錢找最少張鈔票用無條件進入法；最多能換幾張用無條件捨去法'
      ],
      icon: '🛣️'
    },

    // ---------- Grade 5 ----------
    {
      id: 'math-g5-u1',
      grade: 5,
      subject: 'math',
      unitNum: 1,
      name: '因數、倍數與質數',
      nameEn: 'Factors, Multiples & Primes',
      summary: '理解因數與倍數的關係，運用倍數判別法，並認識質數與合數。',
      keyPoints: [
        '若 A 能被 B 整除，則 B 是 A 的因數，A 是 B 的倍數',
        '3 的倍數判別法：各位數字和是 3 的倍數',
        '質數只有 1 和本身兩個因數（最小的質數是 2，1 不是質數）'
      ],
      icon: '🧩'
    },
    {
      id: 'math-g5-u2',
      grade: 5,
      subject: 'math',
      unitNum: 2,
      name: '異分母分數通分與加減',
      nameEn: 'Unlike Fractions',
      summary: '透過通分將異分母分數化為同分母，進行加減運算與大小比較，並約分為最簡分數。',
      keyPoints: [
        '先找兩分母的公倍數進行通分，使分母相同',
        '通分時，分子與分母要同時乘以相同的數',
        '算出結果後，記得利用公因數約分至最簡分數'
      ],
      icon: '⚖️'
    },
    {
      id: 'math-g5-u3',
      grade: 5,
      subject: 'math',
      unitNum: 3,
      name: '小數乘除法運算',
      nameEn: 'Decimal Multiply & Divide',
      summary: '熟練小數乘以整數、小數乘以小數，以及商為有限小數的小數除法。',
      keyPoints: [
        '小數乘法先當成整數相乘，再依兩數小數位數總和點上小數點',
        '小數除以小數時，先將除數與被除數同乘 10 或 100 使除數變整數',
        '乘以小於 1 的正數，積會變小；除以小於 1 的正數，商會變大'
      ],
      icon: '✨'
    },
    {
      id: 'math-g5-u4',
      grade: 5,
      subject: 'math',
      unitNum: 4,
      name: '平行四邊形、三角形與梯形面積',
      nameEn: 'Polygon Areas',
      summary: '掌握平行四邊形、三角形與梯形的面積公式，並能反推底或高的長度。',
      keyPoints: [
        '平行四邊形面積 = 底 × 高（注意是垂直高度，不是斜邊）',
        '三角形面積 = 底 × 高 ÷ 2',
        '梯形面積 = (上底 + 下底) × 高 ÷ 2'
      ],
      icon: '🔷'
    },
    {
      id: 'math-g5-u5',
      grade: 5,
      subject: 'math',
      unitNum: 5,
      name: '長方體體積與表面積',
      nameEn: 'Cuboid Volume & Surface Area',
      summary: '計算正方體與長方體的體積、表面積，並結合容積與公升毫升換算。',
      keyPoints: [
        '長方體體積 = 長 × 寬 × 高；正方體體積 = 邊長 × 邊長 × 邊長',
        '長方體表面積 = (長×寬 + 寬×高 + 長×高) × 2',
        '容積換算：1 立方公分 = 1 毫升，1000 立方公分 = 1 公升'
      ],
      icon: '📦'
    },
    {
      id: 'math-g5-u6',
      grade: 5,
      subject: 'math',
      unitNum: 6,
      name: '比率與百分率 (%)',
      nameEn: 'Ratios & Percentages',
      summary: '學會比率、小數、分數與百分率互換，並解決打折、命中率等生活應用題。',
      keyPoints: [
        '比率 = 部分量 ÷ 全部量，乘以 100% 即為百分率',
        '台灣打折：打 8 折 = 原價 × 80%，打 75 折 = 原價 × 75%',
        '「20% off」代表減去 20%，實付為原價的 80%'
      ],
      icon: '💯'
    },

    // ---------- Grade 6 ----------
    {
      id: 'math-g6-u1',
      grade: 6,
      subject: 'math',
      unitNum: 1,
      name: '最大公因數與最小公倍數',
      nameEn: 'GCD & LCM',
      summary: '運用短除法或質因數分解求最大公因數與最小公倍數，解決分裝與週期問題。',
      keyPoints: [
        '平分物品求「最多分給幾組」通常用最大公因數',
        '尋找「最少過多久再次同時發生」通常用最小公倍數',
        '若兩數互質，最大公因數是 1，最小公倍數是兩數相乘'
      ],
      icon: '🔗'
    },
    {
      id: 'math-g6-u2',
      grade: 6,
      subject: 'math',
      unitNum: 2,
      name: '分數除法與應用題',
      nameEn: 'Fraction Division',
      summary: '理解分數除法「除以一個分數等於乘以它的倒數」，並應用於分裝與反推全量。',
      keyPoints: [
        '分數除法法則：除以 c/d 等於乘以 d/c',
        '先交叉約分再相乘，計算更快更不容易出錯',
        '已知部分量與所占分數，求全部量：全部量 = 部分量 ÷ 分數'
      ],
      icon: '➗'
    },
    {
      id: 'math-g6-u3',
      grade: 6,
      subject: 'math',
      unitNum: 3,
      name: '比、比值與正比應用',
      nameEn: 'Ratios & Proportions',
      summary: '熟練最簡整數比、比值計算，並運用正比例關係解決配方與按比例分配問題。',
      keyPoints: [
        'a : b 的比值是 a ÷ b（即 a/b）',
        '化為最簡整數比時，前項與後項同除以它們的最大公因數',
        '按 a : b 分配總量時，先算出總份數 (a + b) 與每 1 份的大小'
      ],
      icon: '⚖️'
    },
    {
      id: 'math-g6-u4',
      grade: 6,
      subject: 'math',
      unitNum: 4,
      name: '圓周長與圓面積 (π=3.14)',
      nameEn: 'Circle Circumference & Area',
      summary: '以圓周率 3.14 計算圓周長、圓面積、半圓與常見扇形面積。',
      keyPoints: [
        '圓周長 = 直徑 × 3.14 = 半徑 × 2 × 3.14',
        '圓面積 = 半徑 × 半徑 × 3.14',
        '扇形面積 = 圓面積 × (圓心角 ÷ 360°)'
      ],
      icon: '⭕'
    },
    {
      id: 'math-g6-u5',
      grade: 6,
      subject: 'math',
      unitNum: 5,
      name: '速率、距離與時間',
      nameEn: 'Speed, Distance & Time',
      summary: '運用距離、時間、速率三者關係解題，並進行時速、分速與秒速的單位換算。',
      keyPoints: [
        '速率 = 距離 ÷ 時間；距離 = 速率 × 時間；時間 = 距離 ÷ 速率',
        '計算前要確認距離與時間的單位一致',
        '時速(公里/時) 換成 分速(公尺/分)：× 1000 ÷ 60'
      ],
      icon: '🚀'
    },
    {
      id: 'math-g6-u6',
      grade: 6,
      subject: 'math',
      unitNum: 6,
      name: '基準量比較量與雞兔同籠',
      nameEn: 'Base/Compare & Logic Problems',
      summary: '理解基準量與比較量的和差關係，並挑戰經典的雞兔同籠與植樹邏輯問題。',
      keyPoints: [
        '兩數之和 = 基準量 × (1 + 比值)；兩數之差 = 基準量 × |比值 − 1|',
        '雞兔同籠假設法：假設全是雞，多出來的腳數 ÷ 2 = 兔子隻數',
        '植樹問題：兩端都種 = 間隔數 + 1；兩端都不種 = 間隔數 − 1'
      ],
      icon: '🐇'
    }
  ];

  // =========================================================================
  // 2. Helper Utilities
  // =========================================================================
  var _seq = 0;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b !== 0) {
      var t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

  function lcm(a, b) {
    return Math.abs(Math.round(a / gcd(a, b)) * b);
  }

  function fmtDec(num, maxDecimals) {
    var d = typeof maxDecimals === 'number' ? maxDecimals : 4;
    var val = Number(num.toFixed(d));
    if (Object.is(val, -0) || val === 0) return '0';
    return String(val);
  }

  function fmtFrac(n, d) {
    var g = gcd(n, d);
    var rn = Math.round(n / g);
    var rd = Math.round(d / g);
    if (rd === 1) return String(rn);
    return rn + '/' + rd;
  }

  function fmtMixed(n, d) {
    var g = gcd(n, d);
    var rn = Math.round(n / g);
    var rd = Math.round(d / g);
    if (rd === 1) return String(rn);
    if (rn < rd) return rn + '/' + rd;
    var whole = Math.floor(rn / rd);
    var rem = rn % rd;
    if (rem === 0) return String(whole);
    return whole + '又' + rem + '/' + rd;
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function isValidOptionStr(s) {
    if (typeof s !== 'string') return false;
    var trimmed = s.trim();
    if (!trimmed) return false;
    if (trimmed.indexOf('NaN') !== -1 || trimmed.indexOf('undefined') !== -1 || trimmed.indexOf('Infinity') !== -1) {
      return false;
    }
    return true;
  }

  /**
   * Builds 4 unique shuffled options containing correctStr.
   */
  function buildOptions(correctStr, candidates, fallbackFn) {
    var seen = Object.create(null);
    var list = [];
    var cStr = String(correctStr);
    seen[cStr] = true;
    list.push(cStr);

    var cands = Array.isArray(candidates) ? candidates : [];
    for (var i = 0; i < cands.length && list.length < 4; i++) {
      var s = String(cands[i]);
      if (isValidOptionStr(s) && !seen[s]) {
        seen[s] = true;
        list.push(s);
      }
    }

    var attempt = 1;
    while (list.length < 4 && attempt <= 200) {
      var fb = String(fallbackFn(attempt));
      if (isValidOptionStr(fb) && !seen[fb]) {
        seen[fb] = true;
        list.push(fb);
      }
      attempt++;
    }

    var shuffled = shuffle(list);
    return {
      options: shuffled,
      correct: shuffled.indexOf(cStr)
    };
  }

  /**
   * Builds 4 unique numeric options cleanly formatted with formatFn.
   */
  function buildNumericOptions(correctVal, candidateVals, formatFn, opts) {
    var o = opts || {};
    var allowNeg = !!o.allowNegative;
    var minVal = typeof o.minVal === 'number' ? o.minVal : (allowNeg ? -Infinity : 0);
    var step = typeof o.step === 'number' && o.step > 0 ? o.step : 1;
    var fmt = formatFn || function (v) { return fmtDec(v, 4); };

    var correctStr = fmt(correctVal);
    var validCands = [];
    var raw = Array.isArray(candidateVals) ? candidateVals : [];
    for (var i = 0; i < raw.length; i++) {
      var v = raw[i];
      if (typeof v === 'number' && Number.isFinite(v) && (allowNeg || v >= minVal)) {
        validCands.push(fmt(v));
      }
    }

    return buildOptions(correctStr, validCands, function (k) {
      var delta = Math.ceil(k / 2) * step;
      var cand = k % 2 === 1 ? correctVal + delta : correctVal - delta;
      if (!allowNeg && cand < minVal) {
        cand = correctVal + (k + 2) * step;
      }
      return fmt(cand);
    });
  }

  function makeQuestion(unit, q, optObj, explain, hint) {
    _seq += 1;
    return {
      id: unit.id + '-' + _seq + '-' + randInt(1000, 9999),
      unitId: unit.id,
      subject: 'math',
      grade: unit.grade,
      q: q,
      options: optObj.options,
      correct: optObj.correct,
      explain: explain,
      hint: hint
    };
  }

  // =========================================================================
  // 3. Unit Question Generators (24 units × 4 templates each = 96 archetypes)
  // =========================================================================
  var GENERATORS = {
    // -----------------------------------------------------------------------
    // GRADE 3
    // -----------------------------------------------------------------------
    'math-g3-u1': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // 4-digit addition
        var a = randInt(1250, 5890);
        var b = randInt(1140, 3980);
        var ans = a + b;
        var scenes = [
          '圖書館原本有 ' + a + ' 本書，這學期又新買了 ' + b + ' 本書，現在圖書館共有幾本書？',
          '計算：' + a + ' + ' + b + ' = ？',
          '遊樂園上午入園 ' + a + ' 人，下午入園 ' + b + ' 人，全天共有幾人入園？'
        ];
        var opts = buildNumericOptions(ans, [ans - 10, ans + 10, ans - 100, ans + 100, ans - 1000], function (v) { return v + ''; }, { minVal: 1, step: 10 });
        return makeQuestion(unit, pick(scenes), opts,
          a + ' + ' + b + ' = ' + ans + '。直式相加時記得滿十進一。',
          '從個位開始相加，相同位值要對齊。');
      } else if (t === 1) {
        // 4-digit subtraction with borrowing
        var b2 = randInt(1234, 4879);
        var diff = randInt(1115, 4560);
        var a2 = b2 + diff;
        var scenes2 = [
          '小宇存了 ' + a2 + ' 元，買了一台 ' + b2 + ' 元的腳踏車後，還剩下幾元？',
          '計算：' + a2 + ' − ' + b2 + ' = ？',
          '水果行進貨 ' + a2 + ' 顆橘子，賣出 ' + b2 + ' 顆後，還剩幾顆橘子？'
        ];
        var opts2 = buildNumericOptions(diff, [diff + 10, diff - 10, diff + 100, diff - 100, diff + 1000], function (v) { return v + ''; }, { minVal: 1, step: 10 });
        return makeQuestion(unit, pick(scenes2), opts2,
          a2 + ' − ' + b2 + ' = ' + diff + '。不夠減時要向前一位借 1 當 10。',
          '個位不夠減時，記得向十位借 1。');
      } else if (t === 2) {
        // Estimation to nearest hundred (unambiguous: never ends in 50)
        var h1 = randInt(12, 48);
        var h2 = randInt(11, 45);
        var r1 = pick([randInt(11, 39), randInt(61, 89)]);
        var r2 = pick([randInt(12, 38), randInt(62, 88)]);
        var n1 = h1 * 100 + r1;
        var n2 = h2 * 100 + r2;
        var est1 = Math.round(n1 / 100) * 100;
        var est2 = Math.round(n2 / 100) * 100;
        var ans3 = est1 + est2;
        var q3 = '先把 ' + n1 + ' 元和 ' + n2 + ' 元各自估算成最接近的「整百元」，合起來大約是幾元？';
        var opts3 = buildNumericOptions(ans3, [ans3 - 100, ans3 + 100, ans3 - 200, ans3 + 200], function (v) { return v + ' 元'; }, { minVal: 100, step: 100 });
        return makeQuestion(unit, q3, opts3,
          n1 + ' 最接近 ' + est1 + '，' + n2 + ' 最接近 ' + est2 + '，合計大約是 ' + est1 + ' + ' + est2 + ' = ' + ans3 + ' 元。',
          '先看十位數字判斷各自最接近哪個整百數，再相加。');
      } else {
        // Two-step add then subtract
        var x = randInt(2200, 4500);
        var y = randInt(1100, 2800);
        var z = randInt(1050, 2100);
        var ans4 = x + y - z;
        var q4 = '倉庫裡有 ' + x + ' 箱飲料，早上送進 ' + y + ' 箱，下午出貨 ' + z + ' 箱，現在倉庫裡有幾箱飲料？';
        var opts4 = buildNumericOptions(ans4, [ans4 + 100, ans4 - 100, ans4 + 10, x - y + z], function (v) { return v + ' 箱'; }, { minVal: 1, step: 10 });
        return makeQuestion(unit, q4, opts4,
          '先加送進的：' + x + ' + ' + y + ' = ' + (x + y) + '，再減出貨的：' + (x + y) + ' − ' + z + ' = ' + ans4 + ' 箱。',
          '送進用加法，出貨用減法，依序計算。');
      }
    },

    'math-g3-u2': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // 3-digit × 1-digit
        var a = randInt(112, 489);
        var b = randInt(3, 9);
        var ans = a * b;
        var scenes = [
          '一張動物園門票 ' + a + ' 元，買 ' + b + ' 張門票共需要幾元？',
          '計算：' + a + ' × ' + b + ' = ？',
          '每箱蘋果重 ' + a + ' 公克（小禮盒），買 ' + b + ' 盒共重幾公克？'
        ];
        var opts = buildNumericOptions(ans, [ans + b, ans - b, ans + 10, ans - 10, ans + 100], function (v) { return String(v); }, { minVal: 1, step: 10 });
        return makeQuestion(unit, pick(scenes), opts,
          a + ' × ' + b + ' = ' + ans + '。',
          '從個位數開始依序乘以 ' + b + '，記得加上進位。');
      } else if (t === 1) {
        // Exact division
        var d = randInt(3, 9);
        var q = randInt(14, 96);
        var dividend = d * q;
        var qStr = '把 ' + dividend + ' 顆彈珠平分裝成 ' + d + ' 袋，每袋可以裝幾顆彈珠？';
        var opts2 = buildNumericOptions(q, [q + 1, q - 1, q + 2, q + 10, q - 10], function (v) { return v + ' 顆'; }, { minVal: 1, step: 1 });
        return makeQuestion(unit, qStr, opts2,
          dividend + ' ÷ ' + d + ' = ' + q + ' 顆。',
          '用直式除法計算 ' + dividend + ' ÷ ' + d + '。');
      } else if (t === 2) {
        // Division with remainder
        var d3 = randInt(4, 9);
        var q3 = randInt(9, 28);
        var rem = randInt(1, d3 - 1);
        var total = d3 * q3 + rem;
        var askRem = randInt(0, 1) === 1;
        if (askRem) {
          var q3a = '共有 ' + total + ' 顆草莓，每 ' + d3 + ' 顆裝成一盒，盡量裝滿後，還剩下幾顆草莓？';
          var opts3a = buildNumericOptions(rem, [rem + 1, rem - 1, d3 - rem, q3], function (v) { return v + ' 顆'; }, { minVal: 0, step: 1 });
          return makeQuestion(unit, q3a, opts3a,
            total + ' ÷ ' + d3 + ' = ' + q3 + ' … ' + rem + '，所以還剩下 ' + rem + ' 顆。',
            '題目問「還剩下幾顆」，也就是求除法的餘數！');
        } else {
          var q3b = '共有 ' + total + ' 顆餅乾，每 ' + d3 + ' 顆裝成一包，最多可以裝滿幾包？';
          var opts3b = buildNumericOptions(q3, [q3 + 1, q3 - 1, q3 + 2, rem], function (v) { return v + ' 包'; }, { minVal: 1, step: 1 });
          return makeQuestion(unit, q3b, opts3b,
            total + ' ÷ ' + d3 + ' = ' + q3 + ' … ' + rem + '，剩下的 ' + rem + ' 顆不夠裝一包，所以最多裝滿 ' + q3 + ' 包。',
            '求「最多裝滿幾包」時，只需要取商數。');
        }
      } else {
        // Multiple word problem
        var base = randInt(25, 95);
        var mult = randInt(3, 8);
        var askTotal = randInt(0, 1) === 1;
        var bVal = base * mult;
        if (askTotal) {
          var ans4 = base + bVal;
          var q4a = '小安有 ' + base + ' 張貼紙，小樂的貼紙是小安的 ' + mult + ' 倍，兩人「共有」幾張貼紙？';
          var opts4a = buildNumericOptions(ans4, [bVal, base * (mult - 1), ans4 + base, ans4 - 10], function (v) { return v + ' 張'; }, { minVal: 1, step: 5 });
          return makeQuestion(unit, q4a, opts4a,
            '小樂有 ' + base + ' × ' + mult + ' = ' + bVal + ' 張，兩人共有 ' + base + ' + ' + bVal + ' = ' + ans4 + ' 張。',
            '先算出小樂有幾張，別忘了再加上小安的張數！');
        } else {
          var q4b = '紅繩長 ' + base + ' 公分，藍繩的長度是紅繩的 ' + mult + ' 倍，藍繩長幾公分？';
          var opts4b = buildNumericOptions(bVal, [bVal + base, bVal - base, base + mult, bVal + 10], function (v) { return v + ' 公分'; }, { minVal: 1, step: 5 });
          return makeQuestion(unit, q4b, opts4b,
            base + ' × ' + mult + ' = ' + bVal + ' 公分。',
            '求幾倍是多少，使用乘法計算。');
        }
      }
    },

    'math-g3-u3': function (unit) {
      var t = randInt(0, 3);
      var dens = [5, 7, 8, 9, 10, 11, 12];
      if (t === 0) {
        // Like-denominator addition with coprime sum < d
        var d, a, b, sum;
        for (var tries = 0; tries < 50; tries++) {
          d = pick(dens);
          a = randInt(1, d - 2);
          b = randInt(1, d - 1 - a);
          sum = a + b;
          if (gcd(sum, d) === 1) break;
        }
        var ansStr = sum + '/' + d;
        var cands = [
          (sum + 1 < d ? (sum + 1) + '/' + d : (sum - 1) + '/' + d),
          (sum > 1 ? (sum - 1) + '/' + d : (sum + 2) + '/' + d),
          sum + '/' + (d * 2),
          Math.abs(a - b) > 0 ? Math.abs(a - b) + '/' + d : (a + 1) + '/' + d
        ];
        var opts = buildOptions(ansStr, cands, function (k) { return (sum + k) + '/' + d; });
        var q = '計算：' + a + '/' + d + ' + ' + b + '/' + d + ' = ？';
        return makeQuestion(unit, q, opts,
          '分母相同都是 ' + d + '，分母不變，分子相加：' + a + ' + ' + b + ' = ' + sum + '，答案是 ' + ansStr + '。',
          '同分母分數相加，分母不要相加喔！');
      } else if (t === 1) {
        // Like-denominator subtraction with coprime diff
        var d2, a2, b2, diff;
        for (var tries2 = 0; tries2 < 50; tries2++) {
          d2 = pick(dens);
          a2 = randInt(2, d2 - 1);
          b2 = randInt(1, a2 - 1);
          diff = a2 - b2;
          if (gcd(diff, d2) === 1) break;
        }
        var ansStr2 = diff + '/' + d2;
        var cands2 = [
          (diff + 1) + '/' + d2,
          (diff > 1 ? (diff - 1) + '/' + d2 : (diff + 2) + '/' + d2),
          (a2 + b2 < d2 ? (a2 + b2) + '/' + d2 : a2 + '/' + d2),
          diff + '/' + (d2 + 1)
        ];
        var opts2 = buildOptions(ansStr2, cands2, function (k) { return (diff + k) + '/' + d2; });
        var q2 = '一盒巧克力平分成 ' + d2 + ' 塊，桌上原本有 ' + a2 + '/' + d2 + ' 盒，妹妹吃了 ' + b2 + '/' + d2 + ' 盒，還剩下幾盒？';
        return makeQuestion(unit, q2, opts2,
          a2 + '/' + d2 + ' − ' + b2 + '/' + d2 + ' = ' + ansStr2 + ' 盒。',
          '同分母分數相減，分母保持不變，分子相減。');
      } else if (t === 2) {
        // 1 minus fraction
        var d3, a3, rem3;
        for (var tries3 = 0; tries3 < 50; tries3++) {
          d3 = pick(dens);
          a3 = randInt(1, d3 - 1);
          rem3 = d3 - a3;
          if (gcd(rem3, d3) === 1) break;
        }
        var ansStr3 = rem3 + '/' + d3;
        var cands3 = [
          a3 + '/' + d3,
          (rem3 + 1 < d3 ? (rem3 + 1) + '/' + d3 : (rem3 - 1) + '/' + d3),
          (rem3 > 1 ? (rem3 - 1) + '/' + d3 : (rem3 + 2) + '/' + d3),
          '1/' + d3
        ];
        var opts3 = buildOptions(ansStr3, cands3, function (k) { return (rem3 + k) + '/' + d3; });
        var q3 = '一個披薩平分成 ' + d3 + ' 片，小晴吃了 ' + a3 + ' 片，還剩下幾分之幾個披薩？';
        return makeQuestion(unit, q3, opts3,
          '1 個披薩等於 ' + d3 + '/' + d3 + '，減去吃掉的 ' + a3 + '/' + d3 + '，還剩 ' + ansStr3 + ' 個披薩。',
          '把 1 看成 ' + d3 + '/' + d3 + ' 再相減。');
      } else {
        // Sum to 1 or word problem
        var d4 = pick([5, 6, 7, 8, 9, 10, 12]);
        var a4 = randInt(1, d4 - 1);
        var need = d4 - a4;
        var ansStr4 = need + '/' + d4;
        var cands4 = [
          a4 + '/' + d4,
          (need + 1) + '/' + d4,
          (need > 1 ? (need - 1) + '/' + d4 : (need + 2) + '/' + d4),
          (d4 - 1) + '/' + d4
        ];
        var opts4 = buildOptions(ansStr4, cands4, function (k) { return (need + k) + '/' + d4; });
        var q4 = '一瓶果汁裝滿是 1 瓶，現在裡面已經有 ' + a4 + '/' + d4 + ' 瓶，還要再倒入幾瓶才能剛好裝滿？';
        return makeQuestion(unit, q4, opts4,
          '1 − ' + a4 + '/' + d4 + ' = ' + d4 + '/' + d4 + ' − ' + a4 + '/' + d4 + ' = ' + ansStr4 + ' 瓶。',
          '1 等於 ' + d4 + '/' + d4 + '，想想看 ' + a4 + ' 加多少等於 ' + d4 + '。');
      }
    },

    'math-g3-u4': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // Rectangle perimeter
        var l = randInt(8, 25);
        var w = randInt(3, l - 1);
        var peri = 2 * (l + w);
        var q = '一張長方形卡片長 ' + l + ' 公分、寬 ' + w + ' 公分，它的周長是幾公分？';
        var opts = buildNumericOptions(peri, [l + w, l * w, 2 * l + w, l + 2 * w], function (v) { return v + ' 公分'; }, { minVal: 1, step: 2 });
        return makeQuestion(unit, q, opts,
          '長方形周長 = (長 + 寬) × 2 = (' + l + ' + ' + w + ') × 2 = ' + peri + ' 公分。',
          '長方形有 2 條長邊和 2 條寬邊，記得把 (長 + 寬) 乘以 2。');
      } else if (t === 1) {
        // Rectangle area
        var l2 = randInt(6, 20);
        var w2 = randInt(3, 12);
        if (l2 === w2) l2 += 2;
        var area = l2 * w2;
        var q2 = '一塊長方形畫板長 ' + l2 + ' 公分、寬 ' + w2 + ' 公分，它的面積是幾平方公分？';
        var opts2 = buildNumericOptions(area, [2 * (l2 + w2), (l2 + 1) * w2, l2 * (w2 - 1), area + 10], function (v) { return v + ' 平方公分'; }, { minVal: 1, step: 4 });
        return makeQuestion(unit, q2, opts2,
          '長方形面積 = 長 × 寬 = ' + l2 + ' × ' + w2 + ' = ' + area + ' 平方公分。',
          '面積是「長 × 寬」，不要和周長搞混囉！');
      } else if (t === 2) {
        // Square side from perimeter
        var s = randInt(5, 24);
        var peri3 = s * 4;
        var q3 = '一個正方形手帕的周長是 ' + peri3 + ' 公分，這個正方形的邊長是幾公分？';
        var opts3 = buildNumericOptions(s, [s * 2, s + 4, Math.max(1, s - 2), s + 2], function (v) { return v + ' 公分'; }, { minVal: 1, step: 1 });
        return makeQuestion(unit, q3, opts3,
          '正方形有 4 條等長的邊，邊長 = 周長 ÷ 4 = ' + peri3 + ' ÷ 4 = ' + s + ' 公分。',
          '正方形四條邊一樣長，把周長除以 4 即可。');
      } else {
        // Square area
        var s4 = randInt(4, 15);
        var area4 = s4 * s4;
        var q4 = '一塊邊長 ' + s4 + ' 公分的正方形色紙，它的面積是幾平方公分？';
        var opts4 = buildNumericOptions(area4, [s4 * 4, s4 * 2, (s4 + 1) * s4, area4 + 10], function (v) { return v + ' 平方公分'; }, { minVal: 1, step: 2 });
        return makeQuestion(unit, q4, opts4,
          '正方形面積 = 邊長 × 邊長 = ' + s4 + ' × ' + s4 + ' = ' + area4 + ' 平方公分。',
          '正方形面積是「邊長 × 邊長」，不是邊長 × 4。');
      }
    },

    'math-g3-u5': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // 12h to 24h conversion
        var pmHour = randInt(1, 11);
        var min = pick([0, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
        var h24 = pmHour + 12;
        var ansStr = h24 + ':' + pad2(min);
        var q = '「下午 ' + pmHour + ' 時 ' + pad2(min) + ' 分」用 24 小時制表示是多少？';
        var cands = [
          pad2(pmHour) + ':' + pad2(min),
          (h24 - 2) + ':' + pad2(min),
          (h24 + 1 <= 23 ? (h24 + 1) : (h24 - 1)) + ':' + pad2(min),
          (pmHour + 10) + ':' + pad2(min)
        ];
        var opts = buildOptions(ansStr, cands, function (k) { return ((h24 + k) % 24) + ':' + pad2(min); });
        return makeQuestion(unit, q, opts,
          '下午時刻換成 24 小時制，時數要加 12：' + pmHour + ' + 12 = ' + h24 + '，所以是 ' + ansStr + '。',
          '下午 1 時是 13:00，把「下午幾時」加上 12 就可以了。');
      } else if (t === 1) {
        // Hours & mins to mins
        var h = randInt(2, 6);
        var m = randInt(5, 55);
        var total = h * 60 + m;
        var q2 = h + ' 小時 ' + m + ' 分鐘，一共是幾分鐘？';
        var opts2 = buildNumericOptions(total, [h * 100 + m, total - 60, total + 60, total + 10], function (v) { return v + ' 分鐘'; }, { minVal: 1, step: 5 });
        return makeQuestion(unit, q2, opts2,
          '1 小時 = 60 分鐘，' + h + ' × 60 + ' + m + ' = ' + (h * 60) + ' + ' + m + ' = ' + total + ' 分鐘。',
          '先算 ' + h + ' 小時是幾分鐘（× 60），再加上 ' + m + ' 分鐘。');
      } else if (t === 2) {
        // Elapsed time in minutes
        var startH = randInt(8, 15);
        var startM = pick([10, 15, 20, 25, 30, 35, 40, 45, 50]);
        var dur = pick([45, 50, 55, 65, 70, 75, 80, 85, 95, 105, 110]);
        var endTotal = startH * 60 + startM + dur;
        var endH = Math.floor(endTotal / 60);
        var endM = endTotal % 60;
        var q3 = '音樂會從 ' + startH + ':' + pad2(startM) + ' 開始，到 ' + endH + ':' + pad2(endM) + ' 結束，一共經過了幾分鐘？';
        var opts3 = buildNumericOptions(dur, [dur + 10, dur - 10, dur + 15, dur - 15, dur + 60], function (v) { return v + ' 分鐘'; }, { minVal: 5, step: 5 });
        return makeQuestion(unit, q3, opts3,
          '從 ' + startH + ':' + pad2(startM) + ' 到 ' + endH + ':' + pad2(endM) + '，共經過 ' + dur + ' 分鐘（' + Math.floor(dur / 60) + ' 小時 ' + (dur % 60) + ' 分鐘）。',
          '先算到整點經過幾分鐘，再加剩下的分鐘數。');
      } else {
        // End time from start + duration
        var sH = randInt(9, 17);
        var sM = pick([15, 20, 25, 30, 35, 40, 45, 50]);
        var addM = pick([35, 40, 45, 50, 55, 75, 80, 90]);
        var eTot = sH * 60 + sM + addM;
        var eH = Math.floor(eTot / 60);
        var eM = eTot % 60;
        var ansStr4 = eH + ':' + pad2(eM);
        var q4 = '小傑從 ' + sH + ':' + pad2(sM) + ' 開始寫作業，花了 ' + addM + ' 分鐘完成，完成時是幾時幾分？';
        function fmtTime(tot) { return Math.floor(tot / 60) + ':' + pad2(tot % 60); }
        var opts4 = buildOptions(ansStr4, [
          fmtTime(eTot + 10),
          fmtTime(eTot - 10),
          fmtTime(eTot + 60),
          fmtTime(eTot - 60)
        ], function (k) { return fmtTime(eTot + k * 5); });
        return makeQuestion(unit, q4, opts4,
          sM + ' + ' + addM + ' = ' + (sM + addM) + ' 分鐘 = ' + Math.floor((sM + addM) / 60) + ' 小時 ' + eM + ' 分鐘，所以完成時刻是 ' + ansStr4 + '。',
          '分鐘相加滿 60 就進 1 小時。');
      }
    },

    'math-g3-u6': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // kg + g to g
        var kg = randInt(2, 9);
        var g = pick([50, 80, 120, 250, 340, 405, 560, 750, 808, 920]);
        var ans = kg * 1000 + g;
        var q = '一顆大西瓜重 ' + kg + ' 公斤 ' + g + ' 公克，也就是幾公克？';
        var opts = buildNumericOptions(ans, [kg * 100 + g, ans + 100, ans - 100, kg * 1000 + g * 10], function (v) { return v + ' 公克'; }, { minVal: 1, step: 50 });
        return makeQuestion(unit, q, opts,
          '1 公斤 = 1000 公克，' + kg + ' × 1000 + ' + g + ' = ' + ans + ' 公克。',
          '記住 1 公斤 = 1000 公克，特別注意百位有沒有補 0！');
      } else if (t === 1) {
        // L + mL to mL
        var l = randInt(1, 8);
        var ml = pick([40, 75, 150, 205, 380, 500, 620, 850, 905]);
        var ans2 = l * 1000 + ml;
        var q2 = '一個水桶裝了 ' + l + ' 公升 ' + ml + ' 毫升的水，一共是幾毫升？';
        var opts2 = buildNumericOptions(ans2, [l * 100 + ml, ans2 + 100, ans2 - 100, l * 1000 + ml * 10], function (v) { return v + ' 毫升'; }, { minVal: 1, step: 50 });
        return makeQuestion(unit, q2, opts2,
          '1 公升 = 1000 毫升，' + l + ' × 1000 + ' + ml + ' = ' + ans2 + ' 毫升。',
          '1 公升 = 1000 毫升，把公升乘以 1000 再加上毫升。');
      } else if (t === 2) {
        // Weight addition (carrying 1000 g -> 1 kg)
        var kg1 = randInt(1, 4);
        var g1 = randInt(55, 89) * 10;
        var kg2 = randInt(1, 4);
        var g2 = randInt(45, 85) * 10;
        var totG = (kg1 + kg2) * 1000 + g1 + g2;
        var resKg = Math.floor(totG / 1000);
        var resG = totG % 1000;
        var fmtKgG = function (v) {
          var k = Math.floor(v / 1000);
          var rem = v % 1000;
          return rem === 0 ? k + ' 公斤' : k + ' 公斤 ' + rem + ' 公克';
        };
        var q3 = '一袋米重 ' + kg1 + ' 公斤 ' + g1 + ' 公克，一籃水果重 ' + kg2 + ' 公斤 ' + g2 + ' 公克，兩者共重多少？';
        var opts3 = buildNumericOptions(totG, [totG - 1000, totG + 1000, totG + 100, totG - 100], fmtKgG, { minVal: 100, step: 100 });
        return makeQuestion(unit, q3, opts3,
          g1 + ' + ' + g2 + ' = ' + (g1 + g2) + ' 公克（滿 1000 公克進 1 公斤），合計 ' + fmtKgG(totG) + '。',
          '公克相加滿 1000 要進位成 1 公斤。');
      } else {
        // Capacity subtraction
        var l4 = randInt(2, 5);
        var ml4 = randInt(10, 45) * 10;
        var drink = randInt(55, 95) * 10;
        var tot4 = l4 * 1000 + ml4;
        var rem4 = tot4 - drink;
        var q4 = '茶壺裡有 ' + l4 + ' 公升 ' + ml4 + ' 毫升的麥茶，倒出 ' + drink + ' 毫升後，還剩下幾毫升？';
        var opts4 = buildNumericOptions(rem4, [rem4 + 100, rem4 - 100, rem4 + 1000, tot4 + drink], function (v) { return v + ' 毫升'; }, { minVal: 10, step: 50 });
        return makeQuestion(unit, q4, opts4,
          l4 + ' 公升 ' + ml4 + ' 毫升 = ' + tot4 + ' 毫升，' + tot4 + ' − ' + drink + ' = ' + rem4 + ' 毫升。',
          '先全部換成毫升再相減會更容易計算喔！');
      }
    },

    // -----------------------------------------------------------------------
    // GRADE 4
    // -----------------------------------------------------------------------
    'math-g4-u1': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // A + B × C
        var a = randInt(12, 60);
        var b = randInt(4, 15);
        var c = randInt(3, 9);
        var ans = a + b * c;
        var wrongOrder = (a + b) * c;
        var q = '計算：' + a + ' + ' + b + ' × ' + c + ' = ？';
        var opts = buildNumericOptions(ans, [wrongOrder, ans + c, ans - b, a + b + c], function (v) { return String(v); }, { minVal: 1, step: 2 });
        return makeQuestion(unit, q, opts,
          '依「先乘除後加減」：先算 ' + b + ' × ' + c + ' = ' + (b * c) + '，再算 ' + a + ' + ' + (b * c) + ' = ' + ans + '。',
          '沒有括號時，要先算乘法再算加法！');
      } else if (t === 1) {
        // A - B × C
        var b2 = randInt(4, 14);
        var c2 = randInt(3, 9);
        var prod = b2 * c2;
        var a2 = prod + randInt(15, 80);
        var ans2 = a2 - prod;
        var wrong2 = (a2 - b2) * c2;
        var q2 = '計算：' + a2 + ' − ' + b2 + ' × ' + c2 + ' = ？';
        var opts2 = buildNumericOptions(ans2, [wrong2, ans2 + c2, ans2 + 10, a2 + prod], function (v) { return String(v); }, { minVal: 1, step: 2 });
        return makeQuestion(unit, q2, opts2,
          '先算乘法：' + b2 + ' × ' + c2 + ' = ' + prod + '，再算減法：' + a2 + ' − ' + prod + ' = ' + ans2 + '。',
          '先算 ' + b2 + ' × ' + c2 + '，再用 ' + a2 + ' 去減。');
      } else if (t === 2) {
        // A + B ÷ C or A - B ÷ C
        var c3 = randInt(3, 9);
        var quot = randInt(6, 24);
        var b3 = c3 * quot;
        var isSub = randInt(0, 1) === 1;
        var a3 = isSub ? quot + randInt(15, 65) : randInt(15, 65);
        var ans3 = isSub ? a3 - quot : a3 + quot;
        var opStr = isSub ? '−' : '+';
        var q3 = '計算：' + a3 + ' ' + opStr + ' ' + b3 + ' ÷ ' + c3 + ' = ？';
        var cands3 = [ans3 + 2, ans3 - 2, ans3 + c3, isSub ? a3 + quot : a3 - quot];
        var opts3 = buildNumericOptions(ans3, cands3, function (v) { return String(v); }, { minVal: 1, step: 2 });
        return makeQuestion(unit, q3, opts3,
          '先算除法：' + b3 + ' ÷ ' + c3 + ' = ' + quot + '，再算 ' + a3 + ' ' + opStr + ' ' + quot + ' = ' + ans3 + '。',
          '先乘除後加減，先算出 ' + b3 + ' ÷ ' + c3 + '。');
      } else {
        // Parentheses first: (A ± B) × C
        var isSub4 = randInt(0, 1) === 1;
        var a4 = randInt(18, 45);
        var b4 = randInt(6, 16);
        var c4 = randInt(3, 8);
        var inside = isSub4 ? a4 - b4 : a4 + b4;
        var ans4 = inside * c4;
        var wrong4 = isSub4 ? a4 - b4 * c4 : a4 + b4 * c4;
        var op4 = isSub4 ? '−' : '+';
        var q4 = '計算：(' + a4 + ' ' + op4 + ' ' + b4 + ') × ' + c4 + ' = ？';
        var opts4 = buildNumericOptions(ans4, [wrong4, ans4 + c4, ans4 - c4, inside + c4], function (v) { return String(v); }, { minVal: 1, step: 3 });
        return makeQuestion(unit, q4, opts4,
          '有括號要先算括號裡面：' + a4 + ' ' + op4 + ' ' + b4 + ' = ' + inside + '，再乘以 ' + c4 + ' 得 ' + ans4 + '。',
          '算式中有括號 ( ) 時，括號裡面最優先計算。');
      }
    },

    'math-g4-u2': function (unit) {
      var t = randInt(0, 3);
      var dens = [3, 4, 5, 6, 7, 8, 9];
      if (t === 0) {
        // Mixed -> Improper
        var d, w, r;
        for (var i = 0; i < 40; i++) {
          d = pick(dens);
          w = randInt(2, 7);
          r = randInt(1, d - 1);
          if (gcd(r, d) === 1) break;
        }
        var num = w * d + r;
        var ansStr = num + '/' + d;
        var q = '把帶分數 ' + w + '又' + r + '/' + d + ' 化成假分數，結果是多少？';
        var cands = [
          (w + r) + '/' + d,
          (w * r + d) + '/' + d,
          (num + 1) + '/' + d,
          (num - 1) + '/' + d
        ];
        var opts = buildOptions(ansStr, cands, function (k) { return (num + k) + '/' + d; });
        return makeQuestion(unit, q, opts,
          '分子 = 整數 × 分母 + 原分子 = ' + w + ' × ' + d + ' + ' + r + ' = ' + num + '，分母不變，答案是 ' + ansStr + '。',
          '帶分數化假分數：整數 × 分母 + 分子。');
      } else if (t === 1) {
        // Improper -> Mixed
        var d2, w2, r2;
        for (var j = 0; j < 40; j++) {
          d2 = pick(dens);
          w2 = randInt(2, 8);
          r2 = randInt(1, d2 - 1);
          if (gcd(r2, d2) === 1) break;
        }
        var num2 = w2 * d2 + r2;
        var ansStr2 = w2 + '又' + r2 + '/' + d2;
        var q2 = '把假分數 ' + num2 + '/' + d2 + ' 化成帶分數，結果是多少？';
        var cands2 = [
          (w2 + 1) + '又' + r2 + '/' + d2,
          (w2 - 1) + '又' + r2 + '/' + d2,
          w2 + '又' + (r2 === 1 ? 2 : r2 - 1) + '/' + d2,
          r2 + '又' + w2 + '/' + d2
        ];
        var opts2 = buildOptions(ansStr2, cands2, function (k) { return (w2 + k) + '又' + r2 + '/' + d2; });
        return makeQuestion(unit, q2, opts2,
          num2 + ' ÷ ' + d2 + ' = ' + w2 + ' … ' + r2 + '，商當整數、餘數當分子，所以是 ' + ansStr2 + '。',
          '用分子除以分母，商是整數部分，餘數是分子。');
      } else if (t === 2) {
        // Mixed subtraction with borrowing
        var d3, w3, r3, subR;
        for (var k = 0; k < 50; k++) {
          d3 = pick([5, 7, 8, 9, 10, 11]);
          w3 = randInt(3, 7);
          r3 = randInt(1, d3 - 3);
          subR = randInt(r3 + 1, d3 - 1);
          var newR = r3 + d3 - subR;
          if (gcd(newR, d3) === 1) break;
        }
        var finalW = w3 - 1;
        var finalR = r3 + d3 - subR;
        var ansStr3 = finalW + '又' + finalR + '/' + d3;
        var q3 = '計算：' + w3 + '又' + r3 + '/' + d3 + ' − ' + subR + '/' + d3 + ' = ？';
        var cands3 = [
          w3 + '又' + (subR - r3) + '/' + d3,
          finalW + '又' + ((finalR % (d3 - 1)) + 1) + '/' + d3,
          (finalW - 1) + '又' + finalR + '/' + d3,
          w3 + '又' + finalR + '/' + d3
        ];
        var opts3 = buildOptions(ansStr3, cands3, function (m) { return (finalW + m) + '又' + finalR + '/' + d3; });
        return makeQuestion(unit, q3, opts3,
          r3 + '/' + d3 + ' 不夠減 ' + subR + '/' + d3 + '，向整數借 1 化成 ' + finalW + '又' + (r3 + d3) + '/' + d3 + '，再減去 ' + subR + '/' + d3 + ' 得 ' + ansStr3 + '。',
          '分子不夠減時，向整數借 1 變成 ' + d3 + '/' + d3 + '！');
      } else {
        // Whole number as improper fraction
        var w4 = randInt(3, 9);
        var d4 = randInt(4, 12);
        var num4 = w4 * d4;
        var ansStr4 = num4 + '/' + d4;
        var q4 = '把整數 ' + w4 + ' 寫成分母是 ' + d4 + ' 的假分數，應該是多少？';
        var cands4 = [
          (w4 + d4) + '/' + d4,
          (num4 + d4) + '/' + d4,
          (num4 - d4) + '/' + d4,
          w4 + '/' + d4
        ];
        var opts4 = buildOptions(ansStr4, cands4, function (m) { return (num4 + m) + '/' + d4; });
        return makeQuestion(unit, q4, opts4,
          '1 = ' + d4 + '/' + d4 + '，所以 ' + w4 + ' = (' + w4 + ' × ' + d4 + ')/' + d4 + ' = ' + ansStr4 + '。',
          '分母是 ' + d4 + '，每 1 個整數等於 ' + d4 + ' 份。');
      }
    },

    'math-g4-u3': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // Decimal addition (aligned differently: 1dp + 2dp)
        var a100 = randInt(12, 95) * 10; // e.g., 3.4 -> 340
        var b100 = randInt(115, 789);
        if (b100 % 10 === 0) b100 += 3;
        var sum100 = a100 + b100;
        var aStr = fmtDec(a100 / 100, 2);
        var bStr = fmtDec(b100 / 100, 2);
        var q = '計算：' + aStr + ' + ' + bStr + ' = ？';
        var opts = buildNumericOptions(sum100, [sum100 + 10, sum100 - 10, sum100 + 100, a100 / 10 + b100], function (v) { return fmtDec(v / 100, 2); }, { minVal: 1, step: 1 });
        return makeQuestion(unit, q, opts,
          '對齊小數點相加：' + aStr + '0 + ' + bStr + ' = ' + fmtDec(sum100 / 100, 2) + '。',
          '記得把 ' + aStr + ' 看成 ' + aStr + '0，對齊小數點再相加！');
      } else if (t === 1) {
        // Integer or 1dp minus 2dp
        var whole = randInt(5, 20);
        var a100b = whole * 100 + pick([0, 0, 20, 30, 50]);
        var b100b = randInt(125, a100b - 115);
        if (b100b % 10 === 0) b100b += 4;
        var diff100 = a100b - b100b;
        var aStr2 = fmtDec(a100b / 100, 2);
        var bStr2 = fmtDec(b100b / 100, 2);
        var q2 = '計算：' + aStr2 + ' − ' + bStr2 + ' = ？';
        var opts2 = buildNumericOptions(diff100, [diff100 + 10, diff100 - 10, diff100 + 100, diff100 - 100], function (v) { return fmtDec(v / 100, 2); }, { minVal: 1, step: 1 });
        return makeQuestion(unit, q2, opts2,
          '補 0 對齊小數點後相減：' + aStr2 + ' − ' + bStr2 + ' = ' + fmtDec(diff100 / 100, 2) + '。',
          '可以在 ' + aStr2 + ' 後面補 0 對齊小數點再相減。');
      } else if (t === 2) {
        // Decimal comparison (tricky values)
        var baseW = randInt(2, 9);
        var d1 = randInt(3, 8);
        var d2 = d1 - 1;
        var vals = [
          baseW * 1000 + d1 * 100,           // e.g. 4.6
          baseW * 1000 + d1 * 10 + 9,        // e.g. 4.069
          baseW * 1000 + d2 * 100 + 95,      // e.g. 4.595
          baseW * 1000 + d1 * 10             // e.g. 4.06
        ];
        var findMax = randInt(0, 1) === 1;
        var target = findMax ? vals[0] : vals[3];
        var q3 = '下面哪一個小數「' + (findMax ? '最大' : '最小') + '」？';
        var opts3 = buildOptions(fmtDec(target / 1000, 3), vals.map(function (v) { return fmtDec(v / 1000, 3); }), function (k) { return fmtDec((target + k) / 1000, 3); });
        return makeQuestion(unit, q3, opts3,
          '整數部分都是 ' + baseW + '，接著比較十分位，' + fmtDec(target / 1000, 3) + ' 是' + (findMax ? '最大' : '最小') + '的數。',
          '比小數大小不是看位數多寡，要從十分位、百分位依序往右比較！');
      } else {
        // Word problem: rope cut
        var total100 = randInt(6, 15) * 100;
        var cut1 = randInt(125, 295);
        var cut2 = randInt(115, 265);
        var rem = total100 - cut1 - cut2;
        var q4 = '一條長 ' + fmtDec(total100 / 100, 2) + ' 公尺的彩帶，先剪掉 ' + fmtDec(cut1 / 100, 2) + ' 公尺，又剪掉 ' + fmtDec(cut2 / 100, 2) + ' 公尺，還剩下幾公尺？';
        var opts4 = buildNumericOptions(rem, [rem + 10, rem - 10, rem + 100, cut1 + cut2], function (v) { return fmtDec(v / 100, 2) + ' 公尺'; }, { minVal: 1, step: 5 });
        return makeQuestion(unit, q4, opts4,
          '共剪掉 ' + fmtDec(cut1 / 100, 2) + ' + ' + fmtDec(cut2 / 100, 2) + ' = ' + fmtDec((cut1 + cut2) / 100, 2) + ' 公尺，剩下 ' + fmtDec(total100 / 100, 2) + ' − ' + fmtDec((cut1 + cut2) / 100, 2) + ' = ' + fmtDec(rem / 100, 2) + ' 公尺。',
          '先把兩次剪掉的長度加起來，再用總長度去減。');
      }
    },

    'math-g4-u4': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // Triangle 3rd angle
        var a = randInt(32, 85);
        var b = randInt(28, 125 - a);
        var c = 180 - a - b;
        var q = '一個三角形的其中兩個內角分別是 ' + a + '° 和 ' + b + '°，第三個內角是幾度？';
        var opts = buildNumericOptions(c, [180 - a, a + b, c + 10, Math.max(5, c - 10)], function (v) { return v + '°'; }, { minVal: 5, step: 5 });
        return makeQuestion(unit, q, opts,
          '三角形內角和是 180°，第三角 = 180° − ' + a + '° − ' + b + '° = ' + c + '°。',
          '三角形三個內角加起來一定是 180°！');
      } else if (t === 1) {
        // Isosceles triangle
        var askBase = randInt(0, 1) === 1;
        if (askBase) {
          var top = randInt(16, 68) * 2; // even 32..136
          var base = (180 - top) / 2;
          var q2a = '一個等腰三角形的頂角是 ' + top + '°，它的其中一個底角是幾度？';
          var opts2a = buildNumericOptions(base, [180 - top, top, base + 10, Math.max(5, base - 10)], function (v) { return v + '°'; }, { minVal: 5, step: 5 });
          return makeQuestion(unit, q2a, opts2a,
            '等腰三角形兩底角相等：(180° − ' + top + '°) ÷ 2 = ' + (180 - top) + '° ÷ 2 = ' + base + '°。',
            '用 180° 減去頂角後，記得平分給兩個相等的底角！');
        } else {
          var base2 = randInt(25, 78);
          var top2 = 180 - 2 * base2;
          var q2b = '一個等腰三角形的底角是 ' + base2 + '°，它的頂角是幾度？';
          var opts2b = buildNumericOptions(top2, [180 - base2, base2, top2 + 10, Math.max(5, top2 - 10)], function (v) { return v + '°'; }, { minVal: 5, step: 5 });
          return makeQuestion(unit, q2b, opts2b,
            '兩個底角都是 ' + base2 + '°，頂角 = 180° − ' + base2 + '° × 2 = ' + top2 + '°。',
            '等腰三角形有兩個一樣大的底角。');
        }
      } else if (t === 2) {
        // Right triangle or straight angle
        var isRight = randInt(0, 1) === 1;
        if (isRight) {
          var acute = randInt(18, 72);
          var other = 90 - acute;
          var q3a = '一個直角三角形中，除了 90° 直角外，另一個角是 ' + acute + '°，第三個角是幾度？';
          var opts3a = buildNumericOptions(other, [180 - acute, acute, other + 10, Math.max(5, other - 10)], function (v) { return v + '°'; }, { minVal: 5, step: 5 });
          return makeQuestion(unit, q3a, opts3a,
            '直角三角形另兩角和為 90°，90° − ' + acute + '° = ' + other + '°。',
            '180° − 90° − ' + acute + '° 就是答案。');
        } else {
          var ang = randInt(25, 155);
          var supp = 180 - ang;
          var q3b = '兩個角拼在一起剛好組成一個平角（180°），其中一個角是 ' + ang + '°，另一個角是幾度？';
          var opts3b = buildNumericOptions(supp, [360 - ang, Math.abs(90 - ang), supp + 10, Math.max(5, supp - 10)], function (v) { return v + '°'; }, { minVal: 5, step: 5 });
          return makeQuestion(unit, q3b, opts3b,
            '平角是 180°，180° − ' + ang + '° = ' + supp + '°。',
            '平角是一條直線，度數為 180°。');
        }
      } else {
        // Clock angle on the hour
        var hr = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
        var minStep = Math.min(hr, 12 - hr);
        var deg = minStep * 30;
        var q4 = '時鐘在「' + hr + ' 時整」的時候，時針和分針所夾的較小角度是幾度？';
        var opts4 = buildNumericOptions(deg, [deg + 30, Math.max(15, deg - 30), hr * 15, 360 - deg], function (v) { return v + '°'; }, { minVal: 15, step: 15 });
        return makeQuestion(unit, q4, opts4,
          '鐘面一圈 360° 分成 12 大格，每大格 30°。' + hr + ' 時整相差 ' + minStep + ' 大格，' + minStep + ' × 30° = ' + deg + '°。',
          '鐘面上每 1 大格是 360° ÷ 12 = 30°。');
      }
    },

    'math-g4-u5': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // m² <-> cm² conversion
        var toCm = randInt(0, 1) === 1;
        var m2 = randInt(2, 18);
        if (toCm) {
          var ans = m2 * 10000;
          var q = m2 + ' 平方公尺等於幾平方公分？';
          var opts = buildNumericOptions(ans, [m2 * 100, m2 * 1000, m2 * 100000, (m2 + 1) * 10000], function (v) { return v + ' 平方公分'; }, { minVal: 100, step: 10000 });
          return makeQuestion(unit, q, opts,
            '1 平方公尺 = 100 公分 × 100 公分 = 10000 平方公分，所以 ' + m2 + ' 平方公尺 = ' + ans + ' 平方公分。',
            '1 平方公尺等於 10000 平方公分（有 4 個 0）！');
        } else {
          var cm2 = m2 * 10000;
          var q1b = cm2 + ' 平方公分等於幾平方公尺？';
          var opts1b = buildNumericOptions(m2, [m2 * 10, m2 * 100, m2 + 10, Math.max(1, m2 - 1)], function (v) { return v + ' 平方公尺'; }, { minVal: 1, step: 1 });
          return makeQuestion(unit, q1b, opts1b,
            '10000 平方公分 = 1 平方公尺，' + cm2 + ' ÷ 10000 = ' + m2 + ' 平方公尺。',
            '把平方公分除以 10000 就能換成平方公尺。');
        }
      } else if (t === 1) {
        // Hollow frame (outer - inner)
        var ol = randInt(12, 24);
        var ow = randInt(10, 18);
        var il = randInt(4, ol - 4);
        var iw = randInt(3, ow - 4);
        var ans2 = ol * ow - il * iw;
        var q2 = '在一塊長 ' + ol + ' 公尺、寬 ' + ow + ' 公尺的長方形草地中間，挖一個長 ' + il + ' 公尺、寬 ' + iw + ' 公尺的長方形水池，剩下的草地面積是幾平方公尺？';
        var opts2 = buildNumericOptions(ans2, [ol * ow + il * iw, ol * ow, (ol - il) * (ow - iw), ans2 + 10], function (v) { return v + ' 平方公尺'; }, { minVal: 1, step: 4 });
        return makeQuestion(unit, q2, opts2,
          '大長方形面積 ' + ol + ' × ' + ow + ' = ' + (ol * ow) + '，減去水池面積 ' + il + ' × ' + iw + ' = ' + (il * iw) + '，剩下 ' + ans2 + ' 平方公尺。',
          '用「大長方形面積 − 裡面水池面積」來計算。');
      } else if (t === 2) {
        // L-shape composite area (sum of two non-overlapping rectangles)
        var a1 = randInt(5, 12);
        var b1 = randInt(4, 10);
        var a2 = randInt(4, 11);
        var b2 = randInt(3, 9);
        var area3 = a1 * b1 + a2 * b2;
        var q3 = '一個 L 形積木可以剛好切割成兩個不重疊的長方形：左邊長 ' + a1 + ' 公分、寬 ' + b1 + ' 公分；右邊長 ' + a2 + ' 公分、寬 ' + b2 + ' 公分。整個 L 形的面積是幾平方公分？';
        var opts3 = buildNumericOptions(area3, [Math.abs(a1 * b1 - a2 * b2), (a1 + a2) * (b1 + b2), area3 + 10, area3 - 6], function (v) { return v + ' 平方公分'; }, { minVal: 1, step: 2 });
        return makeQuestion(unit, q3, opts3,
          '分別算出面積再相加：' + a1 + ' × ' + b1 + ' + ' + a2 + ' × ' + b2 + ' = ' + (a1 * b1) + ' + ' + (a2 * b2) + ' = ' + area3 + ' 平方公分。',
          '分別算出兩個長方形的面積，再加起來。');
      } else {
        // Area from perimeter and length
        var l4 = randInt(8, 20);
        var w4 = randInt(4, l4 - 2);
        var peri4 = 2 * (l4 + w4);
        var area4 = l4 * w4;
        var q4 = '一個長方形花圃的周長是 ' + peri4 + ' 公尺，已知長是 ' + l4 + ' 公尺，這個花圃的面積是幾平方公尺？';
        var opts4 = buildNumericOptions(area4, [(peri4 - l4) * l4, peri4 * l4, l4 * (w4 + 2), area4 + l4], function (v) { return v + ' 平方公尺'; }, { minVal: 1, step: 4 });
        return makeQuestion(unit, q4, opts4,
          '先求寬：' + peri4 + ' ÷ 2 − ' + l4 + ' = ' + w4 + ' 公尺；再求面積：' + l4 + ' × ' + w4 + ' = ' + area4 + ' 平方公尺。',
          '先用「周長 ÷ 2 − 長」算出寬，再算面積。');
      }
    },

    'math-g4-u6': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // km & m conversion
        var km = randInt(2, 12);
        var m = pick([35, 80, 150, 240, 305, 480, 620, 750, 908]);
        var ans = km * 1000 + m;
        var q = '這條登山步道全長 ' + km + ' 公里 ' + m + ' 公尺，也就是幾公尺？';
        var opts = buildNumericOptions(ans, [km * 100 + m, ans + 100, ans - 100, km * 1000 + m * 10], function (v) { return v + ' 公尺'; }, { minVal: 100, step: 50 });
        return makeQuestion(unit, q, opts,
          '1 公里 = 1000 公尺，' + km + ' × 1000 + ' + m + ' = ' + ans + ' 公尺。',
          '1 公里 = 1000 公尺，注意百位需不需要補 0。');
      } else if (t === 1) {
        // Round to nearest thousand or hundred
        var toThousand = randInt(0, 1) === 1;
        if (toThousand) {
          var n = randInt(12, 88) * 1000 + randInt(1, 9) * 100 + randInt(11, 89);
          var ans2a = Math.round(n / 1000) * 1000;
          var q2a = '用「四捨五入法」將 ' + n + ' 取概數到「千位」，結果是多少？';
          var opts2a = buildNumericOptions(ans2a, [ans2a + 1000, ans2a - 1000, Math.floor(n / 1000) * 1000, Math.round(n / 100) * 100], function (v) { return String(v); }, { minVal: 1000, step: 1000 });
          return makeQuestion(unit, q2a, opts2a,
            '取概數到千位要看百位數字（' + Math.floor((n % 1000) / 100) + '），依四捨五入法得到 ' + ans2a + '。',
            '取到千位要觀察「百位」數字是 0~4 還是 5~9。');
        } else {
          var n2 = randInt(21, 89) * 100 + randInt(1, 9) * 10 + randInt(1, 9);
          var ans2b = Math.round(n2 / 100) * 100;
          var q2b = '用「四捨五入法」將 ' + n2 + ' 取概數到「百位」，結果是多少？';
          var opts2b = buildNumericOptions(ans2b, [ans2b + 100, ans2b - 100, Math.floor(n2 / 100) * 100, ans2b + 200], function (v) { return String(v); }, { minVal: 100, step: 100 });
          return makeQuestion(unit, q2b, opts2b,
            '取概數到百位要看十位數字（' + Math.floor((n2 % 100) / 10) + '），依四捨五入法得到 ' + ans2b + '。',
            '取到百位要觀察「十位」數字決定進位或捨去。');
        }
      } else if (t === 2) {
        // Round up (無條件進入法) vs round down (無條件捨去法)
        var isUp = randInt(0, 1) === 1;
        var price = randInt(12, 48) * 100 + randInt(15, 89);
        if (isUp) {
          var ans3a = Math.ceil(price / 100) * 100;
          var q3a = '一件外套售價 ' + price + ' 元，如果全部都用「百元鈔票」付錢，最少要付幾元才夠？';
          var opts3a = buildNumericOptions(ans3a, [ans3a - 100, ans3a + 100, ans3a + 200, Math.round(price / 10) * 10], function (v) { return v + ' 元'; }, { minVal: 100, step: 100 });
          return makeQuestion(unit, q3a, opts3a,
            '付錢一定要付夠，使用無條件進入法取到百位：' + price + ' → ' + ans3a + ' 元。',
            '想想看，用百元鈔票付錢時少付一點點夠不夠呢？要用無條件進入法！');
        } else {
          var ans3b = Math.floor(price / 100) * 100;
          var q3b = '小敏存錢筒裡有 ' + price + ' 元硬幣，想全部拿去銀行換成「百元鈔票」，最多能換到多少元？';
          var opts3b = buildNumericOptions(ans3b, [ans3b + 100, ans3b - 100, ans3b + 200, Math.round(price / 10) * 10], function (v) { return v + ' 元'; }, { minVal: 100, step: 100 });
          return makeQuestion(unit, q3b, opts3b,
            '不足 100 元無法換成百元鈔票，使用無條件捨去法取到百位：' + price + ' → ' + ans3b + ' 元。',
            '不夠 100 元的零錢不能換成一張百元鈔，使用無條件捨去法。');
        }
      } else {
        // km + m addition
        var km1 = randInt(1, 5);
        var m1 = randInt(55, 88) * 10;
        var km2 = randInt(1, 5);
        var m2 = randInt(45, 85) * 10;
        var totM = (km1 + km2) * 1000 + m1 + m2;
        var fmtKmM = function (v) {
          var k = Math.floor(v / 1000);
          var rem = v % 1000;
          return rem === 0 ? k + ' 公里' : k + ' 公里 ' + rem + ' 公尺';
        };
        var q4 = '小庭從家裡到公園走了 ' + km1 + ' 公里 ' + m1 + ' 公尺，再從公園走到圖書館 ' + km2 + ' 公里 ' + m2 + ' 公尺，一共走了多遠？';
        var opts4 = buildNumericOptions(totM, [totM - 1000, totM + 1000, totM + 100, totM - 100], fmtKmM, { minVal: 1000, step: 100 });
        return makeQuestion(unit, q4, opts4,
          m1 + ' + ' + m2 + ' = ' + (m1 + m2) + ' 公尺（滿 1000 公尺進 1 公里），共走了 ' + fmtKmM(totM) + '。',
          '公尺相加滿 1000 要進位成 1 公里。');
      }
    },

    // -----------------------------------------------------------------------
    // GRADE 5
    // -----------------------------------------------------------------------
    'math-g5-u1': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // Which number is a factor of N?
        var pools = [
          { n: 36, f: [4, 6, 9, 12, 18], nf: [5, 7, 8, 10, 14, 15] },
          { n: 42, f: [3, 6, 7, 14, 21], nf: [4, 5, 8, 9, 12, 16] },
          { n: 48, f: [4, 6, 8, 12, 16, 24], nf: [5, 7, 9, 10, 14, 18] },
          { n: 54, f: [3, 6, 9, 18, 27], nf: [4, 5, 7, 8, 12, 16] },
          { n: 56, f: [4, 7, 8, 14, 28], nf: [3, 6, 9, 12, 16, 18] },
          { n: 60, f: [4, 5, 6, 12, 15, 20], nf: [7, 8, 9, 14, 16, 18] },
          { n: 72, f: [4, 6, 8, 9, 12, 18, 24], nf: [5, 7, 10, 14, 15, 16] },
          { n: 84, f: [4, 6, 7, 12, 14, 21], nf: [5, 8, 9, 10, 15, 16] }
        ];
        var p = pick(pools);
        var ans = pick(p.f);
        var wrongs = shuffle(p.nf).slice(0, 3);
        var q = '下列哪一個數是 ' + p.n + ' 的因數？';
        var opts = buildNumericOptions(ans, wrongs, function (v) { return String(v); }, { minVal: 2, step: 1 });
        return makeQuestion(unit, q, opts,
          p.n + ' ÷ ' + ans + ' = ' + (p.n / ans) + ' 可以整除，所以 ' + ans + ' 是 ' + p.n + ' 的因數。',
          '能把 ' + p.n + ' 整除的數就是它的因數。');
      } else if (t === 1) {
        // Divisibility by 3 (or 2 & 3 = 6)
        var mode6 = randInt(0, 1) === 1;
        var good, bads = [];
        if (mode6) {
          good = randInt(18, 80) * 6;
          while (bads.length < 3) {
            var cand = randInt(100, 499);
            if (cand % 6 !== 0 && (cand % 2 === 0 || cand % 3 === 0) && bads.indexOf(cand) === -1) {
              bads.push(cand);
            }
          }
          var q2a = '下列哪一個數「同時是 2 和 3 的倍數」？';
          var opts2a = buildNumericOptions(good, bads, function (v) { return String(v); }, { minVal: 10, step: 1 });
          return makeQuestion(unit, q2a, opts2a,
            good + ' 是偶數（2 的倍數），且各位數字和是 3 的倍數，所以同時是 2 和 3 的倍數。',
            '同時是 2 和 3 的倍數：個位要是偶數，且各位數字相加是 3 的倍數。');
        } else {
          good = randInt(40, 290) * 3;
          while (bads.length < 3) {
            var c3 = randInt(120, 899);
            if (c3 % 3 !== 0 && bads.indexOf(c3) === -1) bads.push(c3);
          }
          var q2b = '下列哪一個數是「3 的倍數」？';
          var opts2b = buildNumericOptions(good, bads, function (v) { return String(v); }, { minVal: 10, step: 1 });
          var digits = String(good).split('').map(Number);
          var dSum = digits.reduce(function (acc, v) { return acc + v; }, 0);
          return makeQuestion(unit, q2b, opts2b,
            good + ' 的各位數字和 = ' + digits.join(' + ') + ' = ' + dSum + '，是 3 的倍數，所以 ' + good + ' 是 3 的倍數。',
            '把每個選項的各位數字加起來，看哪一個和是 3 的倍數。');
        }
      } else if (t === 2) {
        // Identify prime number
        var primes = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73];
        var trickyComposites = [9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 87, 91];
        var ansP = pick(primes);
        var comp3 = shuffle(trickyComposites).slice(0, 3);
        var q3 = '下列哪一個數是「質數」？';
        var opts3 = buildNumericOptions(ansP, comp3, function (v) { return String(v); }, { minVal: 2, step: 2 });
        return makeQuestion(unit, q3, opts3,
          ansP + ' 除了 1 和 ' + ansP + ' 以外沒有其他因數，因此是質數；其餘選項都是合數。',
          '質數只有 1 和自己兩個因數，小心 21、39、51、57 等奇數其實都是 3 的倍數喔！');
      } else {
        // Count factors of a small composite number
        var cases = [
          { n: 12, count: 6, list: '1, 2, 3, 4, 6, 12' },
          { n: 16, count: 5, list: '1, 2, 4, 8, 16' },
          { n: 18, count: 6, list: '1, 2, 3, 6, 9, 18' },
          { n: 20, count: 6, list: '1, 2, 4, 5, 10, 20' },
          { n: 24, count: 8, list: '1, 2, 3, 4, 6, 8, 12, 24' },
          { n: 28, count: 6, list: '1, 2, 4, 7, 14, 28' },
          { n: 30, count: 8, list: '1, 2, 3, 5, 6, 10, 15, 30' },
          { n: 32, count: 6, list: '1, 2, 4, 8, 16, 32' },
          { n: 36, count: 9, list: '1, 2, 3, 4, 6, 9, 12, 18, 36' }
        ];
        var c = pick(cases);
        var q4 = '整數 ' + c.n + ' 總共有幾個因數？';
        var opts4 = buildNumericOptions(c.count, [c.count - 1, c.count + 1, c.count - 2, c.count + 2], function (v) { return v + ' 個'; }, { minVal: 2, step: 1 });
        return makeQuestion(unit, q4, opts4,
          c.n + ' 的因數有：' + c.list + '，共有 ' + c.count + ' 個。',
          '從 1 開始成對找出所有乘起來等於 ' + c.n + ' 的因數，不要漏掉 1 和本身。');
      }
    },

    'math-g5-u2': function (unit) {
      var t = randInt(0, 3);
      var pairs = [
        [2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [3, 8], [4, 6], [6, 8], [5, 6], [4, 10], [6, 9], [3, 7]
      ];
      if (t === 0) {
        // Unlike fraction addition, sum < 1
        var d1, d2, a, b, num, den;
        for (var i = 0; i < 60; i++) {
          var pr = pick(pairs);
          d1 = pr[0]; d2 = pr[1];
          a = randInt(1, d1 - 1);
          b = randInt(1, d2 - 1);
          if (gcd(a, d1) !== 1 || gcd(b, d2) !== 1) continue;
          den = lcm(d1, d2);
          num = a * (den / d1) + b * (den / d2);
          if (num < den) break;
        }
        var ansStr = fmtFrac(num, den);
        var wrongDirect = fmtFrac(a + b, d1 + d2);
        var cands = [
          wrongDirect,
          fmtFrac(num + 1, den),
          fmtFrac(Math.max(1, num - 1), den),
          fmtFrac(num + 2, den)
        ];
        var opts = buildOptions(ansStr, cands, function (k) { return (num + k) + '/' + (den + 1); });
        var q = '計算並化為最簡分數：' + a + '/' + d1 + ' + ' + b + '/' + d2 + ' = ？';
        return makeQuestion(unit, q, opts,
          '通分成分母 ' + den + '：' + (a * (den / d1)) + '/' + den + ' + ' + (b * (den / d2)) + '/' + den + ' = ' + num + '/' + den + (num / gcd(num, den) !== num ? ' = ' + ansStr : '') + '。',
          '先找 ' + d1 + ' 和 ' + d2 + ' 的最小公倍數 ' + den + ' 來通分！');
      } else if (t === 1) {
        // Unlike fraction subtraction (> 0)
        var d1b, d2b, ab, bb, numb, denb;
        for (var j = 0; j < 60; j++) {
          var pr2 = pick(pairs);
          d1b = pr2[0]; d2b = pr2[1];
          ab = randInt(1, d1b - 1);
          bb = randInt(1, d2b - 1);
          if (gcd(ab, d1b) !== 1 || gcd(bb, d2b) !== 1) continue;
          denb = lcm(d1b, d2b);
          var left = ab * (denb / d1b);
          var right = bb * (denb / d2b);
          if (left === right) continue;
          if (left < right) {
            var td = d1b; d1b = d2b; d2b = td;
            var ta = ab; ab = bb; bb = ta;
            var tl = left; left = right; right = tl;
          }
          numb = left - right;
          break;
        }
        var ansStr2 = fmtFrac(numb, denb);
        var cands2 = [
          fmtFrac(numb + 1, denb),
          fmtFrac(Math.max(1, numb - 1), denb),
          fmtFrac(numb + 2, denb),
          fmtFrac(ab * (denb / d1b) + bb * (denb / d2b), denb)
        ];
        var opts2 = buildOptions(ansStr2, cands2, function (k) { return (numb + k) + '/' + (denb + 1); });
        var q2 = '計算並化為最簡分數：' + ab + '/' + d1b + ' − ' + bb + '/' + d2b + ' = ？';
        return makeQuestion(unit, q2, opts2,
          '通分成分母 ' + denb + '：' + (ab * (denb / d1b)) + '/' + denb + ' − ' + (bb * (denb / d2b)) + '/' + denb + ' = ' + numb + '/' + denb + (gcd(numb, denb) > 1 ? ' = ' + ansStr2 : '') + '。',
          '先通分讓分母相同再相減，最後記得約分。');
      } else if (t === 2) {
        // Sum > 1, expressed as mixed fraction
        var d1c, d2c, ac, bc, numc, denc;
        for (var k = 0; k < 60; k++) {
          var pr3 = pick([[3, 4], [4, 5], [3, 5], [5, 6], [3, 8], [4, 6]]);
          d1c = pr3[0]; d2c = pr3[1];
          ac = randInt(Math.ceil(d1c / 2), d1c - 1);
          bc = randInt(Math.ceil(d2c / 2), d2c - 1);
          if (gcd(ac, d1c) !== 1 || gcd(bc, d2c) !== 1) continue;
          denc = lcm(d1c, d2c);
          numc = ac * (denc / d1c) + bc * (denc / d2c);
          if (numc > denc && numc % denc !== 0) break;
        }
        var ansStr3 = fmtMixed(numc, denc);
        var cands3 = [
          fmtMixed(numc + 1, denc),
          fmtMixed(numc - 1, denc),
          fmtMixed(numc + 2, denc),
          fmtFrac(numc - denc, denc)
        ];
        var opts3 = buildOptions(ansStr3, cands3, function (m) { return '1又' + m + '/' + (denc + 1); });
        var q3 = '計算並化為最簡帶分數：' + ac + '/' + d1c + ' + ' + bc + '/' + d2c + ' = ？';
        return makeQuestion(unit, q3, opts3,
          '通分得 ' + (ac * (denc / d1c)) + '/' + denc + ' + ' + (bc * (denc / d2c)) + '/' + denc + ' = ' + numc + '/' + denc + ' = ' + ansStr3 + '。',
          '先通分相加，超過 1 的假分數要化成帶分數。');
      } else {
        // Compare 4 unlike fractions
        var sets = [
          [{ n: 2, d: 3 }, { n: 3, d: 4 }, { n: 5, d: 8 }, { n: 7, d: 12 }],
          [{ n: 3, d: 5 }, { n: 2, d: 3 }, { n: 7, d: 10 }, { n: 5, d: 12 }],
          [{ n: 5, d: 6 }, { n: 4, d: 5 }, { n: 3, d: 4 }, { n: 7, d: 9 }],
          [{ n: 1, d: 2 }, { n: 4, d: 7 }, { n: 5, d: 9 }, { n: 3, d: 8 }],
          [{ n: 5, d: 7 }, { n: 3, d: 4 }, { n: 2, d: 3 }, { n: 7, d: 10 }]
        ];
        var chosen = pick(sets);
        var findMax = randInt(0, 1) === 1;
        var sorted = chosen.slice().sort(function (x, y) { return (x.n / x.d) - (y.n / y.d); });
        var target = findMax ? sorted[sorted.length - 1] : sorted[0];
        var ansStr4 = target.n + '/' + target.d;
        var q4 = '比較下面四個分數，哪一個分數「' + (findMax ? '最大' : '最小') + '」？';
        var opts4 = buildOptions(ansStr4, chosen.map(function (f) { return f.n + '/' + f.d; }), function (m) { return m + '/13'; });
        return makeQuestion(unit, q4, opts4,
          '透過通分比較可知，四個分數中' + (findMax ? '最大' : '最小') + '的是 ' + ansStr4 + '。',
          '可以兩兩通分，或是和 1/2、1 比較距離來判斷大小。');
      }
    },

    'math-g5-u3': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // Decimal × integer
        var a100 = randInt(12, 89) * 5; // 2dp or 1dp
        if (a100 % 10 === 0) a100 += 4;
        var b = randInt(3, 12);
        var prod100 = a100 * b;
        var aStr = fmtDec(a100 / 100, 2);
        var ansStr = fmtDec(prod100 / 100, 2);
        var q = '一瓶鮮奶有 ' + aStr + ' 公升，買 ' + b + ' 瓶共有幾公升？';
        var opts = buildNumericOptions(prod100, [prod100 * 10, Math.round(prod100 / 10), prod100 + a100, Math.max(1, prod100 - a100)], function (v) { return fmtDec(v / 100, 2) + ' 公升'; }, { minVal: 1, step: 10 });
        return makeQuestion(unit, q, opts,
          aStr + ' × ' + b + ' = ' + ansStr + ' 公升。',
          '先當成整數相乘，再依 ' + aStr + ' 的小數位數點上小數點。');
      } else if (t === 1) {
        // Decimal × decimal (1dp × 1dp -> 2dp)
        var x10 = randInt(12, 48);
        if (x10 % 10 === 0) x10 += 3;
        var y10 = randInt(3, 29);
        if (y10 % 10 === 0) y10 += 4;
        var p100 = x10 * y10;
        var xStr = fmtDec(x10 / 10, 1);
        var yStr = fmtDec(y10 / 10, 1);
        var ansStr2 = fmtDec(p100 / 100, 2);
        var q2 = '計算：' + xStr + ' × ' + yStr + ' = ？';
        var opts2 = buildNumericOptions(p100, [p100 * 10, Math.round(p100 / 10), p100 + 10, Math.max(1, p100 - 10)], function (v) { return fmtDec(v / 100, 2); }, { minVal: 1, step: 5 });
        return makeQuestion(unit, q2, opts2,
          x10 + ' × ' + y10 + ' = ' + p100 + '，兩數各有 1 位小數共 2 位小數，所以答案是 ' + ansStr2 + '。',
          '小數點位置要看被乘數和乘數的小數位數「總和」！');
      } else if (t === 2) {
        // Decimal ÷ integer (exact)
        var d = pick([3, 4, 5, 6, 8, 9, 12]);
        var q100 = randInt(12, 85) * 5;
        if (q100 % 10 === 0) q100 += 5;
        var div100 = q100 * d;
        var divStr = fmtDec(div100 / 100, 2);
        var ansStr3 = fmtDec(q100 / 100, 2);
        var q3 = '把 ' + divStr + ' 公尺長的繩子平分成 ' + d + ' 段，每段長幾公尺？';
        var opts3 = buildNumericOptions(q100, [q100 * 10, Math.round(q100 / 10), q100 + 50, Math.max(5, q100 - 50)], function (v) { return fmtDec(v / 100, 2) + ' 公尺'; }, { minVal: 1, step: 5 });
        return makeQuestion(unit, q3, opts3,
          divStr + ' ÷ ' + d + ' = ' + ansStr3 + ' 公尺。',
          '商的小數點要和被除數的小數點對齊。');
      } else {
        // Decimal ÷ decimal (exact)
        var d10 = pick([2, 3, 4, 5, 6, 8, 12, 15]);
        var q10 = randInt(12, 45);
        if (q10 % 10 === 0) q10 += 5;
        var div100b = d10 * q10;
        var divStr4 = fmtDec(div100b / 100, 2);
        var dStr4 = fmtDec(d10 / 10, 1);
        var ansStr4 = fmtDec(q10 / 10, 1);
        var q4 = '計算：' + divStr4 + ' ÷ ' + dStr4 + ' = ？';
        var opts4 = buildNumericOptions(q10, [q10 * 10, Math.round(q10 / 10), q10 + 5, Math.max(1, q10 - 5)], function (v) { return fmtDec(v / 10, 1); }, { minVal: 1, step: 2 });
        return makeQuestion(unit, q4, opts4,
          '除數與被除數同乘以 10：' + fmtDec(div100b / 10, 1) + ' ÷ ' + d10 + ' = ' + ansStr4 + '。',
          '先把除數和被除數的小數點同時往右移 1 位，讓除數變整數！');
      }
    },

    'math-g5-u4': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // Parallelogram area (with distractor slant side)
        var base = randInt(7, 20);
        var height = randInt(4, 14);
        var slant = height + randInt(2, 5);
        var area = base * height;
        var q = '一個平行四邊形的底是 ' + base + ' 公分、高是 ' + height + ' 公分、斜邊長 ' + slant + ' 公分，它的面積是幾平方公分？';
        var opts = buildNumericOptions(area, [base * slant, Math.round(area / 2), 2 * (base + slant), area + base], function (v) { return v + ' 平方公分'; }, { minVal: 1, step: 4 });
        return makeQuestion(unit, q, opts,
          '平行四邊形面積 = 底 × 高 = ' + base + ' × ' + height + ' = ' + area + ' 平方公分（斜邊不參與面積計算）。',
          '算平行四邊形面積要用「垂直的高」，不要用到斜邊喔！');
      } else if (t === 1) {
        // Triangle area
        var base2 = randInt(3, 12) * 2; // even
        var height2 = randInt(5, 17);
        var area2 = (base2 * height2) / 2;
        var q2 = '一個三角形的底是 ' + base2 + ' 公分、高是 ' + height2 + ' 公分，它的面積是幾平方公分？';
        var opts2 = buildNumericOptions(area2, [base2 * height2, area2 + base2, Math.max(1, area2 - height2), base2 + height2], function (v) { return v + ' 平方公分'; }, { minVal: 1, step: 2 });
        return makeQuestion(unit, q2, opts2,
          '三角形面積 = 底 × 高 ÷ 2 = ' + base2 + ' × ' + height2 + ' ÷ 2 = ' + area2 + ' 平方公分。',
          '三角形面積記得最後要「除以 2」！');
      } else if (t === 2) {
        // Trapezoid area
        var top = randInt(4, 14);
        var bot = top + randInt(4, 14);
        var h3 = (top + bot) % 2 === 0 ? randInt(4, 13) : randInt(2, 7) * 2;
        var area3 = ((top + bot) * h3) / 2;
        var q3 = '一個梯形的上底是 ' + top + ' 公分、下底是 ' + bot + ' 公分、高是 ' + h3 + ' 公分，它的面積是幾平方公分？';
        var opts3 = buildNumericOptions(area3, [(top + bot) * h3, top * bot, area3 + h3, Math.max(1, area3 - h3)], function (v) { return v + ' 平方公分'; }, { minVal: 1, step: 4 });
        return makeQuestion(unit, q3, opts3,
          '梯形面積 = (上底 + 下底) × 高 ÷ 2 = (' + top + ' + ' + bot + ') × ' + h3 + ' ÷ 2 = ' + area3 + ' 平方公分。',
          '先算「上底 + 下底」，乘以高之後再除以 2。');
      } else {
        // Find height of triangle given area and base
        var base4 = randInt(3, 12) * 2;
        var h4 = randInt(5, 18);
        var area4 = (base4 * h4) / 2;
        var q4 = '已知一個三角形的面積是 ' + area4 + ' 平方公分，底是 ' + base4 + ' 公分，它的高是幾公分？';
        var opts4 = buildNumericOptions(h4, [Math.max(1, Math.round(h4 / 2)), h4 * 2, h4 + 2, Math.max(1, h4 - 2)], function (v) { return v + ' 公分'; }, { minVal: 1, step: 1 });
        return makeQuestion(unit, q4, opts4,
          '由「底 × 高 ÷ 2 = 面積」反推：高 = 面積 × 2 ÷ 底 = ' + area4 + ' × 2 ÷ ' + base4 + ' = ' + h4 + ' 公分。',
          '三角形反求高時，別忘了先把面積乘以 2 再除以底！');
      }
    },

    'math-g5-u5': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // Cuboid volume
        var l = randInt(5, 14);
        var w = randInt(3, 9);
        var h = randInt(2, 8);
        var vol = l * w * h;
        var q = '一個長方體積木長 ' + l + ' 公分、寬 ' + w + ' 公分、高 ' + h + ' 公分，它的體積是幾立方公分？';
        var opts = buildNumericOptions(vol, [2 * (l * w + w * h + l * h), l * w + h, vol + l * w, Math.max(1, vol - w * h)], function (v) { return v + ' 立方公分'; }, { minVal: 1, step: 6 });
        return makeQuestion(unit, q, opts,
          '長方體體積 = 長 × 寬 × 高 = ' + l + ' × ' + w + ' × ' + h + ' = ' + vol + ' 立方公分。',
          '把長、寬、高三個數相乘就是體積。');
      } else if (t === 1) {
        // Cuboid surface area
        var l2 = randInt(4, 10);
        var w2 = randInt(3, 8);
        var h2 = randInt(2, 7);
        var halfSA = l2 * w2 + w2 * h2 + l2 * h2;
        var sa = 2 * halfSA;
        var q2 = '一個長方體紙盒長 ' + l2 + ' 公分、寬 ' + w2 + ' 公分、高 ' + h2 + ' 公分，它的表面積是幾平方公分？';
        var opts2 = buildNumericOptions(sa, [halfSA, l2 * w2 * h2, sa + 10, Math.max(6, sa - 10)], function (v) { return v + ' 平方公分'; }, { minVal: 6, step: 4 });
        return makeQuestion(unit, q2, opts2,
          '長方體表面積 = (' + l2 + '×' + w2 + ' + ' + w2 + '×' + h2 + ' + ' + l2 + '×' + h2 + ') × 2 = ' + halfSA + ' × 2 = ' + sa + ' 平方公分。',
          '長方體有 6 個面（上下、前後、左右各一對），記得總和要乘以 2！');
      } else if (t === 2) {
        // Cube volume or surface area
        var s = randInt(3, 10);
        var askSA = randInt(0, 1) === 1;
        if (askSA) {
          var sa3 = 6 * s * s;
          var q3a = '一個邊長 ' + s + ' 公分的正方體魔術方塊，它的表面積是幾平方公分？';
          var opts3a = buildNumericOptions(sa3, [s * s * s, 4 * s * s, s * s, sa3 + s * s], function (v) { return v + ' 平方公分'; }, { minVal: 6, step: 6 });
          return makeQuestion(unit, q3a, opts3a,
            '正方體有 6 個正方形面：' + s + ' × ' + s + ' × 6 = ' + sa3 + ' 平方公分。',
            '先算一個正方形面的面積，再乘以 6 個面。');
        } else {
          var vol3 = s * s * s;
          var q3b = '一個邊長 ' + s + ' 公分的正方體木塊，它的體積是幾立方公分？';
          var opts3b = buildNumericOptions(vol3, [6 * s * s, s * s, 12 * s, vol3 + s * s], function (v) { return v + ' 立方公分'; }, { minVal: 1, step: 8 });
          return makeQuestion(unit, q3b, opts3b,
            '正方體體積 = ' + s + ' × ' + s + ' × ' + s + ' = ' + vol3 + ' 立方公分。',
            '正方體體積是「邊長 × 邊長 × 邊長」。');
        }
      } else {
        // Capacity in liters from inner dimensions (cm)
        var l4 = pick([20, 25, 30, 40, 50]);
        var w4 = pick([10, 20, 25]);
        var h4 = pick([10, 12, 16, 20, 24]);
        var cm3 = l4 * w4 * h4;
        var liters = cm3 / 1000;
        var q4 = '一個長方體魚缸內部量得長 ' + l4 + ' 公分、寬 ' + w4 + ' 公分、高 ' + h4 + ' 公分，裝滿水時可以裝幾公升的水？';
        var opts4 = buildNumericOptions(liters, [liters * 10, liters * 100, liters + 2, Math.max(1, liters - 2)], function (v) { return fmtDec(v, 2) + ' 公升'; }, { minVal: 1, step: 1 });
        return makeQuestion(unit, q4, opts4,
          '容積 = ' + l4 + ' × ' + w4 + ' × ' + h4 + ' = ' + cm3 + ' 立方公分；因為 1000 立方公分 = 1 公升，所以可裝 ' + fmtDec(liters, 2) + ' 公升。',
          '先算出內部體積（立方公分），再除以 1000 換成公升。');
      }
    },

    'math-g5-u6': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // Fraction to percentage
        var den = pick([4, 5, 10, 20, 25, 50]);
        var num = randInt(1, den - 1);
        while (gcd(num, den) !== 1 && den > 5) {
          num = randInt(1, den - 1);
        }
        var pct = (num * 100) / den;
        var q = '把分數 ' + num + '/' + den + ' 換成百分率是多少？';
        var opts = buildNumericOptions(pct, [pct + 5, Math.max(1, pct - 5), pct + 10, num * 10], function (v) { return fmtDec(v, 1) + '%'; }, { minVal: 1, step: 2 });
        return makeQuestion(unit, q, opts,
          num + '/' + den + ' = ' + (num * (100 / den)) + '/100 = ' + pct + '%。',
          '把分母擴分成 100，分子就是百分率！');
      } else if (t === 1) {
        // Percentage of total
        var pct2 = pick([15, 20, 25, 30, 35, 40, 45, 60, 75, 80]);
        var mult = pct2 % 5 === 0 ? (pct2 % 25 === 0 ? 4 : 20) : 100;
        var total = mult * randInt(2, 12);
        var part = (total * pct2) / 100;
        var q2 = '國小五年級共有 ' + total + ' 位學生，其中參加社團的人數占 ' + pct2 + '%，參加社團的有幾位學生？';
        var opts2 = buildNumericOptions(part, [total - part, part + 5, Math.max(1, part - 5), part + 10], function (v) { return v + ' 位'; }, { minVal: 1, step: 2 });
        return makeQuestion(unit, q2, opts2,
          total + ' × ' + pct2 + '% = ' + total + ' × ' + fmtDec(pct2 / 100, 2) + ' = ' + part + ' 位。',
          '部分量 = 全部量 × 百分率。');
      } else if (t === 2) {
        // Taiwan discount (打折 or % off)
        var useOff = randInt(0, 1) === 1;
        var price = randInt(4, 25) * 100;
        if (useOff) {
          var off = pick([15, 20, 25, 30, 40]);
          var pay = (price * (100 - off)) / 100;
          var q3a = '一個原價 ' + price + ' 元的書包特價「' + off + '% off」，買這個書包要付幾元？';
          var opts3a = buildNumericOptions(pay, [(price * off) / 100, price - off, pay + 100, Math.max(10, pay - 100)], function (v) { return v + ' 元'; }, { minVal: 10, step: 50 });
          return makeQuestion(unit, q3a, opts3a,
            off + '% off 表示折扣 ' + off + '%，實付 ' + (100 - off) + '%：' + price + ' × ' + (100 - off) + '% = ' + pay + ' 元。',
            '「' + off + '% off」是指便宜 ' + off + '%，要付原價的 ' + (100 - off) + '% 喔！');
        } else {
          var fold = pick([
            { label: '8 折', pct: 80 },
            { label: '7 折', pct: 70 },
            { label: '6 折', pct: 60 },
            { label: '75 折', pct: 75 },
            { label: '85 折', pct: 85 },
            { label: '9 折', pct: 90 }
          ]);
          var pay2 = (price * fold.pct) / 100;
          var q3b = '一雙原價 ' + price + ' 元的運動鞋打「' + fold.label + '」，特價是幾元？';
          var opts3b = buildNumericOptions(pay2, [price - pay2, pay2 + 100, Math.max(10, pay2 - 100), pay2 + 50], function (v) { return v + ' 元'; }, { minVal: 10, step: 50 });
          return makeQuestion(unit, q3b, opts3b,
            '打 ' + fold.label + ' 就是原價的 ' + fold.pct + '%：' + price + ' × ' + fold.pct + '% = ' + pay2 + ' 元。',
            '打 ' + fold.label + ' 代表乘以 ' + fold.pct + '%。');
        }
      } else {
        // Shooting accuracy / rate
        var total4 = pick([20, 25, 40, 50]);
        var step4 = total4 === 40 ? 2 : 1;
        var hit = randInt(Math.floor(total4 * 0.3 / step4), Math.floor(total4 * 0.9 / step4)) * step4;
        var rate = (hit * 100) / total4;
        var q4 = '阿凱練投籃共投了 ' + total4 + ' 球，進了 ' + hit + ' 球，他的進球率是多少？';
        var opts4 = buildNumericOptions(rate, [100 - rate, rate + 5, Math.max(1, rate - 5), hit], function (v) { return fmtDec(v, 1) + '%'; }, { minVal: 1, step: 2 });
        return makeQuestion(unit, q4, opts4,
          '進球率 = 進球數 ÷ 總投球數 = ' + hit + ' ÷ ' + total4 + ' = ' + fmtDec(rate / 100, 2) + ' = ' + rate + '%。',
          '用「進球數 ÷ 總球數」再乘以 100%。');
      }
    },

    // -----------------------------------------------------------------------
    // GRADE 6
    // -----------------------------------------------------------------------
    'math-g6-u1': function (unit) {
      var t = randInt(0, 3);
      var coprimes = [[2, 3], [2, 5], [3, 4], [3, 5], [3, 7], [4, 5], [4, 7], [5, 6], [5, 7], [2, 7]];
      if (t === 0) {
        // Direct GCD
        var g = randInt(4, 15);
        var cp = pick(coprimes);
        var a = g * cp[0];
        var b = g * cp[1];
        var q = a + ' 和 ' + b + ' 的最大公因數是多少？';
        var opts = buildNumericOptions(g, [g * 2, Math.max(1, Math.floor(g / 2)), g + 2, lcm(a, b)], function (v) { return String(v); }, { minVal: 1, step: 1 });
        return makeQuestion(unit, q, opts,
          a + ' = ' + g + ' × ' + cp[0] + '，' + b + ' = ' + g + ' × ' + cp[1] + '，且 ' + cp[0] + ' 與 ' + cp[1] + ' 互質，所以最大公因數是 ' + g + '。',
          '用短除法把 ' + a + ' 和 ' + b + ' 的共同因數都找出來相乘。');
      } else if (t === 1) {
        // Direct LCM
        var g2 = randInt(2, 9);
        var cp2 = pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7]]);
        var a2 = g2 * cp2[0];
        var b2 = g2 * cp2[1];
        var ansL = lcm(a2, b2);
        var q2 = a2 + ' 和 ' + b2 + ' 的最小公倍數是多少？';
        var opts2 = buildNumericOptions(ansL, [a2 * b2, g2, ansL * 2, ansL + g2], function (v) { return String(v); }, { minVal: 2, step: 6 });
        return makeQuestion(unit, q2, opts2,
          '最大公因數是 ' + g2 + '，最小公倍數 = ' + g2 + ' × ' + cp2[0] + ' × ' + cp2[1] + ' = ' + ansL + '。',
          '用短除法求最小公倍數時，記得把左邊和下面的數全部相乘。');
      } else if (t === 2) {
        // GCD word problem
        var g3 = randInt(6, 16);
        var cp3 = pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 7]]);
        var a3 = g3 * cp3[0];
        var b3 = g3 * cp3[1];
        var q3 = '老師有 ' + a3 + ' 顆糖果和 ' + b3 + ' 塊餅乾，要平分給班上小朋友，且糖果和餅乾都剛好分完，最多可以分給幾位小朋友？';
        var opts3 = buildNumericOptions(g3, [g3 * 2, Math.max(1, g3 - 2), g3 + 4, cp3[0] + cp3[1]], function (v) { return v + ' 位'; }, { minVal: 1, step: 1 });
        return makeQuestion(unit, q3, opts3,
          '求最多分給幾位即求 ' + a3 + ' 和 ' + b3 + ' 的最大公因數，答案是 ' + g3 + ' 位。',
          '把兩樣東西剛好平分且找「最多幾位」，要用最大公因數！');
      } else {
        // LCM word problem (bus schedule)
        var pairs4 = [[6, 8], [6, 9], [8, 12], [9, 12], [10, 15], [12, 15], [12, 18], [15, 20], [14, 21], [16, 24]];
        var pr4 = pick(pairs4);
        var ans4 = lcm(pr4[0], pr4[1]);
        var q4 = '紅線公車每 ' + pr4[0] + ' 分鐘發車一次，藍線公車每 ' + pr4[1] + ' 分鐘發車一次。兩車早上 8:00 同時發車後，最少再過幾分鐘會再次同時發車？';
        var opts4 = buildNumericOptions(ans4, [pr4[0] * pr4[1], gcd(pr4[0], pr4[1]), ans4 * 2, pr4[0] + pr4[1]], function (v) { return v + ' 分鐘'; }, { minVal: 2, step: 6 });
        return makeQuestion(unit, q4, opts4,
          '求 ' + pr4[0] + ' 和 ' + pr4[1] + ' 的最小公倍數，得到 ' + ans4 + ' 分鐘。',
          '尋找「最少再過多久再次同時發生」，要用最小公倍數！');
      }
    },

    'math-g6-u2': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // Fraction ÷ integer
        var d = pick([3, 4, 5, 6, 7, 8, 9]);
        var n = randInt(1, d - 1);
        while (gcd(n, d) !== 1) n = randInt(1, d - 1);
        var k = randInt(2, 6);
        var ansStr = fmtFrac(n, d * k);
        var cands = [
          fmtFrac(n * k, d),
          fmtFrac(n, d + k),
          fmtFrac(n + 1, d * k),
          fmtFrac(n, d * (k + 1))
        ];
        var opts = buildOptions(ansStr, cands, function (m) { return n + '/' + (d * k + m); });
        var q = '計算並化為最簡分數：' + n + '/' + d + ' ÷ ' + k + ' = ？';
        return makeQuestion(unit, q, opts,
          n + '/' + d + ' ÷ ' + k + ' = ' + n + '/' + d + ' × 1/' + k + ' = ' + ansStr + '。',
          '除以整數 ' + k + ' 等於乘以 1/' + k + '。');
      } else if (t === 1) {
        // Fraction ÷ fraction
        var f1 = pick([[2, 3], [3, 4], [4, 5], [5, 6], [3, 5], [5, 8], [7, 8], [5, 9]]);
        var f2 = pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8]]);
        if (f1[0] === f2[0] && f1[1] === f2[1]) f2 = [2, 7];
        var rn = f1[0] * f2[1];
        var rd = f1[1] * f2[0];
        var ansStr2 = fmtMixed(rn, rd);
        var wrongMult = fmtMixed(f1[0] * f2[0], f1[1] * f2[1]);
        var wrongFlip = fmtMixed(rd, rn);
        var cands2 = [
          wrongMult,
          wrongFlip,
          fmtMixed(rn + 1, rd),
          fmtMixed(Math.max(1, rn - 1), rd)
        ];
        var opts2 = buildOptions(ansStr2, cands2, function (m) { return fmtMixed(rn + m + 1, rd); });
        var q2 = '計算並化為最簡分數（或最簡帶分數）：' + f1[0] + '/' + f1[1] + ' ÷ ' + f2[0] + '/' + f2[1] + ' = ？';
        return makeQuestion(unit, q2, opts2,
          f1[0] + '/' + f1[1] + ' ÷ ' + f2[0] + '/' + f2[1] + ' = ' + f1[0] + '/' + f1[1] + ' × ' + f2[1] + '/' + f2[0] + ' = ' + fmtFrac(rn, rd) + (rn > rd && rn % rd !== 0 ? ' = ' + ansStr2 : '') + '。',
          '除以一個分數，等於乘以這個分數的「倒數」。');
      } else if (t === 2) {
        // Bottling word problem (exact integer cups)
        var cups = randInt(4, 12);
        var cupD = pick([4, 5, 6, 8, 10]);
        var cupN = randInt(1, cupD - 1);
        while (gcd(cupN, cupD) !== 1) cupN = randInt(1, cupD - 1);
        var totN = cups * cupN;
        var totStr = fmtMixed(totN, cupD);
        var q3 = '有 ' + totStr + ' 公升的柳橙汁，每 ' + cupN + '/' + cupD + ' 公升裝滿一杯，剛好可以裝滿幾杯？';
        var opts3 = buildNumericOptions(cups, [cups + 1, Math.max(1, cups - 1), cups + 2, cups * 2], function (v) { return v + ' 杯'; }, { minVal: 1, step: 1 });
        return makeQuestion(unit, q3, opts3,
          totStr + ' ÷ ' + cupN + '/' + cupD + ' = ' + fmtFrac(totN, cupD) + ' × ' + cupD + '/' + cupN + ' = ' + cups + ' 杯。',
          '先將帶分數化成假分數，再乘以倒數 ' + cupD + '/' + cupN + '。');
      } else {
        // Find whole from part (part = (a/b) × whole)
        var b4 = pick([4, 5, 6, 7, 8, 9]);
        var a4 = randInt(2, b4 - 1);
        while (gcd(a4, b4) !== 1) a4 = randInt(2, b4 - 1);
        var unitVal = randInt(3, 12);
        var part4 = a4 * unitVal;
        var whole4 = b4 * unitVal;
        var q4 = '一桶沙拉油用去了全部的 ' + a4 + '/' + b4 + '，剛好用掉 ' + part4 + ' 公升，這桶沙拉油原本有幾公升？';
        var opts4 = buildNumericOptions(whole4, [Math.round(part4 * a4 / b4) || whole4 + 4, whole4 + unitVal, Math.max(1, whole4 - unitVal), whole4 + b4], function (v) { return v + ' 公升'; }, { minVal: 1, step: 2 });
        return makeQuestion(unit, q4, opts4,
          '全部 = ' + part4 + ' ÷ ' + a4 + '/' + b4 + ' = ' + part4 + ' × ' + b4 + '/' + a4 + ' = ' + whole4 + ' 公升。',
          '已知部分量和所占分數，用「部分量 ÷ 分數」求原本的總量。');
      }
    },

    'math-g6-u3': function (unit) {
      var t = randInt(0, 3);
      var baseRatios = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 7], [5, 6], [5, 8], [4, 7]];
      if (t === 0) {
        // Simplify ratio
        var r = pick(baseRatios);
        var k = randInt(3, 12);
        var a = r[0] * k;
        var b = r[1] * k;
        var ansStr = r[0] + ' : ' + r[1];
        var cands = [
          r[1] + ' : ' + r[0],
          (r[0] * 2) + ' : ' + r[1],
          r[0] + ' : ' + (r[1] + 1),
          (r[0] + 1) + ' : ' + r[1]
        ];
        var opts = buildOptions(ansStr, cands, function (m) { return (r[0] + m) + ' : ' + (r[1] + m); });
        var q = '把比 ' + a + ' : ' + b + ' 化為最簡整數比，結果是多少？';
        return makeQuestion(unit, q, opts,
          a + ' 和 ' + b + ' 的最大公因數是 ' + k + '，兩項同除以 ' + k + ' 得到 ' + ansStr + '。',
          '前項和後項同時除以它們的最大公因數。');
      } else if (t === 1) {
        // Ratio value (比值)
        var r2 = pick(baseRatios);
        var k2 = randInt(2, 8);
        var a2 = r2[0] * k2;
        var b2 = r2[1] * k2;
        var ansStr2 = r2[0] + '/' + r2[1];
        var cands2 = [
          r2[1] + '/' + r2[0],
          r2[0] + '/' + (r2[0] + r2[1]),
          r2[1] + '/' + (r2[0] + r2[1]),
          fmtFrac(r2[0] + 1, r2[1])
        ];
        var opts2 = buildOptions(ansStr2, cands2, function (m) { return (r2[0] + m) + '/' + (r2[1] + 1); });
        var q2 = '求 ' + a2 + ' : ' + b2 + ' 的「比值」（以最簡分數表示）：';
        return makeQuestion(unit, q2, opts2,
          '比值 = 前項 ÷ 後項 = ' + a2 + ' ÷ ' + b2 + ' = ' + ansStr2 + '。',
          'a : b 的比值是 a ÷ b（前項除以後項），記得約分。');
      } else if (t === 2) {
        // Direct proportion recipe
        var r3 = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 3], [4, 3]]);
        var k3 = randInt(15, 60) * 5;
        var tea = r3[0] * k3;
        var milk = r3[1] * k3;
        var q3 = '調製鮮奶茶時，紅茶與鮮奶的容量比是 ' + r3[0] + ' : ' + r3[1] + '。現在倒了 ' + tea + ' 毫升紅茶，需要搭配幾毫升鮮奶？';
        var opts3 = buildNumericOptions(milk, [Math.round(tea * r3[0] / r3[1]) || milk + 50, milk + k3, Math.max(10, milk - k3), tea + milk], function (v) { return v + ' 毫升'; }, { minVal: 10, step: 25 });
        return makeQuestion(unit, q3, opts3,
          '每 1 份是 ' + tea + ' ÷ ' + r3[0] + ' = ' + k3 + ' 毫升，鮮奶占 ' + r3[1] + ' 份：' + k3 + ' × ' + r3[1] + ' = ' + milk + ' 毫升。',
          '先算 1 份是多少毫升，再乘以鮮奶所占的份數。');
      } else {
        // Proportional division of total
        var r4 = pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 7], [5, 7]]);
        var unitAmt = randInt(4, 25) * 10;
        var total = (r4[0] + r4[1]) * unitAmt;
        var askFirst = randInt(0, 1) === 1;
        var ans4 = (askFirst ? r4[0] : r4[1]) * unitAmt;
        var other4 = (askFirst ? r4[1] : r4[0]) * unitAmt;
        var who = askFirst ? '哥哥' : '弟弟';
        var q4 = '把 ' + total + ' 元獎金按 ' + r4[0] + ' : ' + r4[1] + ' 分給哥哥和弟弟，' + who + '可以分得幾元？';
        var opts4 = buildNumericOptions(ans4, [other4, Math.round(total / 2), ans4 + unitAmt, Math.max(10, ans4 - unitAmt)], function (v) { return v + ' 元'; }, { minVal: 10, step: 10 });
        return makeQuestion(unit, q4, opts4,
          '總份數 = ' + r4[0] + ' + ' + r4[1] + ' = ' + (r4[0] + r4[1]) + ' 份，每份 ' + total + ' ÷ ' + (r4[0] + r4[1]) + ' = ' + unitAmt + ' 元，' + who + '得 ' + (askFirst ? r4[0] : r4[1]) + ' × ' + unitAmt + ' = ' + ans4 + ' 元。',
          '先將比例的兩項相加求出總份數，再算出每 1 份是多少元。');
      }
    },

    'math-g6-u4': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // Circumference from radius (exact integer hundredths)
        var r = randInt(3, 15);
        var c100 = 2 * r * 314;
        var ansStr = fmtDec(c100 / 100, 2);
        var q = '一個半徑 ' + r + ' 公分的圓，它的圓周長大約是幾公分？（圓周率以 3.14 計算）';
        var opts = buildNumericOptions(c100, [r * 314, r * r * 314, c100 + 314, Math.max(100, c100 - 314)], function (v) { return fmtDec(v / 100, 2) + ' 公分'; }, { minVal: 100, step: 314 });
        return makeQuestion(unit, q, opts,
          '直徑 = ' + r + ' × 2 = ' + (2 * r) + ' 公分，圓周長 = ' + (2 * r) + ' × 3.14 = ' + ansStr + ' 公分。',
          '圓周長 = 直徑 × 3.14，題目給的是半徑，記得先乘以 2！');
      } else if (t === 1) {
        // Circle area from radius or diameter
        var giveDiam = randInt(0, 1) === 1;
        var r2 = randInt(3, 12);
        var area100 = r2 * r2 * 314;
        var ansStr2 = fmtDec(area100 / 100, 2);
        var q2 = giveDiam
          ? '一個「直徑」 ' + (2 * r2) + ' 公分的圓盤，它的面積大約是幾平方公分？（圓周率以 3.14 計算）'
          : '一個半徑 ' + r2 + ' 公分的圓形時鐘，它的面積大約是幾平方公分？（圓周率以 3.14 計算）';
        var opts2 = buildNumericOptions(area100, [2 * r2 * 314, (2 * r2) * (2 * r2) * 314, area100 + 314, Math.max(100, area100 - 314)], function (v) { return fmtDec(v / 100, 2) + ' 平方公分'; }, { minVal: 100, step: 314 });
        return makeQuestion(unit, q2, opts2,
          (giveDiam ? '先算半徑 = ' + (2 * r2) + ' ÷ 2 = ' + r2 + ' 公分；' : '') + '圓面積 = ' + r2 + ' × ' + r2 + ' × 3.14 = ' + ansStr2 + ' 平方公分。',
          '圓面積 = 半徑 × 半徑 × 3.14' + (giveDiam ? '，記得先把直徑除以 2 求半徑！' : '。'));
      } else if (t === 2) {
        // Reverse: find radius or diameter from circumference
        var r3 = randInt(3, 16);
        var d3 = 2 * r3;
        var c100b = d3 * 314;
        var askR = randInt(0, 1) === 1;
        var ans3 = askR ? r3 : d3;
        var q3 = '一個圓形花壇的圓周長大約是 ' + fmtDec(c100b / 100, 2) + ' 公尺，它的「' + (askR ? '半徑' : '直徑') + '」大約是幾公尺？（圓周率以 3.14 計算）';
        var opts3 = buildNumericOptions(ans3, [askR ? d3 : r3, ans3 + 2, Math.max(1, ans3 - 2), ans3 + 4], function (v) { return v + ' 公尺'; }, { minVal: 1, step: 1 });
        return makeQuestion(unit, q3, opts3,
          '直徑 = ' + fmtDec(c100b / 100, 2) + ' ÷ 3.14 = ' + d3 + ' 公尺' + (askR ? '，半徑 = ' + d3 + ' ÷ 2 = ' + r3 + ' 公尺。' : '。'),
          '先把圓周長除以 3.14 求出直徑' + (askR ? '，再除以 2 就是半徑。' : '。'));
      } else {
        // Sector area (90° quarter or 180° semicircle)
        var isQuarter = randInt(0, 1) === 1;
        var r4 = isQuarter ? pick([4, 6, 8, 10, 12]) : pick([4, 6, 8, 10, 12]);
        var frac = isQuarter ? 4 : 2;
        var angle = isQuarter ? 90 : 180;
        var sec100 = (r4 * r4 * 314) / frac;
        var ansStr4 = fmtDec(sec100 / 100, 2);
        var q4 = '一個半徑 ' + r4 + ' 公分、圓心角 ' + angle + '° 的扇形，它的面積大約是幾平方公分？（圓周率以 3.14 計算）';
        var opts4 = buildNumericOptions(sec100, [r4 * r4 * 314, Math.round((r4 * r4 * 314) / (isQuarter ? 2 : 4)), 2 * r4 * 314 / frac, sec100 + 314], function (v) { return fmtDec(v / 100, 2) + ' 平方公分'; }, { minVal: 100, step: 157 });
        return makeQuestion(unit, q4, opts4,
          angle + '° 是整個圓的 1/' + frac + '，扇形面積 = ' + r4 + ' × ' + r4 + ' × 3.14 ÷ ' + frac + ' = ' + ansStr4 + ' 平方公分。',
          '先算整個圓面積，再乘以 ' + angle + '° ÷ 360°（也就是除以 ' + frac + '）。');
      }
    },

    'math-g6-u5': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // Find speed
        var time = randInt(2, 6);
        var speed = randInt(35, 95);
        var dist = speed * time;
        var q = '爸爸開車行駛了 ' + dist + ' 公里，一共花了 ' + time + ' 小時，平均時速是幾公里？';
        var opts = buildNumericOptions(speed, [speed + 5, Math.max(5, speed - 5), speed + 10, dist + time], function (v) { return v + ' 公里/時'; }, { minVal: 5, step: 5 });
        return makeQuestion(unit, q, opts,
          '速率 = 距離 ÷ 時間 = ' + dist + ' ÷ ' + time + ' = ' + speed + ' 公里/時。',
          '時速就是每 1 小時行駛的距離：距離 ÷ 時間。');
      } else if (t === 1) {
        // Find distance
        var spd2 = randInt(55, 140);
        var min2 = randInt(6, 25);
        var dist2 = spd2 * min2;
        var q2 = '小妍走路的分速是 ' + spd2 + ' 公尺，她從家裡走到學校花了 ' + min2 + ' 分鐘，家裡到學校的距離是幾公尺？';
        var opts2 = buildNumericOptions(dist2, [dist2 + spd2, Math.max(10, dist2 - spd2), spd2 + min2, dist2 + 100], function (v) { return v + ' 公尺'; }, { minVal: 10, step: 50 });
        return makeQuestion(unit, q2, opts2,
          '距離 = 速率 × 時間 = ' + spd2 + ' × ' + min2 + ' = ' + dist2 + ' 公尺。',
          '已知每分鐘走幾公尺和走了幾分鐘，兩數相乘就是總距離。');
      } else if (t === 2) {
        // Find time
        var spd3 = pick([40, 45, 50, 60, 70, 75, 80, 90]);
        var t3 = randInt(2, 7);
        var dist3 = spd3 * t3;
        var q3 = '甲、乙兩地相距 ' + dist3 + ' 公里，火車以時速 ' + spd3 + ' 公里行駛，從甲地到乙地需要幾小時？';
        var opts3 = buildNumericOptions(t3, [t3 + 1, Math.max(1, t3 - 1), t3 + 2, t3 * 2], function (v) { return v + ' 小時'; }, { minVal: 1, step: 1 });
        return makeQuestion(unit, q3, opts3,
          '時間 = 距離 ÷ 速率 = ' + dist3 + ' ÷ ' + spd3 + ' = ' + t3 + ' 小時。',
          '求需要多少時間，用「距離 ÷ 速率」。');
      } else {
        // Speed unit conversion: km/h -> m/min
        var kmh = pick([18, 24, 30, 36, 42, 48, 54, 60, 72, 84, 90]);
        var mmin = (kmh * 1000) / 60; // exact integer because kmh is multiple of 6
        var q4 = '汽車的時速是 ' + kmh + ' 公里，換算成分速是幾公尺？';
        var opts4 = buildNumericOptions(mmin, [kmh * 1000, Math.round(kmh * 60), mmin + 100, Math.max(50, mmin - 100)], function (v) { return v + ' 公尺/分'; }, { minVal: 50, step: 50 });
        return makeQuestion(unit, q4, opts4,
          kmh + ' 公里 = ' + (kmh * 1000) + ' 公尺，1 小時 = 60 分鐘，所以分速 = ' + (kmh * 1000) + ' ÷ 60 = ' + mmin + ' 公尺/分。',
          '先把公里換成公尺（× 1000），再除以 60 分鐘。');
      }
    },

    'math-g6-u6': function (unit) {
      var t = randInt(0, 3);
      if (t === 0) {
        // Base & Compare (sum)
        var base = randInt(4, 24) * 10;
        var ratio10 = pick([15, 25, 30, 35, 40, 5, 8]); // 1.5, 2.5, 3, 3.5, 4, 0.5, 0.8
        var sum = (base * (10 + ratio10)) / 10;
        var ratioStr = fmtDec(ratio10 / 10, 1);
        var q = '弟弟存了 ' + base + ' 元，哥哥存的錢是弟弟的 ' + ratioStr + ' 倍，兩人一共存了幾元？';
        var comp = (base * ratio10) / 10;
        var opts = buildNumericOptions(sum, [comp, Math.abs(comp - base), sum + base, Math.max(10, sum - 20)], function (v) { return v + ' 元'; }, { minVal: 10, step: 10 });
        return makeQuestion(unit, q, opts,
          '以弟弟為基準量 1，兩人共占 (1 + ' + ratioStr + ') 倍：' + base + ' × ' + fmtDec((10 + ratio10) / 10, 1) + ' = ' + sum + ' 元。',
          '兩人總和 = 基準量 × (1 + 倍數)。');
      } else if (t === 1) {
        // Base & Compare (find base from difference)
        var base2 = randInt(5, 25) * 10;
        var mult2 = pick([3, 4, 5, 6]);
        var diff2 = base2 * (mult2 - 1);
        var q2 = '姐姐的貼紙數量是妹妹的 ' + mult2 + ' 倍，已知兩人相差 ' + diff2 + ' 張，妹妹有幾張貼紙？';
        var opts2 = buildNumericOptions(base2, [Math.round(diff2 / mult2) || base2 + 10, base2 * mult2, base2 + 10, Math.max(10, base2 - 10)], function (v) { return v + ' 張'; }, { minVal: 5, step: 10 });
        return makeQuestion(unit, q2, opts2,
          '兩人相差 (' + mult2 + ' − 1) = ' + (mult2 - 1) + ' 倍，所以基準量（妹妹）= ' + diff2 + ' ÷ ' + (mult2 - 1) + ' = ' + base2 + ' 張。',
          '差量對應的是「倍數 − 1」，用相差的數量除以 (' + mult2 + ' − 1)。');
      } else if (t === 2) {
        // Chickens & Rabbits (雞兔同籠)
        var chickens = randInt(4, 18);
        var rabbits = randInt(4, 18);
        if (chickens === rabbits) rabbits += 2;
        var heads = chickens + rabbits;
        var legs = chickens * 2 + rabbits * 4;
        var askRabbit = randInt(0, 1) === 1;
        var ans3 = askRabbit ? rabbits : chickens;
        var targetName = askRabbit ? '兔子' : '雞';
        var q3 = '農場的柵欄裡養了雞和兔子共 ' + heads + ' 隻，數一數牠們共有 ' + legs + ' 隻腳，請問「' + targetName + '」有幾隻？';
        var opts3 = buildNumericOptions(ans3, [askRabbit ? chickens : rabbits, ans3 + 2, Math.max(1, ans3 - 2), ans3 + 4], function (v) { return v + ' 隻'; }, { minVal: 1, step: 1 });
        return makeQuestion(unit, q3, opts3,
          '假設 ' + heads + ' 隻全是雞，會有 ' + (heads * 2) + ' 隻腳，還少 ' + (legs - heads * 2) + ' 隻腳；每把 1 隻雞換成兔多 2 隻腳，所以兔子有 ' + (legs - heads * 2) + ' ÷ 2 = ' + rabbits + ' 隻，雞有 ' + heads + ' − ' + rabbits + ' = ' + chickens + ' 隻。',
          '用假設法：先假設全部都是雞（各 2 隻腳），看看少了幾隻腳！');
      } else {
        // Tree planting problem
        var interval = pick([5, 6, 8, 10, 12, 15, 20]);
        var gaps = randInt(8, 25);
        var roadLen = interval * gaps;
        var bothEnds = randInt(0, 1) === 1;
        var trees = bothEnds ? gaps + 1 : gaps - 1;
        var condText = bothEnds ? '兩端都種' : '兩端都不種';
        var q4 = '在一條長 ' + roadLen + ' 公尺的筆直道路一旁種樹，每隔 ' + interval + ' 公尺種一棵，如果「' + condText + '」，一共要種幾棵樹？';
        var opts4 = buildNumericOptions(trees, [gaps, bothEnds ? gaps - 1 : gaps + 1, trees + 2, Math.max(1, trees - 2)], function (v) { return v + ' 棵'; }, { minVal: 1, step: 1 });
        return makeQuestion(unit, q4, opts4,
          '間隔數 = ' + roadLen + ' ÷ ' + interval + ' = ' + gaps + ' 個；' + condText + '時，棵數 = 間隔數 ' + (bothEnds ? '+ 1' : '− 1') + ' = ' + trees + ' 棵。',
          '先算總共有幾個間隔，再判斷「' + condText + '」要加 1 還是減 1。');
      }
    }
  };

  // =========================================================================
  // 4. Lookup & Public API
  // =========================================================================
  var UNIT_MAP = Object.create(null);
  for (var idx = 0; idx < UNITS.length; idx++) {
    UNIT_MAP[UNITS[idx].id] = UNITS[idx];
  }

  function getUnits(grade) {
    var g = Number(grade);
    var result = [];
    for (var i = 0; i < UNITS.length; i++) {
      if (UNITS[i].grade === g) result.push(UNITS[i]);
    }
    return result;
  }

  function getUnitById(unitId) {
    return UNIT_MAP[unitId] || null;
  }

  function generateQuestion(unitId) {
    var unit = getUnitById(unitId);
    if (!unit) return null;
    var gen = GENERATORS[unitId];
    if (typeof gen !== 'function') return null;
    return gen(unit);
  }

  function generateBatch(unitId, count) {
    var n = typeof count === 'number' && count > 0 ? Math.floor(count) : 5;
    var unit = getUnitById(unitId);
    if (!unit) return [];

    var batch = [];
    var seenQ = Object.create(null);
    for (var i = 0; i < n; i++) {
      var picked = null;
      for (var attempt = 0; attempt < 20; attempt++) {
        var qObj = generateQuestion(unitId);
        if (qObj && !seenQ[qObj.q]) {
          picked = qObj;
          break;
        }
        picked = qObj;
      }
      if (picked) {
        seenQ[picked.q] = true;
        batch.push(picked);
      }
    }
    return batch;
  }

  function generateGradeBossBatch(grade, count) {
    var n = typeof count === 'number' && count > 0 ? Math.floor(count) : 8;
    var gradeUnits = getUnits(grade);
    if (gradeUnits.length === 0) return [];

    // Distribute across all 6 units of the grade
    var order = shuffle(gradeUnits);
    var batch = [];
    var seenQ = Object.create(null);

    for (var i = 0; i < n; i++) {
      if (i > 0 && i % order.length === 0) {
        order = shuffle(gradeUnits);
      }
      var targetUnit = order[i % order.length];
      var picked = null;
      for (var attempt = 0; attempt < 20; attempt++) {
        var qObj = generateQuestion(targetUnit.id);
        if (qObj && !seenQ[qObj.q]) {
          picked = qObj;
          break;
        }
        picked = qObj;
      }
      if (picked) {
        seenQ[picked.q] = true;
        batch.push(picked);
      }
    }
    return batch;
  }

  var SCHOOL_MATH_GEN = {
    UNITS: UNITS,
    getUnits: getUnits,
    getUnitById: getUnitById,
    generateQuestion: generateQuestion,
    generateBatch: generateBatch,
    generateGradeBossBatch: generateGradeBossBatch
  };

  root.SCHOOL_MATH_GEN = SCHOOL_MATH_GEN;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SCHOOL_MATH_GEN;
  }
})(typeof window !== 'undefined' ? window : globalThis);
