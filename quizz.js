/**@type {HTMLElement} */

//Partie du renseignement des informations persos
const startDiv=document.getElementById('start');
const startBtn=document.getElementById('startBtn');
const prenom=document.getElementById('prenom');
const nom=document.getElementById('nom');

let firstName="";
let lastName="";
let questions = [];
// À mettre avec tes autres variables en haut
let meilleurScore = localStorage.getItem('meilleurScore');
if(meilleurScore === null) meilleurScore = 0;
else meilleurScore = parseInt(meilleurScore); // Convertir string → 

startBtn.addEventListener('click', async () => {
    firstName=prenom.value.trim();
    lastName=nom.value.trim();

    if(firstName === "" || lastName === ""){
        alert("Veuillez remplir les champs!!")
        return;
    }
    sessionStorage.setItem('prenom', firstName);
    sessionStorage.setItem('nom', lastName);

    startDiv.style.display="none";
    document.getElementById('quizz').style.display='block';
    await chargerQuestions();
    ajoutQuestion();
})

//Changement du mode
const mode=document.getElementById('clairSombre')
const nomMode=document.getElementById('nomMode');


mode.addEventListener('change', () => {
    document.body.classList.toggle('sombreBody', mode.checked);
    nomMode.textContent = mode.checked ? "Mode Clair" : "Mode Sombre";
});



//Les selecteurs
const questionEl=document.getElementById('question'); //La zone de la question 
const answerEl=document.querySelectorAll('.answer'); //L'ensemble des reponses
const nextBtn=document.getElementById('next'); //Le bouton qui permet de passer a la question suivante
const result=document.getElementById('result'); //zone du score et de l'actualisation
const scoreEl=document.getElementById('score'); //Zone ou on affcihe le score
const nbQuestions=document.getElementById('nbQuestions');
const points=document.getElementById('points');
const loader=document.getElementById('loader');

let nbPoints=0; //le nombre de points marqué
loader.value=1; //Initialiser le loader
loader.max=questions.length; //Changer la taille maximale
//Fonction d'ajout de la question dans la zone des question
//La question courante et le scoree
let currentQuestion=0;

 // Tableau vide, sera rempli par l'API

async function chargerQuestions(){
    try {
        const response = await fetch('questions/questions.json');
        const data = await response.json();

        // Mélanger les réponses
        questions = data.map(q => ({
            question: q.question,
            answer: q.answer.sort(() => Math.random() - 0.5),
            correct: q.correct
        }));
        questions.sort(() => Math.random() - 0.5);
        loader.max = questions.length;

    } catch(error){
        console.error("Erreur :", error);
        alert("Impossible de charger les questions.");
    }
}

function ajoutQuestion(){
    const q=questions[currentQuestion];
    nbQuestions.textContent='Question '+(currentQuestion+1) + '/'+ questions.length;
    points.textContent='Points: '+nbPoints+' points';
    
    questionEl.textContent=q.question;
    
    answerEl.forEach((btn, index) => {
        btn.textContent=q.answer[index];
        btn.classList.remove('correct', 'wrong');
        btn.disabled = false; 
    })
}


//  Les listeners sont attachés une seule fois
answerEl.forEach((btn) => {
    btn.addEventListener('click', () => {
        const selected = btn.textContent;
        const correct  = questions[currentQuestion].correct;

        if (selected === correct) {
            btn.classList.add('correct');
            nbPoints+=10;
            points.textContent='Points: '+nbPoints+' points'
        } else {
            btn.classList.add('wrong');
            //  Afficher la bonne réponse visuellement
            answerEl.forEach(b => {
                if (b.textContent === correct)
                    b.classList.add('correct');
            });
        }

        // Bloquer tous les boutons après un choix
        answerEl.forEach(b => b.disabled = true);
    });
});


nextBtn.addEventListener('click', () => {
    currentQuestion++;

    if(currentQuestion < questions.length){
        loader.value++;
        ajoutQuestion();
    }
    else{
        regarderResultat();
    }

})

function regarderResultat(){
    const firstName = sessionStorage.getItem('prenom');
    const lastName = sessionStorage.getItem('nom');

    // Comparer et sauvegarder si meilleur
    if(nbPoints > meilleurScore){
        meilleurScore = nbPoints;
        localStorage.setItem('meilleurScore', meilleurScore);
    }

    document.getElementById('quizz').style.display='none';
    result.style.display='block';
    scoreEl.innerHTML='Bravo <img src="Image/bombe-de-table.png" style="max-width: 30px; max-height: 30px;">'
        +firstName+' '+lastName+
        '<br><img src="Image/trophee.png" style="max-width: 40px; max-height: 40px;"> Score :'+ nbPoints + '/' + (questions.length*10)+
        '<br>🏆 Meilleur score : ' + meilleurScore + '/' + (questions.length * 10);
}

document.getElementById('restart').addEventListener('click', () => {
    currentQuestion=0;
    nbPoints=0;
    loader.value=1;
    nbQuestions.textContent=' ';
    points.textContent=' ';
    result.style.display='none';
    firstName=sessionStorage.getItem('prenom');
    lastName=sessionStorage.getItem('nom');
    document.getElementById('quizz').style.display='block';
    ajoutQuestion();
})

const prenomSauvegarde = sessionStorage.getItem('prenom');
const nomSauvegarde = sessionStorage.getItem('nom');

if(prenomSauvegarde && nomSauvegarde){
    firstName = prenomSauvegarde;
    lastName = nomSauvegarde;
    startDiv.style.display = 'none';
    document.getElementById('quizz').style.display = 'block';
    chargerQuestions().then(() => ajoutQuestion());
}