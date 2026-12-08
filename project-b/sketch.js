let currentScene = "home", typedText = "", message = "", messageTimer = 0;
let partsRestored = [false, false, false];
let audioStarted = false, beatPulse = 0;

let languageCodes = ["mfe", "fr", "en", "hi", "ur", "zh", "ar"];
let situationNames = ["greet family", "say I love you"], situationKeys = ["greet", "love"];
let sentenceWords = [
  ["Bonzour", "mama,", "ki", "manyer?"],
  ["Bonjour", "maman,", "comment", "ça", "va ?"],
  ["Good", "morning", "Mum,", "how", "are", "you?"],
  ["Namaste", "Ma,", "aap", "kaise", "hain?"],
  ["Assalam-o-alaikum", "Ammi,", "aap", "kaise", "hain?"],
  ["Māma,", "nǐ", "hǎo", "ma?"],
  ["Sabāh", "al-khayr,", "yā", "ummi,", "kayfa", "ḥāluki?"],
  ["Mo", "kontan", "twa", "boukou"],
  ["Je", "t’aime", "beaucoup"],
  ["I", "love", "you", "so", "much"],
  ["Mujhe", "tumse", "bahut", "pyaar", "hai"],
  ["Mujhe", "aap", "se", "bohat", "mohabbat", "hai"],
  ["Wǒ", "hěn", "ài", "nǐ"],
  ["Ana", "uḥibbuki", "kathīran"]
];
let backButton, searchButton, diaryButton;
let iconButtons = [], situationButtons = [], languageButtons = [], trackButtons = [];

function draw() {
  if (currentScene == "home") drawHome();
  else if (currentScene == "letter") drawLetter();
  else if (currentScene == "earphones") drawEarphones();
  else if (currentScene == "music") drawMusic();
  else drawFinale();
  speechVoice.update(); musicVoice.update(); drumVoice.update();
  updateSpeech();
  if (beatPulse > 0) beatPulse--;
  if (messageTimer > 0) {
    messageTimer--; noStroke(); fill(0, 170); rect(250, 556, 500, 32, 6);
    fill(255, 210, 120); textSize(16); textAlign(CENTER, CENTER); text(message, 500, 572);
  }
}

class Button {
  constructor(label, x, y, w, h) {
    this.label = label; this.x = x; this.y = y; this.w = w; this.h = h; this.wordNumber = 0;
    this.used = false;
  }
  isOver() { return mouseX > this.x && mouseX < this.x + this.w && mouseY > this.y && mouseY < this.y + this.h; }
  show(selected) {
    if (selected) { fill(243, 167, 18, 140); stroke(243, 167, 18); }
    else if (this.isOver()) { fill(255, 50); stroke(255); }
    else { fill(255, 20); stroke(255, 100); }
    rect(this.x, this.y, this.w, this.h, 6); noStroke(); fill(255); textAlign(CENTER, CENTER);
    textSize(16); text(this.label, this.x + this.w / 2, this.y + this.h / 2);
  }
}

async function setup() {
  createCanvas(1000, 600); textFont("Arial");
  speechVoice = new Voice(); musicVoice = new Voice(); drumVoice = new Voice();
  backButton = new Button("← archive", 12, 12, 110, 34);
  searchButton = new Button("search", 640, 308, 84, 36);
  diaryButton = new Button("enter the diary", 390, 400, 220, 40);
  iconButtons = [new Button("letter", 16, 530, 110, 36), new Button("earphones", 134, 530, 110, 36), new Button("music", 252, 530, 110, 36)];
  for (let i = 0; i < 2; i++) situationButtons.push(new Button(situationNames[i], 40 + i * 215, 62, 200, 36));
  for (let i = 0; i < 7; i++) languageButtons.push(new Button(languageNames[i], 20 + i * 138, 106, 132, 36));
  for (let i = 0; i < 3; i++) trackButtons.push(new Button(trackNames[i], 16, 60 + i * 44, 200, 36));
  // position in the list = situation * 7 + language
  for (let i = 0; i < 14; i++) {
    let fileName = situationKeys[floor(i / 7)] + "_" + languageCodes[i % 7];
    let sound = await loadSound("assets/voices/" + fileName + ".mp3");
    phrases.push(new Phrase(sentenceWords[i].join(" "), sound));
  }
}

