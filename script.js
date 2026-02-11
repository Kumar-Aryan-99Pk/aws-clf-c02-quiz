let questions = [];
let quizQuestions = [];
let current = 0;
let score = 0;
let selected = [];
let showScore = true;
let showingAnswer = false;

const quizUi = document.getElementById("quiz-ui");
const resultScreen = document.getElementById("result-screen");
const optionsDiv = document.getElementById("options");
const answerBox = document.getElementById("answer-box");
const scoreText = document.getElementById("score-text");
const progressFill = document.getElementById("progress-fill");
const toggleBtn = document.getElementById("toggle-score");
const questionEl = document.getElementById("question");

fetch("questions.json")
  .then(res => res.json())
  .then(data => {
    questions = data;
    initQuiz();
  });

function initQuiz() {
  current = 0;
  score = 0;
  shuffleArray(questions);
  quizQuestions = questions.slice(0, 75); 
  
  quizUi.style.display = "block";
  resultScreen.style.display = "none";
  showQuestion();
}

function showQuestion() {
  selected = [];
  showingAnswer = false;
  const q = quizQuestions[current];

  updateScoreBar();
  answerBox.innerText = "";
  document.getElementById("question").innerText = q.question;
  document.getElementById("progress").innerText = `Question ${current + 1} of ${quizQuestions.length}`;

  optionsDiv.innerHTML = "";
  const isMulti = q.answer.length > 1;

  q.options.forEach((opt, index) => {
    const letter = String.fromCharCode(65 + index);
    const label = document.createElement("label");
    label.className = "option";

    const input = document.createElement("input");
    input.type = isMulti ? "checkbox" : "radio";
    input.name = "option";
    input.value = letter;

    input.onchange = () => {
      if (isMulti) {
        if (input.checked) selected.push(letter);
        else selected = selected.filter(x => x !== letter);
      } else {
        selected = [letter];
      }
    };

    label.appendChild(input);
    label.append(`${letter}. ${opt}`);
    optionsDiv.appendChild(label);
  });
}

function showCorrectAnswer() {
  const q = quizQuestions[current];
  const correct = [...q.answer].sort();
  const user = [...selected].sort();

  const isCorrect = correct.length === user.length && 
                    correct.every((val, i) => val === user[i]);

  if (isCorrect) score++;
  updateScoreBar();

  const options = document.querySelectorAll(".option");
  options.forEach((opt, i) => {
    const letter = String.fromCharCode(65 + i);
    if (correct.includes(letter)) {
        opt.classList.add("correct");
    } else if (selected.includes(letter)) {
        opt.classList.add("wrong");
    }
  });

  answerBox.innerText = "Correct answer: " + correct.join(", ");
  showingAnswer = true;
}

function updateScoreBar() {
  const total = quizQuestions.length;
  const percentage = total === 0 ? 0 : ((score / total) * 100).toFixed(2);
  scoreText.innerText = `${percentage}% (${score}/${total})`;
  progressFill.style.width = percentage + "%";
}

function showResult() {
  quizUi.style.display = "none";
  resultScreen.style.display = "block";

  const total = quizQuestions.length;
  const percentage = ((score / total) * 100).toFixed(2);
  const passed = percentage >= 70;

  document.getElementById("result-stats").innerHTML = `
    <h2>Score: ${score} / ${total}</h2>
    <h2>Percentage: ${percentage}%</h2>
    <h2 style="color:${passed ? '#22c55e' : '#ef4444'}">
      ${passed ? "PASS" : "FAIL"}
    </h2>
  `;
}

// "Next" Logic
document.getElementById("next").onclick = () => {
  if (!showingAnswer) {
    if (selected.length === 0) return; 
    
    showCorrectAnswer();
  } else {
    current++;
    if (current < quizQuestions.length) {
      showQuestion();
    } else {
      showResult();
    }
  }
};

toggleBtn.onclick = () => {
  showScore = !showScore;
  const progressBar = document.querySelector(".progress-bar");
  scoreText.style.display = showScore ? "block" : "none";
  progressBar.style.display = showScore ? "block" : "none";
  toggleBtn.innerText = showScore ? "Hide Score" : "Show Score";
};

document.getElementById("retry-btn").onclick = initQuiz;

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

let isBold = false;
const weightBtn = document.getElementById("toggle-weight");


weightBtn.onclick = () => {
  isBold = !isBold;
  
  if (isBold) {
    questionEl.classList.add("bold-mode");
    weightBtn.innerText = "Decrease Weight";
  } else {
    questionEl.classList.remove("bold-mode");
    weightBtn.innerText = "Increase Weight";
  }
};