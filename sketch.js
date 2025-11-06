let quizData;
let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let gameState = 'start'; // 'start', 'quiz', 'result' 
let selectedAnswer = -1;
let answerChecked = false;
let nextButton;
let startButton;
let restartButton;

// 特效相關
let cursorParticles = [];
let selectionParticles = [];
let resultStars = [];
let resultBubbles = [];

function preload() {
  // 預先載入 CSV 題庫
  quizData = loadTable('quiz.csv', 'csv', 'header');
}

function setup() {
  createCanvas(windowWidth * 0.8, windowHeight * 0.8);
  noCursor(); // 隱藏預設游標

  // 解析 CSV 資料
  for (let i = 0; i < quizData.getRowCount(); i++) {
    let row = quizData.getRow(i);
    questions.push({
      question: row.getString('question'),
      options: [
        row.getString('optionA'),
        row.getString('optionB'),
        row.getString('optionC'),
        row.getString('optionD')
      ],
      correctAnswer: row.getString('correctAnswer')
    });
  }

  // 建立按鈕
  startButton = createButton('開始測驗');
  // 使用 .size() 取得按鈕寬度，以精確置中
  startButton.position(width / 2 - startButton.size().width / 2, height / 2);
  startButton.mousePressed(startQuiz);

  nextButton = createButton('確認答案');
  nextButton.position(width - 120, height - 60);
  nextButton.mousePressed(nextQuestion);
  nextButton.hide();

  restartButton = createButton('重新開始');
  restartButton.position(width / 2 - 50, height / 2 + 100);
  restartButton.mousePressed(restartQuiz);
  restartButton.hide();
}

function draw() {
  background(229, 183, 179); // 將背景色改為柔和的粉色

  // 根據遊戲狀態繪製不同畫面
  if (gameState === 'start') {
    drawStartScreen();
  } else if (gameState === 'quiz') {
    drawQuizScreen();
  } else if (gameState === 'result') {
    drawResultScreen();
  }

  // 繪製特效
  drawCursorEffect();
  drawSelectionEffect();
}

// 當視窗大小改變時，自動調整畫布大小
function windowResized() {
  resizeCanvas(windowWidth * 0.8, windowHeight * 0.8);
}

function startQuiz() {
  gameState = 'quiz';
  startButton.hide();
  nextButton.show();
}

function restartQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  selectedAnswer = -1;
  answerChecked = false;
  resultStars = [];
  resultBubbles = [];
  gameState = 'quiz';
  restartButton.hide();
  nextButton.show();
}

function drawStartScreen() {
  textAlign(CENTER, CENTER);
  fill(62, 62, 60); // 修改文字顏色
  textSize(32);
  text('p5.js 互動測驗系統', width / 2, height / 2 - 50);
}

function drawQuizScreen() {
  let q = questions[currentQuestionIndex];
  textAlign(LEFT, TOP); 
  fill(62, 62, 60); // 修改問題文字顏色
  textSize(24);
  text(q.question, 50, 50, width - 100, 100);

  for (let i = 0; i < q.options.length; i++) {
    let optionY = 180 + i * 70;
    let optionX = 50;
    let optionW = width - 100;
    let optionH = 60;

    push();
    if (answerChecked) {
      if (q.options[i] === q.correctAnswer) {
        fill(78, 156, 148); // 正確答案顯示綠色
      } else if (i === selectedAnswer) {
        fill(187, 74, 77); // 錯誤答案顯示紅色
      } else {
        fill(245, 237, 228); // 其他未選選項
      }
    } else if (i === selectedAnswer) {
      fill(187, 172, 163); // 選中但未確認的答案
    } else {
      fill(245, 237, 228); // 預設選項顏色
    }

    rect(optionX, optionY, optionW, optionH, 10);
    fill(62, 62, 60); // 修改選項文字顏色
    textSize(18);
    textAlign(LEFT, CENTER);
    text(q.options[i], optionX + 20, optionY + optionH / 2);
    pop();
  }
}

function drawResultScreen() {
  nextButton.hide();
  restartButton.show();

  let percentage = (score / questions.length) * 100;
  textAlign(CENTER, CENTER);
  fill(62, 62, 60); // 修改結果頁文字顏色
  textSize(48);
  text(`你的分數: ${score} / ${questions.length}`, width / 2, height / 2 - 80);

  if (percentage >= 70) {
    // 稱讚動畫
    textSize(32);
    text('太棒了！你真是個天才！', width / 2, height / 2);
    if (random(1) < 0.2) {
      resultStars.push(new Star(random(width), random(height)));
    }
    for (let i = resultStars.length - 1; i >= 0; i--) {
      resultStars[i].update();
      resultStars[i].show();
      if (resultStars[i].isFinished()) {
        resultStars.splice(i, 1);
      }
    }
  } else {
    // 鼓勵動畫
    textSize(32);
    text('別灰心，繼續努力！', width / 2, height / 2);
    if (random(1) < 0.2) {
      resultStars.push(new Star(random(width), random(height)));
    }
    for (let i = resultStars.length - 1; i >= 0; i--) {
      resultStars[i].update();
      resultStars[i].show();
      if (resultStars[i].isFinished()) {
        resultStars.splice(i, 1);
      }
    }
  }
}

