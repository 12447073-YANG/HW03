let mainFont;        // フォントの変数
let woolParticles = []; // 羊毛の円パーティクルを入れる配列
let yChars = [];     // 'Y'文字の位置とサイズを入れる配列
let sceneFontSize;   // フォントサイズを保存する変数
let isPressed = false; // マウスが押されているか
let textLayer;       // 文字を保存するバッファ
let bgCols = [];     // 背景の縦ストライプデータを保存する配列
let grassBlades = []; // 草のデータを保存する配列

// フォントを読み込む
function preload() {
  mainFont = loadFont('BitcountPropSingle-VariableFont_CRSV,ELSH,ELXP,slnt,wght.ttf');
}

function setup() {
  createCanvas(windowWidth*1.5, windowHeight); // 画面いっぱいのキャンバスを作成
  buildBgData();   // 背景データを生成
  buildGrass();    // 草データを生成
  buildScene();    // 文字の構築を開始
}

// 背景の縦ストライプデータを生成する関数（一度だけ実行）
function buildBgData() {
  bgCols = [];
  const colW = 2;
  const segH = 12;

  for (let x = 0; x < width + colW; x += colW) {
    const col = [];
    for (let y = 0; y < height + segH; y += segH) {
      const colorType = random();
      let r, g, b;

      if (colorType < 0.55) {
        // 純粋な緑系（メインカラー）
        r = random(10, 40);
        g = random(150, 220);
        b = random(20, 60);
      } else if (colorType < 0.75) {
        // 黄緑系
        r = random(80, 120);
        g = random(180, 230);
        b = random(80, 120);
      } else if (colorType < 0.90) {
        // 青緑系（ティール）
        r = random(10, 40);
        g = random(150, 200);
        b = random(100, 180);
      } else {
        // 暗い緑（影のような）
        r = random(5, 10);
        g = random(80, 130);
        b = random(10, 20);
      }

      col.push({
        y,
        h: random(segH * 0.6, segH * 1.4), // 高さを少しランダムに
        r, g, b,
        offset: random(1000),    // ノイズのオフセット
        speed: random(2, 5), // 揺れる速さ
        amp: random(5, 16),       // 揺れる幅
      });
    }
    bgCols.push({ x, col });
  }
}

// 草のデータを生成する関数（一度だけ実行）
function buildGrass() {
  grassBlades = [];
  const count = 600; // 草の本数（増やすと密になる）

  for (let i = 0; i < count; i++) {
    const h = random(30, 120); // 草の高さ（大きくすると長くなる）

    // 草の色（暗い緑〜明るい緑）
    const colorType = random();
    let r, g, b;
    if (colorType < 0.5) {
      // 暗い緑
      r = random(5, 10);
      g = random(80, 130);
      b = random(5, 10);
    } else if (colorType < 0.8) {
      // 明るい緑
      r = random(30, 80);
      g = random(160, 220);
      b = random(10, 50);
    } else {
      // 黄緑
      r = random(80, 130);
      g = random(180, 230);
      b = random(10, 30);
    }

    grassBlades.push({
      x: random(width),          // 横位置
      h,                         // 草の高さ
      r, g, b,                   // 色
      offset: random(1000),      // ノイズのオフセット（草ごとに異なる動き）
      speed: random(2, 5),   // 揺れる速さ
      amp: random(8, 25),        // なびく幅（大きくすると大きくなびく）
      thickness: random(1, 2.5), // 草の太さ
    });
  }
}

// 背景を毎フレーム描画する関数
function drawBg() {
  const t = frameCount * 0.01; // 時間の経過
  noStroke();

  for (const col of bgCols) {
    for (const seg of col.col) {
      // ノイズで左右のオフセットを計算
      const offsetX = noise(col.x * 0.005, seg.y * 0.005, t * seg.speed) * seg.amp * 2 - seg.amp;
      fill(seg.r, seg.g, seg.b);
      rect(col.x + offsetX, seg.y, 2, seg.h);
    }
  }
}