//letter part
let inkLines = [], allInkLines = [], currentInk = null, pointsWritten = 0;
let LETTER_GOAL = 400;
function isOnPaper() { return mouseX > 180 && mouseX < 820 && mouseY > 40 && mouseY < 460; }
function drawLetter() {
  background(91, 61, 42); noStroke(); fill(244, 234, 210); rect(180, 40, 640, 420, 3);
  stroke(157, 180, 207, 140); strokeWeight(1);
  for (let y = 84; y < 452; y += 32) line(192, y, 808, y);
  // each line loses 1 alpha every frame, then gets removed
  for (let i = inkLines.length - 1; i >= 0; i--) {
    inkLines[i].alpha--; inkLines[i].show(inkLines[i].alpha);
    if (inkLines[i].alpha <= 0) inkLines.splice(i, 1);
  }
  noStroke(); fill(240); textSize(22); textAlign(CENTER, CENTER);
  text("Write a letter to someone in the future. The ink will fade.", 500, 495); fill(243, 167, 18);
  rect(400, 520, 200 * min(pointsWritten, LETTER_GOAL) / LETTER_GOAL, 8); backButton.show(false);
  if (pointsWritten >= LETTER_GOAL) partsRestored[0] = true;
}
class Ink {
  constructor() { this.xs = []; this.ys = []; this.alpha = 255; }
  addPoint(x, y) { this.xs.push(x); this.ys.push(y); pointsWritten++; }
  show(a) {
    stroke(29, 42, 90, a); strokeWeight(3);
    for (let i = 1; i < this.xs.length; i++) line(this.xs[i - 1], this.ys[i - 1], this.xs[i], this.ys[i]);
  }
}
function mouseDragged() { if (currentScene == "letter" && currentInk != null && isOnPaper()) currentInk.addPoint(mouseX, mouseY); }
function mouseReleased() { currentInk = null; }


function countRestored() {
  let total = 0;
  for (let i = 0; i < 3; i++) if (partsRestored[i]) total++;
  return total;
}
function showMessage(newMessage) { message = newMessage; messageTimer = 200; }

// home
function drawHome() {
  let restored = countRestored();
  background(map(restored, 0, 3, 5, 43), map(restored, 0, 3, 5, 28), map(restored, 0, 3, 5, 22));
  noStroke(); textAlign(CENTER, CENTER);
  if (partsRestored[0]) { fill(240, 190, 130, 130); textSize(32); text("dear future,", 170, 120); }
  if (partsRestored[1]) { fill(170, 235, 215, 190); textSize(24); text("bonzour · namaste · 你好 · salut · hello · مرحبا", 500, 60); }
  if (partsRestored[2]) { noFill(); stroke(120, 200, 140, 120); strokeWeight(3); arc(500, height, 600, 150 + sin(frameCount / 30) * 30, PI, TWO_PI); noStroke(); }
  let titles = ["404: VOICE NOT FOUND", "404: VOICE NOT FOU…", "VOICE… NOT LOST", "VOICE FOUND"];
  let glitch = 0;
  if (random(20) < 1) glitch = random(-8, 8);
  textSize(52); fill(255, 0, 80, 140); text(titles[restored], 502 + glitch, 150);
  fill(0, 255, 220, 140); text(titles[restored], 498 - glitch, 150); fill(235);
  text(titles[restored], 500, 150); textSize(18); fill(150);
  text("Human Communication Archive — Access Restricted.", 500, 196); noFill(); stroke(255, 120);
  rect(240, 300, 500, 52, 6); noStroke(); textAlign(LEFT, CENTER); textSize(22);
  if (typedText.length > 0) { fill(255); text(typedText, 256, 326); }
  else { fill(110); text("enter an object from the time capsule", 256, 326); }
  searchButton.show(false);
  // hint text under the search box
  noStroke(); fill(130); textAlign(CENTER, CENTER); textSize(16);
  text("try: Cd · Earphones · Letter", 490, 374);
  for (let i = 0; i < 3; i++) if (partsRestored[i]) iconButtons[i].show(false);
  if (restored == 3) diaryButton.show(true);
  fill(150); textAlign(RIGHT, CENTER); textSize(16);
  text("restoration " + restored + "/3", 984, 520); fill(243, 167, 18);
  rect(864, 534, 120 * restored / 3, 8);
}

