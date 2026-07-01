/** @type {HTMLElement} */
 
// ── Accueil ──────────────────────────────────────────────
const startDiv   = document.getElementById('start');
const startBtn   = document.getElementById('startBtn');
const prenom     = document.getElementById('prenom');
const nom        = document.getElementById('nom');
const nbQChoix   = document.getElementById('nbQuestionsChoix');
 
let firstName = "";
let lastName  = "";
let questions = [];
let nbQuestionsVoulues = 10;
 
// Meilleur score
let meilleurScore = localStorage.getItem('meilleurScore');
meilleurScore = meilleurScore === null ? 0 : parseInt(meilleurScore);
 
// ── Démarrage ────────────────────────────────────────────
startBtn.addEventListener('click', async () => {
    firstName = prenom.value.trim();
    lastName  = nom.value.trim();
 
    if (firstName === "" || lastName === "") {
        alert("Veuillez remplir les champs !");
        return;
    }
 
    const valeur = nbQChoix.value;
    nbQuestionsVoulues = valeur === 'all' ? null : parseInt(valeur);
 
    sessionStorage.setItem('prenom', firstName);
    sessionStorage.setItem('nom', lastName);
 
    startDiv.style.display = 'none';
    document.getElementById('quizz').style.display = 'block';
    await chargerQuestions();
    ajoutQuestion();
});
 
// ── Mode sombre ──────────────────────────────────────────
const mode    = document.getElementById('clairSombre');
const nomMode = document.getElementById('nomMode');
 
mode.addEventListener('change', () => {
    document.body.classList.toggle('sombreBody', mode.checked);
    nomMode.textContent = mode.checked ? "Mode Clair" : "Mode Sombre";
});
 
// ── Sélecteurs ───────────────────────────────────────────
const questionEl = document.getElementById('question');
const answerEl   = document.querySelectorAll('.answer');
const nextBtn    = document.getElementById('next');
const result     = document.getElementById('result');
const scoreEl    = document.getElementById('score');
const nbQuestionsEl = document.getElementById('nbQuestions');
const pointsEl   = document.getElementById('points');
const loader     = document.getElementById('loader');
const timerEl    = document.getElementById('timerEl');
const timerBar   = document.getElementById('timer-bar');
const wrapper    = document.getElementById('question-wrapper');
 
let nbPoints       = 0;
let currentQuestion = 0;
let bonnes         = 0;
let mauvaises      = 0;
let sautees        = 0;
 
// ── Timer ────────────────────────────────────────────────
const TIMER_DUREE = 15;
let timerInterval = null;
let tempsRestant  = TIMER_DUREE;
 
function demarrerTimer() {
    clearInterval(timerInterval);
    tempsRestant = TIMER_DUREE;
    timerEl.textContent = tempsRestant;
    timerBar.style.width = '100%';
    timerBar.style.backgroundColor = '#4caf50';
 
    timerInterval = setInterval(() => {
        tempsRestant--;
        timerEl.textContent = tempsRestant;
        const pct = (tempsRestant / TIMER_DUREE) * 100;
        timerBar.style.width = pct + '%';
 
        // Couleur selon le temps restant
        if (tempsRestant <= 5)       timerBar.style.backgroundColor = '#e74c3c';
        else if (tempsRestant <= 10) timerBar.style.backgroundColor = '#f39c12';
        else                          timerBar.style.backgroundColor = '#4caf50';
 
        if (tempsRestant <= 0) {
            clearInterval(timerInterval);
            // Temps écoulé → bloquer et passer
            sautees++;
            answerEl.forEach(b => b.disabled = true);
            // Montrer la bonne réponse
            answerEl.forEach(b => {
                if (b.textContent === questions[currentQuestion].correct)
                    b.classList.add('correct');
            });
            nextBtn.disabled = false;
        }
    }, 1000);
}
 
function arreterTimer() {
    clearInterval(timerInterval);
}
 