// 草を毎フレーム描画する関数（画面下から生える）
function drawGrass() {
  const t = frameCount * 0.01; // 背景と同じ時間の経過

  for (const blade of grassBlades) {
    // ノイズで草の先端が左右になびく量を計算
    const sway = noise(blade.x * 0.005, t * blade.speed + blade.offset) * blade.amp * 2 - blade.amp;

    // 根元は画面の一番下、先端は上になびく
    const x1 = blade.x;
    const y1 = height;           // 根元は常に画面の下端
    const x2 = blade.x + sway;  // 先端は風でずれる
    const y2 = height - blade.h; // 上に向かって伸びる

    strokeWeight(blade.thickness);
    stroke(blade.r, blade.g, blade.b);
    line(x1, y1, x2, y2); // 草を一本描く
  }
}

// 一文字分の「塗り領域の座標リスト」を返す関数
function charFillPoints(c, drawX, drawY, fs) {
  const b0 = mainFont.textBounds(c, 0, 0, fs);
  const margin = 4; // はみ出し防止の余白
  const bufW = ceil(b0.w) + margin * 2 + 1; // オフスクリーンキャンバスの幅
  const bufH = ceil(b0.h) + margin * 2 + 1; // オフスクリーンキャンバスの高さ

  const g = createGraphics(bufW, bufH);
  g.pixelDensity(1);   // ピクセル密度を1に固定（Retina対策）
  g.background(0);     // 黒で塗りつぶす
  g.fill(255);         // 文字は白で描く
  g.noStroke();
  g.textFont(mainFont);
  g.textSize(fs);
  g.textAlign(LEFT, BASELINE);
  g.text(c, -b0.x + margin, -b0.y + margin); // 文字を描画

  g.loadPixels();
  const step = 2; // サンプリング間隔（小さいほど密になる）
  const points = [];

  for (let px = 0; px < bufW; px += step) {
    for (let py = 0; py < bufH; py += step) {
      const idx = (py * bufW + px) * 4; // RGBAの配列インデックス
      if (g.pixels[idx] > 128) {        // 白に近いピクセルだけ
        points.push({
          x: drawX + b0.x + (px - margin), // メインキャンバス上のX座標
          y: drawY + b0.y + (py - margin)  // メインキャンバス上のY座標
        });
      }
    }
  }

  g.remove(); // メモリを解放
  return points;
}

// 一つの文字列を指定位置に描画してパーティクルを生成する関数
function buildLine(str, startX, y, fs, spacing, ySize) {
  textLayer.textSize(fs); // 文字サイズを設定

  for (const c of str) {
    if (c === ' ') {
      startX += fs * 0.1; // スペースは読み飛ばす
      continue;
    }
    const b = mainFont.textBounds(c, startX, y, fs);

    if (c === 'Y') {
      // Yは位置とサイズだけ保存、羊毛は生成しない
      yChars.push({ x: startX, y, size: ySize });
    } else {
      // Y以外はtextLayerに黒文字を描く（羊毛を消すと見える）
      textLayer.text(c, startX, y);

      const pts = charFillPoints(c, startX, y, fs);
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const radius = (b.w + b.h) / 2; // 円形に収める半径

      for (const pt of pts) {
        const dx = pt.x - cx;
        const dy = pt.y - cy;
        const dist = sqrt(dx * dx + dy * dy);

        // 中心からradius以内の点だけ残す（円形にまとめる）
        if (dist < radius) {
          woolParticles.push({
            x: pt.x + random(-130, 130), // 外側にランダムにずらす
            y: pt.y + random(-130, 130),
            d: random(25, 45),           // 円の直径をランダムに
            alive: true                  // 生存フラグ（falseになると消える）
          });
        }
      }
    }
    startX += b.w * spacing; // 次の文字のX座標へ
  }
}

// 一つの文字列の合計幅を計算する関数
function calcTotalW(str, fs, spacing) {
  let totalW = 0;
  for (const c of str) {
    if (c === ' ') {
      totalW += fs * 0.1;
    } else {
      totalW += mainFont.textBounds(c, 0, 0, fs).w * spacing;
    }
  }
  return totalW;
}