// music
let trackNames = ["Sega", "Indian", "French"];
let trackColors = ["#ff8c28", "#c85aff", "#46aaff"], trackSpeed = [10, 13, 12];
let speechVoice, musicVoice, drumVoice;
let currentTrack = -1, step = 0, listenSeconds = [0, 0, 0];
let LISTEN_GOAL = 10;
class Voice {
  constructor() { this.osc = new p5.Oscillator("sine"); this.framesLeft = 0; }
  start() { this.osc.start(); this.osc.amp(0); }
  play(pitch, volume, frames) {
    this.osc.freq(pitch); this.osc.amp(volume, 0.1); this.framesLeft = frames; beatPulse = 10;
  }
  update() {
    if (this.framesLeft > 0) this.framesLeft--;
    if (this.framesLeft == 1) this.osc.amp(0, 0.2);
  }
  stop() { this.framesLeft = 0; this.osc.amp(0, 0.1); }
}
let segaNotes = [440, 390, 330, 390, 440, 520, 440, 390, 330, 260, 330, 390];
let indianNotes = [290, 280, 330, 350, 390, 410, 490, 520];
let frenchNotes = [260, 330, 390, 330, 260, 330, 440, 390];
function setTrack(n) {
  stopAllSounds(); currentTrack = n; step = 0; musicRipples = [];
  particles = [];
  for (let i = 0; i < 220; i++) particles.push(new Particle());
}
function playMusicStep() {
  if (currentTrack == 0) {
    if (step % 12 == 0 || step % 12 == 6) drumVoice.play(80, 0.5, 10);
    musicVoice.play(segaNotes[step % 12], 0.2, 12);
  } else if (currentTrack == 1) {
    if (step % 8 == 0) drumVoice.play(70, 0.5, 10);
    musicVoice.play(indianNotes[floor(random(8))], 0.2, 14);
  } else {
    if (step % 6 == 0) drumVoice.play(110, 0.3, 12);
    musicVoice.play(frenchNotes[step % 8], 0.2, 12);
  }
  step++;
}
let particles = [], musicRipples = [];
class Particle {
  constructor() { this.x = random(width); this.y = random(height); this.oldX = this.x; this.oldY = this.y; }
  update() {
    this.oldX = this.x; this.oldY = this.y;
    let angle = noise(this.x / 200, this.y / 200, frameCount / 200) * 12;
    this.x += cos(angle) * (2 + beatPulse / 2); this.y += sin(angle) * (2 + beatPulse / 2);
    if (dist(this.x, this.y, mouseX, mouseY) < 150) { this.x += (this.x - mouseX) / 10; this.y += (this.y - mouseY) / 10; }
    if (this.x < 0 || this.x > width || this.y < 0 || this.y > height) { this.x = random(width); this.y = random(height); this.oldX = this.x; this.oldY = this.y; }
  }
  show() { stroke(trackColors[currentTrack]); strokeWeight(2); line(this.oldX, this.oldY, this.x, this.y); }
}
function drawMusic() {
  if (currentTrack >= 0) {
    let c = color(trackColors[currentTrack]);
    background(red(c) / 10, green(c) / 10, blue(c) / 10, 16);
    if (frameCount % trackSpeed[currentTrack] == 0) playMusicStep();
    listenSeconds[currentTrack] += 1 / 60;
    for (let i = 0; i < particles.length; i++) { particles[i].update(); particles[i].show(); }
    for (let i = musicRipples.length - 1; i >= 0; i--) {
      musicRipples[i].update(); musicRipples[i].show();
      if (musicRipples[i].radius > 1000) musicRipples.splice(i, 1);
    }
    noFill(); stroke(255, 120); ellipse(mouseX, mouseY, 40 + beatPulse * 10);
  } else {
    background(10); noStroke(); fill(180); textAlign(CENTER, CENTER);
    textSize(20); text("choose a tradition to hear it", 500, 360);
  }
  backButton.show(false);
  for (let i = 0; i < 3; i++) trackButtons[i].show(currentTrack == i);
  noStroke(); fill(220); textSize(16); textAlign(LEFT, CENTER);
  text("click for a ripple · listened: " + floor(min(LISTEN_GOAL, listenSeconds[0])) + " / " + floor(min(LISTEN_GOAL, listenSeconds[1])) + " / " + floor(min(LISTEN_GOAL, listenSeconds[2])) + " of " + LISTEN_GOAL + "s", 16, 574);
  if (listenSeconds[0] >= LISTEN_GOAL && listenSeconds[1] >= LISTEN_GOAL && listenSeconds[2] >= LISTEN_GOAL) partsRestored[2] = true;
}
function pressMusic() {
  let hitButton = false;
  for (let i = 0; i < 3; i++) if (trackButtons[i].isOver()) { setTrack(i); hitButton = true; }
  if (!hitButton && currentTrack >= 0) {
    musicRipples.push(new Ripple(mouseX, mouseY, color(trackColors[currentTrack])));
    for (let i = 0; i < particles.length; i++) {
      if (dist(particles[i].x, particles[i].y, mouseX, mouseY) < 250) {
        particles[i].x += (particles[i].x - mouseX) / 4;
        particles[i].y += (particles[i].y - mouseY) / 4; particles[i].oldX = particles[i].x;
        particles[i].oldY = particles[i].y;
      }
    }
  }
}