// ── Chargement des questions ──────────────────────────────
async function chargerQuestions() {
    try {
        const response = await fetch('questions/questions.json');
        const data     = await response.json();
 
        let melangees = data.map(q => ({
            question: q.question,
            answer:   q.answer.sort(() => Math.random() - 0.5),
            correct:  q.correct
        }));
        melangees.sort(() => Math.random() - 0.5);
 
        // Limiter selon le choix
        if (nbQuestionsVoulues !== null && nbQuestionsVoulues < melangees.length) {
            questions = melangees.slice(0, nbQuestionsVoulues);
        } else {
            questions = melangees;
        }
 
        loader.max   = questions.length;
        loader.value = 1;
 
    } catch (error) {
        console.error("Erreur :", error);
        alert("Impossible de charger les questions.");
    }
}
 
// ── Affichage d'une question ──────────────────────────────
function ajoutQuestion() {
    const q = questions[currentQuestion];
    nbQuestionsEl.textContent = 'Question ' + (currentQuestion + 1) + '/' + questions.length;
    pointsEl.textContent      = 'Points: ' + nbPoints + ' points';
 
    // Animation d'entrée
    wrapper.classList.remove('slide-in');
    void wrapper.offsetWidth; // reflow pour relancer l'animation
    wrapper.classList.add('slide-in');
 
    questionEl.textContent = q.question;
    answerEl.forEach((btn, index) => {
        btn.textContent = q.answer[index];
        btn.classList.remove('correct', 'wrong');
        btn.disabled = false;
    });
 
    nextBtn.disabled = true;
    demarrerTimer();
}
 
// ── Réponses ─────────────────────────────────────────────
answerEl.forEach((btn) => {
    btn.addEventListener('click', () => {
        arreterTimer();
        const selected = btn.textContent;
        const correct  = questions[currentQuestion].correct;
 
        if (selected === correct) {
            btn.classList.add('correct');
            nbPoints += 10;
            bonnes++;
            pointsEl.textContent = 'Points: ' + nbPoints + ' points';
        } else {
            btn.classList.add('wrong');
            mauvaises++;
            answerEl.forEach(b => {
                if (b.textContent === correct) b.classList.add('correct');
            });
        }
 
        answerEl.forEach(b => b.disabled = true);
        nextBtn.disabled = false;
    });
});
 
// ── Suivant ──────────────────────────────────────────────
nextBtn.addEventListener('click', () => {
    currentQuestion++;
    if (currentQuestion < questions.length) {
        loader.value++;
        ajoutQuestion();
    } else {
        arreterTimer();
        regarderResultat();
    }
});
 
// ── Résultat ─────────────────────────────────────────────
function regarderResultat() {
    const fn = sessionStorage.getItem('prenom');
    const ln = sessionStorage.getItem('nom');
 
    if (nbPoints > meilleurScore) {
        meilleurScore = nbPoints;
        localStorage.setItem('meilleurScore', meilleurScore);
    }
 
    document.getElementById('quizz').style.display = 'none';
    result.style.display = 'block';
 
    scoreEl.innerHTML =
        '🎉 Bravo ' + fn + ' ' + ln + ' !' +
        '<br>🏆 Score : ' + nbPoints + '/' + (questions.length * 10) ;
 
    document.getElementById('statBonnes').textContent    = '✅ ' + bonnes    + ' bonne(s)';
    document.getElementById('statMauvaises').textContent = '❌ ' + mauvaises + ' mauvaise(s)';
    document.getElementById('statSautees').textContent   = '⏭️ ' + sautees   + ' sans réponse';
}
 
// ── Recommencer ──────────────────────────────────────────
document.getElementById('restart').addEventListener('click', async () => {
    currentQuestion = 0;
    nbPoints        = 0;
    bonnes          = 0;
    mauvaises       = 0;
    sautees         = 0;
    loader.value    = 1;
    nbQuestionsEl.textContent = ' ';
    pointsEl.textContent      = ' ';
    result.style.display      = 'none';
 
    document.getElementById('quizz').style.display = 'block';
    await chargerQuestions();
    ajoutQuestion();
});
 
// ── Session sauvegardée ───────────────────────────────────
const prenomSauvegarde = sessionStorage.getItem('prenom');
const nomSauvegarde    = sessionStorage.getItem('nom');
 
if (prenomSauvegarde && nomSauvegarde) {
    firstName = prenomSauvegarde;
    lastName  = nomSauvegarde;
    startDiv.style.display = 'none';
    document.getElementById('quizz').style.display = 'block';
    chargerQuestions().then(() => ajoutQuestion());
}