function mousePressed() {
  if (gameState === 'quiz' && !answerChecked) {
    for (let i = 0; i < 4; i++) {
      let optionY = 180 + i * 70;
      if (mouseX > 50 && mouseX < width - 50 && mouseY > optionY && mouseY < optionY + 60) {
        selectedAnswer = i;
        createSelectionParticles(50 + (width - 100) / 2, optionY + 30);
      }
    }
  }
}

function nextQuestion() {
  if (gameState !== 'quiz') return;

  if (!answerChecked) {
    // 檢查答案
    if (selectedAnswer !== -1) {
      let q = questions[currentQuestionIndex];
      if (q.options[selectedAnswer] === q.correctAnswer) {
        score++;
      }
      answerChecked = true;
      nextButton.html('下一題'); // 確認答案後，按鈕文字變為 "下一題"
    }
  } else {
    // 前往下一題
    currentQuestionIndex++;
    if (currentQuestionIndex >= questions.length) {
      gameState = 'result';
    } else {
      selectedAnswer = -1;
      answerChecked = false;
      nextButton.html('確認答案'); // 換到新的一題後，按鈕文字變回 "確認答案"
    }
  }
}

// --- 特效類別 ---

class Particle {
  constructor(x, y, isCursor) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.random2D().mult(random(1, isCursor ? 2 : 5));
    this.acc = createVector(0, 0);
    this.lifespan = 255;
    this.isCursor = isCursor;
    this.size = random(2, 5);
  }

  update() {
    this.vel.add(this.acc);
    this.pos.add(this.vel);
    this.lifespan -= this.isCursor ? 5 : 10;
  }

  show() {
    noStroke();
    if (this.isCursor) {
      fill(255, 255, 0, this.lifespan);
    } else {
      fill(100, 100, 255, this.lifespan);
    }
    ellipse(this.pos.x, this.pos.y, this.size); 
  }

  isFinished() {
    return this.lifespan < 0;
  }
}

class Star {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.size = random(5, 15);
    this.lifespan = 255;
  }
  update() {
    this.lifespan -= 4;
  }
  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(frameCount / 20.0);
    noStroke();
    fill(255, 255, 0, this.lifespan);
    star(0, 0, this.size, this.size * 2, 5);
    pop();
  }
  isFinished() {
    return this.lifespan < 0;
  }
}

class Bubble {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = createVector(random(-1, 1), random(-3, -1));
    this.size = random(10, 40);
    this.lifespan = 255;
  }
  update() {
    this.pos.add(this.vel);
    this.lifespan -= 2;
  }
  show() {
    noStroke();
    fill(150, 200, 255, this.lifespan / 2);
    ellipse(this.pos.x, this.pos.y, this.size);
  }
  isFinished() {
    return this.lifespan < 0;
  }
}

// --- 特效繪製函數 ---

function drawCursorEffect() {
  cursorParticles.push(new Particle(mouseX, mouseY, true));
  for (let i = cursorParticles.length - 1; i >= 0; i--) {
    cursorParticles[i].update();
    cursorParticles[i].show();
    if (cursorParticles[i].isFinished()) {
      cursorParticles.splice(i, 1);
    }
  }
}

function createSelectionParticles(x, y) {
  for (let i = 0; i < 30; i++) {
    selectionParticles.push(new Particle(x, y, false));
  }
}

function drawSelectionEffect() {
  for (let i = selectionParticles.length - 1; i >= 0; i--) {
    selectionParticles[i].update();
    selectionParticles[i].show();
    if (selectionParticles[i].isFinished()) {
      selectionParticles.splice(i, 1);
    }
  }
}

function star(x, y, radius1, radius2, npoints) {
  let angle = TWO_PI / npoints;
  let halfAngle = angle / 2.0;
  beginShape();
  for (let a = 0; a < TWO_PI; a += angle) {
    let sx = x + cos(a) * radius2;
    let sy = y + sin(a) * radius2;
    vertex(sx, sy);
    sx = x + cos(a + halfAngle) * radius1;
    sy = y + sin(a + halfAngle) * radius1;
    vertex(sx, sy);
  }
  endShape(CLOSE);
}