class Ripple {
  constructor(x, y, colour) { this.x = x; this.y = y; this.radius = 0; this.colour = colour; }
  update() { this.radius += 5; }
  show() {
    noFill();
    stroke(red(this.colour), green(this.colour), blue(this.colour), map(this.radius, 0, 1000, 150, 0));
    strokeWeight(2); ellipse(this.x, this.y, this.radius * 2);
  }
}

/* earphones / sentence game */
let languageNames = ["Kreol Morisien", "Français", "English", "Hindi", "Urdu", "Mandarin", "Arabic"];
let arabicText = ["صباح الخير يا أمي، كيف حالك؟", "أنا أحبك كثيراً"];
let chosenSituation = -1, chosenLanguage = -1;
let targetWords = [], wordButtons = [], clickedWords = [];
let sentenceDone = false, sentencesDone = 0;
let SENTENCE_GOAL = 3;
function newSentence() {
  if (chosenSituation < 0 || chosenLanguage < 0) return;
  targetWords = sentenceWords[chosenSituation * 7 + chosenLanguage]; clickedWords = [];
  sentenceDone = false; wordButtons = [];
  let x = 40;
  let y = 300;
  let order = [];
  for (let i = 0; i < targetWords.length; i++) order.push(i);
  order = shuffle(order);
  for (let i = 0; i < order.length; i++) {
    let w = 30 + targetWords[order[i]].length * 10;
    if (x + w > 960) { x = 40; y += 44; }
    let b = new Button(targetWords[order[i]], x, y, w, 36);
    b.wordNumber = order[i]; wordButtons.push(b); x += w + 8;
  }
}
function pressEarphones() {
  for (let i = 0; i < 2; i++) if (situationButtons[i].isOver()) { chosenSituation = i; newSentence(); }
  for (let i = 0; i < 7; i++) if (languageButtons[i].isOver()) { chosenLanguage = i; newSentence(); }
  if (sentenceDone) {
    if (mouseY > 415 && mouseY < 445) speak(targetWords, chosenLanguage, false);
    if (mouseY > 446 && mouseY < 475) speak(targetWords, chosenLanguage, true);
  } else {
    for (let i = 0; i < wordButtons.length; i++) {
      if (!wordButtons[i].used && wordButtons[i].isOver()) { pickWord(wordButtons[i]); return; }
    }
  }
}
function pickWord(b) {
  b.used = true; clickedWords.push(b.wordNumber);
  if (clickedWords.length < targetWords.length) return;
  let allCorrect = true;
  for (let i = 0; i < clickedWords.length; i++) if (clickedWords[i] != i) allCorrect = false;
  if (allCorrect) {
    sentenceDone = true; sentencesDone++; speak(targetWords, chosenLanguage, false);
    for (let i = 0; i < 3; i++) earphoneRipples.push(new Ripple(500, 420, color(120, 200, 220)));
  } else {
    showMessage("That order loses the meaning. Try again."); newSentence();
  }
}
let earphoneRipples = [];
function drawEarphones() {
  background(20, 35, 58);
  for (let i = earphoneRipples.length - 1; i >= 0; i--) {
    earphoneRipples[i].update(); earphoneRipples[i].show();
    if (earphoneRipples[i].radius > 1000) earphoneRipples.splice(i, 1);
  }
  backButton.show(false);
  for (let i = 0; i < 2; i++) situationButtons[i].show(chosenSituation == i);
  for (let i = 0; i < 7; i++) languageButtons[i].show(chosenLanguage == i);
  noStroke(); fill(255); textAlign(CENTER, CENTER);
  if (chosenSituation >= 0 && chosenLanguage >= 0) {
    let soFar = "";
    for (let i = 0; i < clickedWords.length; i++) soFar += targetWords[clickedWords[i]] + " ";
   if (soFar == "") {
  text("· · ·", 500, 220);
} else {
  text(soFar, 500, 220);
}
    for (let i = 0; i < wordButtons.length; i++) if (!wordButtons[i].used) wordButtons[i].show(false);
    if (sentenceDone) {
      fill(255, 220, 150); textSize(28);
      if (chosenLanguage == 6) text(arabicText[chosenSituation], 500, 300);
      fill(255); textSize(16);
      text("click here to hear it again", 500, 430);
      text("click below for a whisper", 500, 460);
    }
  } else {
    fill(150); textSize(18);
    text("pick a situation, then a language, then arrange the words", 500, 330);
  }
  fill(200); textAlign(RIGHT, CENTER); textSize(16);
  text("sentences " + min(sentencesDone, SENTENCE_GOAL) + "/" + SENTENCE_GOAL, 984, 28);
  if (sentencesDone >= SENTENCE_GOAL) partsRestored[1] = true;
}
// the fake speaking voice
let speechWords = [], speechIndex = 0, speechTimer = 0, speechPitch = 200, speechWhisper = false;
function speak(words, language, whisper) {
  speechWords = words; speechIndex = 0; speechTimer = 0;
  speechPitch = 200 + language * 15; speechWhisper = whisper;
}
function updateSpeech() {
  if (speechIndex >= speechWords.length) return;
  if (speechTimer <= 0) {
    let pitch = speechPitch + (speechIndex % 3) * 30;
    let volume = 0.3;
    let frames = 22;
    if (speechWhisper) { pitch -= 40; volume = 0.1; frames = 28; }
    if (speechWords[speechIndex].endsWith("?")) pitch += 60;
    speechVoice.play(pitch, volume, frames - 4); speechIndex++; speechTimer = frames;
  }
  speechTimer--;
}

