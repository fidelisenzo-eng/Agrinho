function setup() {
  createCanvas(400, 400);
}

function draw() {
  background(220);
}// Configurações dos Jogadores
let player;
let enemy;

// Configurações do Cenário e Física
let groundY = 240; 
let gravity = 0.6;

// Estado do Jogo (true = jogando, false = fim de jogo/tela de restart)
let gameActive = true;

function setup() {
  createCanvas(600, 400);
  resetGame(); // Inicializa o jogo pela primeira vez
}

function draw() {
  background(40, 25, 50); // Fundo estilo arena escura
  
  // Desenha o chão
  stroke(150);
  strokeWeight(4);
  line(0, groundY + 80, width, groundY + 80);
  noStroke();
  
  // Atualiza a física e desenha os lutadores
  player.update();
  player.show();
  
  enemy.update();
  enemy.show();
  
  // Só executa a IA se o jogo estiver rolando
  if (gameActive) {
    runEnemyAI();
    checkGameOver();
  }
  
  // Desenha a interface gráfica (HUD) e telas de fim de jogo
  drawHUD();
}

// Captura comandos de clique único (Pulo, Soco e Reiniciar)
function keyPressed() {
  // Se o jogo acabou e o jogador apertar 'R', reinicia a partida
  if (!gameActive && (key === 'r' || key === 'R')) {
    resetGame();
    return;
  }

  // Evita comandos de ataque se o jogo já tiver acabado
  if (!gameActive) return;

  if (key === 'w' || key === 'W') {
    player.jump();
  }
  if (key === 'f' || key === 'F') {
    player.punch(enemy);
  }
}

function runEnemyAI() {
  // IA segue a posição horizontal do jogador
  if (enemy.x > player.x + 60) {
    enemy.move(-2);
  } else if (enemy.x < player.x - 60) {
    enemy.move(2);
  } else {
    // Chance aleatória por frame de atacar se estiver perto
    if (random(1) < 0.04) {
      enemy.punch(player);
    }
  }
}

function checkGameOver() {
  if (player.health <= 0 || enemy.health <= 0) {
    gameActive = false; // Desativa a lógica de combate
  }
}

function drawHUD() {
  // Barra de Vida do Jogador 1
  fill(100, 0, 0);
  rect(20, 20, 200, 20);
  fill(0, 255, 100);
  rect(20, 20, map(player.health, 0, 100, 0, 200), 20);
  
  // Barra de Vida do Inimigo
  fill(100, 0, 0);
  rect(380, 20, 200, 20);
  fill(0, 255, 100);
  rect(380, 20, map(enemy.health, 0, 100, 0, 200), 20);
  
  // Textos de Instrução normais
  fill(255);
  textSize(12);
  textAlign(LEFT, TOP);
  text("P1: A/D (Mover) | W (Pular) | F (Socar)", 20, 50);
  
  textAlign(RIGHT, TOP);
  text("CPU (Inimigo)", 580, 50);
  
  // Tela de Fim de Jogo (Aparece se gameActive for falso)
  if (!gameActive) {
    fill(0, 0, 0, 180); // Escurece o fundo ligeiramente
    rect(0, 0, width, height);
    
    textAlign(CENTER, CENTER);
    fill(255, 30, 30);
    textSize(40);
    
    if (player.health <= 0) {
      text("CPU WINS\nFATALITY", width / 2, height / 2 - 30);
    } else {
      text("PLAYER 1 WINS\nVICTORY", width / 2, height / 2 - 30);
    }
    
    // Mensagem de Loop / Reset
    fill(255);
    textSize(18);
    text("Pressione 'R' para jogar novamente", width / 2, height / 2 + 50);
  }
}

// Função responsável pelo LOOP: Reinicia todos os atributos para um novo round
function resetGame() {
  // Recria ou resgata o Jogador 1 (Azul) no canto esquerdo
  player = new Fighter(100, groundY, color(0, 100, 255), true);
  
  // Recria ou resgata o Inimigo (Vermelho) no canto direito
  enemy = new Fighter(450, groundY, color(255, 50, 50), false);
  
  gameActive = true; // Ativa o combate novamente
}

// Classe dos Lutadores
class Fighter {
  constructor(x, y, col, isPlayer) {
    this.x = x;
    this.y = y;
    this.w = 40;
    this.h = 80;
    this.color = col;
    this.isPlayer = isPlayer;
    
    this.yspeed = 0;
    this.health = 100;
    this.isAttacking = false;
    this.attackFrame = 0;
  }
  
  show() {
    fill(this.color);
    rect(this.x, this.y, this.w, this.h);
    
    if (this.isAttacking) {
      fill(255, 215, 0); 
      if (this.isPlayer) {
        rect(this.x + this.w, this.y + 20, 25, 15); 
      } else {
        rect(this.x - 25, this.y + 20, 25, 15); 
      }
    }
  }
  
  update() {
    // Gravidade
    this.y += this.yspeed;
    if (this.y < groundY) {
      this.yspeed += gravity;
    } else {
      this.y = groundY;
      this.yspeed = 0;
    }
    
    // Movimento do Jogador 1 (Apenas se o jogo estiver ativo)
    if (this.isPlayer && gameActive) {
      if (keyIsDown(65) || keyIsDown(97)) { // Tecla 'A'
        this.move(-4);
      }
      if (keyIsDown(68) || keyIsDown(100)) { // Tecla 'D'
        this.move(4);
      }
    }
    
    // Tempo do soco
    if (this.isAttacking) {
      this.attackFrame++;
      if (this.attackFrame > 8) {
        this.isAttacking = false;
        this.attackFrame = 0;
      }
    }
    
    this.x = constrain(this.x, 0, width - this.w);
  }
  
  move(speed) {
    this.x += speed;
  }
  
  jump() {
    if (this.y === groundY) {
      this.yspeed = -12;
    }
  }
  
  punch(target) {
    if (!this.isAttacking && this.health > 0) {
      this.isAttacking = true;
      this.attackFrame = 0;
      
      let attackX = this.isPlayer ? this.x + this.w : this.x - 25;
      let attackW = 25;
      let attackY = this.y + 20;
      let attackH = 15;
      
      if (attackX < target.x + target.w &&
          attackX + attackW > target.x &&
          attackY < target.y + target.h &&
          attackY + attackH > target.y) {
        
        target.health -= 10;
        if (target.health < 0) target.health = 0;
      }
    }
  }
}