// 全文字のパーティクルを生成する関数
function buildScene() {
  woolParticles = []; // 初期化
  yChars = [];        // 初期化
  const fs = min(windowWidth / 9, 130); // フォントサイズ（最大130px）
  sceneFontSize = fs;
  const ySize = fs * 1.3;      // Yだけ別サイズ（1.0=同じ、1.3=30%大きい）
  const spacing = 1.35;        // 文字間隔の倍率
  const lineHeight = fs * 1.5; // 行間（大きくすると広がる）
  const str = 'Y ANG Y USHENG'; // 各行のテキスト
  const gap = fs * 3;          // 左右2組の間隔（大きくすると離れる）

  if (textLayer) textLayer.remove();
  textLayer = createGraphics(width, height);
  textLayer.background(0, 0, 0, 0); // 透明な背景
  textLayer.fill(0);                 // 黒文字
  textLayer.noStroke();
  textLayer.textFont(mainFont);
  textLayer.textAlign(LEFT, BASELINE);

  const oneW = calcTotalW(str, fs, spacing);

  // 3行のY座標を計算（全体を縦中央に揃える）
  const topY    = height / 3.5 - lineHeight; // 上の行
  const middleY = height / 2;                // 中央の行
  const bottomY = height / 1.5 + lineHeight; // 下の行

  // 上の行：左右2組
  const topLeftX  = width / 2 - oneW - gap / 2;
  const topRightX = width / 2 + gap / 2;
  buildLine(str, topLeftX,  topY, fs, spacing, ySize);
  buildLine(str, topRightX, topY, fs, spacing, ySize);

  // 中央の行：3組（左右はみ出しOK）
  const middleX      = (width - oneW) / 2;
  const middleLeftX  = middleX - oneW - gap / 2;
  const middleRightX = middleX + oneW + gap / 2;
  buildLine(str, middleLeftX,  middleY, fs, spacing, ySize);
  buildLine(str, middleX,      middleY, fs, spacing, ySize);
  buildLine(str, middleRightX, middleY, fs, spacing, ySize);

  // 下の行：左右2組
  const bottomLeftX  = width / 2 - oneW - gap / 2;
  const bottomRightX = width / 2 + gap / 2;
  buildLine(str, bottomLeftX,  bottomY, fs, spacing, ySize);
  buildLine(str, bottomRightX, bottomY, fs, spacing, ySize);
}

// マウスが当たった円を消す関数
function eraseWool() {
  const brushR = 20; // 消しブラシの半径（大きくすると一度に多く消える）
  for (const p of woolParticles) {
    if (!p.alive) continue; // すでに消えている円はスキップ
    const dx = p.x - mouseX;
    const dy = p.y - mouseY;
    const dist = sqrt(dx * dx + dy * dy);
    // ブラシの範囲内にある円を消す
    if (dist < brushR + p.d / 2) {
      p.alive = false;
    }
  }
}

function draw() {
  // ① 揺れる背景を描画
  drawBg();

  // ② 文字レイヤーを重ねる（羊毛を消すと黒文字が見える）
  image(textLayer, 0, 0);

  // ③ マウスが押されていたら羊毛を消す
  if (isPressed) {
    eraseWool();
  }

  // ④ 生きている羊毛パーティクルを描画（白い円、黒い輪郭）
  strokeWeight(1);
  stroke(180);
  fill(255);
  for (const p of woolParticles) {
    if (p.alive) {
      circle(p.x, p.y, p.d);
    }
  }

  // ⑤ Yだけ個別サイズで描画
  textFont(mainFont);
  textAlign(LEFT, BASELINE);
  fill(0);
  noStroke();
  for (const yc of yChars) {
    textSize(yc.size); // 個別サイズを使う
    text('Y', yc.x, yc.y);
  }

  // ⑥ 草を最前面に描画（画面下から生える）
  drawGrass();
}

// マウスボタンを押したとき
function mousePressed() {
  isPressed = true;
}

// マウスボタンを離したとき
function mouseReleased() {
  isPressed = false;
}

// ウィンドウサイズが変わったら全部やり直す
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  buildBgData();
  buildGrass();
  buildScene();
}