function submitSearch() {
  let word = typedText.toLowerCase();
  typedText = "";
  if (word == "letter") currentScene = "letter";
  else if (word == "earphones") currentScene = "earphones";
  else if (word == "music" || word == "cd") currentScene = "music";
  else showMessage("No match.");
}
function keyPressed() {
  startAudio();
  if (currentScene != "home") return;
  if (key == "Enter") submitSearch();
  else if (key == "Backspace") typedText = typedText.substring(0, typedText.length - 1);
  else if (key.length == 1 && typedText.length < 20) typedText += key;
  return false;
}

// FINALE stuff
let phrases = [], finaleRipples = [], hoveredPhrase = -1;
let finaleStart = 0, warmX = 500, warmY = 300, totalInkPoints = 0;
function startFinale() {
  currentScene = "finale"; finaleStart = frameCount; warmX = mouseX; warmY = mouseY;
  finaleRipples = []; totalInkPoints = 0;
  for (let i = 0; i < allInkLines.length; i++) totalInkPoints += allInkLines[i].xs.length;
}
class Phrase {
  constructor(text, sound) {
    this.text =   text; this.sound = sound; this.homeX = random(100, 900);
    this.homeY = random(80, 520); this.offset = random(6); this.size = random(16, 24); this.x = 0;
    this.y = 0; this.glow = 0;
  }
  isOver() { return abs(mouseX - this.x) < this.text.length * this.size / 4 && abs(mouseY - this.y) < this.size; }
  update() {
    let driftX = this.homeX + sin(frameCount / 100 + this.offset) * 15;
    let driftY = this.homeY + cos(frameCount / 80 + this.offset) * 10;
    let pull = 0;
    let d = dist(driftX, driftY, mouseX, mouseY);
    if (d < 260) pull = map(d, 260, 0, 0, 1);
    let angle = this.offset + frameCount / 120;
    this.x = driftX * (1 - pull) + (mouseX + cos(angle) * 120) * pull;
    this.y = driftY * (1 - pull) + (mouseY + sin(angle) * 90) * pull;
    if (this.glow > 0) this.glow--;
  }
  show(hovered, reveal) {
    noStroke(); textAlign(CENTER, CENTER);
    if (hovered) { fill(20, 35, 58, 255 * reveal); textSize(this.size * 1.5); }
    else { fill(20 + this.glow * 5, 35, 58, (100 + this.glow * 5) * reveal); textSize(this.size); }
    text(this.text, this.x, this.y);
  }
}
function revealAmount(x, y) {
  let radius = (frameCount - finaleStart) * 7;
  return constrain(map(radius - dist(x, y, warmX, warmY), 0, 120, 0, 1), 0, 1);
}
function drawFinale() {
  let frames = frameCount - finaleStart;
  background(5); noStroke(); fill(235); textSize(52);
  textAlign(CENTER, CENTER); text("404: VOICE NOT FOUND", 500, 150);
  // warm circle
  fill(241, 227, 200); ellipse(warmX, warmY, frames * 14); noFill(); stroke(243, 167, 18, 130);
  strokeWeight(5); ellipse(warmX, warmY, frames * 14);
  // handwriting redrawn
  let pointsToShow = constrain(map(frames, 110, 760, 0, totalInkPoints), 0, totalInkPoints);
  let counter = 0;
  strokeWeight(3); stroke(29, 42, 90);
  for (let i = 0; i < allInkLines.length; i++) {
    for (let j = 1; j < allInkLines[i].xs.length; j++) {
      counter++;
      if (counter < pointsToShow) line(allInkLines[i].xs[j - 1], allInkLines[i].ys[j - 1] + 50, allInkLines[i].xs[j], allInkLines[i].ys[j] + 50);
    }
  }
  // phrases
  hoveredPhrase = -1;
  for (let i = 0; i < phrases.length; i++) {
    phrases[i].update();
    if (phrases[i].isOver()) hoveredPhrase = i;
  }
  for (let i = 0; i < phrases.length; i++) phrases[i].show(i == hoveredPhrase, revealAmount(phrases[i].x, phrases[i].y));
  // ripples make the phrases glow
  for (let i = finaleRipples.length - 1; i >= 0; i--) {
    finaleRipples[i].update();
    for (let j = 0; j < phrases.length; j++) {
      let d = dist(phrases[j].x, phrases[j].y, finaleRipples[i].x, finaleRipples[i].y);
      if (d >= finaleRipples[i].radius - 5 && d < finaleRipples[i].radius) phrases[j].glow = 30;
    }
    finaleRipples[i].show();
    if (finaleRipples[i].radius > 1000) finaleRipples.splice(i, 1);
  }
  noStroke(); fill(20, 35, 58, constrain(map(frames, 150, 260, 0, 255), 0, 255)); textSize(22);
  text("Voice found. Click a phrase to hear it. Click anywhere else for a ripple.", 500, 30);
  backButton.show(false);
}
function playPhrase(n) {
  stopAllSounds(); phrases[n].sound.play();
}

function mousePressed() {
  startAudio();
  if (currentScene == "home") {
    if (searchButton.isOver()) submitSearch();
    let names = ["letter", "earphones", "music"];
    for (let i = 0; i < 3; i++) if (partsRestored[i] && iconButtons[i].isOver()) currentScene = names[i];
    if (countRestored() == 3 && diaryButton.isOver()) startFinale();
  } else if (currentScene == "finale") {
    if (backButton.isOver()) { stopAllSounds(); currentScene = "home"; }
    else if (hoveredPhrase >= 0) {
      playPhrase(hoveredPhrase);
      finaleRipples.push(new Ripple(phrases[hoveredPhrase].x, phrases[hoveredPhrase].y, color(20, 35, 58)));
    } else finaleRipples.push(new Ripple(mouseX, mouseY, color(20, 35, 58)));
  } else if (backButton.isOver()) leaveScene();
  else if (currentScene == "letter") {
    if (isOnPaper()) {
      currentInk = new Ink(); currentInk.addPoint(mouseX, mouseY); inkLines.push(currentInk);
      allInkLines.push(currentInk);
    }
  } else if (currentScene == "earphones") pressEarphones();
  else if (currentScene == "music") pressMusic();
}
function leaveScene() {
  stopAllSounds();
  if (countRestored() == 3) startFinale();
  else currentScene = "home";
}
// sound 
function startAudio() {
  userStartAudio();
  if (audioStarted == false) { speechVoice.start(); musicVoice.start(); drumVoice.start(); audioStarted = true; }
}
function stopAllSounds() {
  speechVoice.stop(); musicVoice.stop(); drumVoice.stop();
  for (let i = 0; i < phrases.length; i++) phrases[i].sound.stop();
  speechIndex = speechWords.length; currentTrack = -1;
}
