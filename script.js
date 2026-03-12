const gameDB = {
    es: {
        play: "INICIAR HISTORIA", tasks_btn: "VER TAREAS",
        actionText: "Hay que",
        tasks: [
            { w: "BARRER", msg: "el piso", p: "Elimina polvo y ácaros.", s: "Usa la escoba hacia el centro." },
            { w: "LAVAR", msg: "la ropa", p: "Mantiene la higiene textil.", s: "Separa por colores y usa jabón." },
            { w: "TRAPEAR", msg: "el suelo", p: "Desinfecta superficies.", s: "Pasa el trapo húmedo en forma de S." },
            { w: "SACUDIR", msg: "los muebles", p: "Evita alergias por polvo.", s: "Usa un paño seco o microfibra." },
            { w: "ORDENAR", msg: "el cuarto", p: "Mejora la paz mental.", s: "Pon cada objeto en su lugar asignado." },
            { w: "FREGAR", msg: "los platos", p: "Evita bacterias en la cocina.", s: "Usa esponja, jabón y mucha agua." },
            { w: "TENDER", msg: "la cama", p: "Da orden visual al hogar.", s: "Estira bien las sábanas al despertar." },
            { w: "RECICLAR", msg: "la basura", p: "Ayuda al medio ambiente.", s: "Separa plástico, papel y vidrio." },
            { w: "PLANCHAR", msg: "las camisas", p: "Mejora tu imagen personal.", s: "Usa vapor y temperatura adecuada." },
            { w: "COCINAR", msg: "la cena", p: "Nutrición saludable.", s: "Sigue la receta y lava los vegetales." },
            { w: "LIMPIAR", msg: "los vidrios", p: "Permite entrar más luz.", s: "Usa papel periódico o un paño fino." },
            { w: "ASPIRAR", msg: "la alfombra", p: "Limpia profundamente las fibras.", s: "Pasa la máquina despacio por zonas." },
            { w: "ORGANIZAR", msg: "los libros", p: "Encuentra todo más rápido.", s: "Acomoda por tamaño o categoría." },
            { w: "DESINFECTAR", msg: "el baño", p: "Salud e higiene máxima.", s: "Usa cloro o productos especiales." },
            { w: "REGAR", msg: "las plantas", p: "Mantiene la vida y el oxígeno.", s: "Pon agua en la tierra, no en hojas." },
            { w: "DOBLAR", msg: "las toallas", p: "Ahorra espacio en el armario.", s: "Une las puntas y presiona fuerte." },
            { w: "CEPILLAR", msg: "al perro", p: "Evita pelos por toda la casa.", s: "Usa un peine especial suavemente." },
            { w: "PULIR", msg: "la madera", p: "Protege y da brillo.", s: "Aplica cera y frota con fuerza." },
            { w: "VACIAR", msg: "el tacho", p: "Evita malos olores.", s: "Saca la bolsa y pon una nueva." },
            { w: "BRILLAR", msg: "la plata", p: "Mantiene los adornos nuevos.", s: "Frota con líquido especial y algodón." }
        ]
    },
    en: {
        play: "START STORY", tasks_btn: "VIEW TASKS",
        actionText: "We need to",
        tasks: [
            { w: "SWEEP", msg: "the floor", p: "Removes dust.", s: "Sweep to center." },
            { w: "WASH", msg: "clothes", p: "Clean textiles.", s: "Separate colors." }
        ]
    }
};

let player = "Amigo", currentLvl = 0, score = 0, mistakes = 0, maxMistakes = 6;
let guessed = [], lang = "es", timer = 0, timerInterval;
const music = document.getElementById("bg-music");
const musicSource = document.getElementById("music-source");

document.getElementById("high-score").innerText = localStorage.getItem("goldRecord") || 0;

document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.onclick = () => {
        document.querySelector(".lang-btn.active").classList.remove("active");
        btn.classList.add("active");
        lang = btn.dataset.lang;
        document.getElementById("story-btn").innerText = gameDB[lang].play;
        document.getElementById("levels-btn").innerText = gameDB[lang].tasks_btn;
    };
});

document.getElementById("mute-btn").onclick = function() {
    music.muted = !music.muted;
    this.innerHTML = music.muted ? '<i class="fas fa-volume-mute"></i>' : '<i class="fas fa-volume-up"></i>';
};

document.getElementById("change-music").onclick = () => {
    let track = Math.floor(Math.random() * 3) + 1;
    musicSource.src = `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${track}.mp3`;
    music.load(); music.play();
};

document.getElementById("levels-btn").onclick = () => {
    renderLevelsGrid();
    document.getElementById("start-screen").classList.add("hidden");
    document.getElementById("levels-screen").classList.remove("hidden");
};

function renderLevelsGrid() {
    const grid = document.getElementById("levels-grid");
    grid.innerHTML = "";
    let unlocked = parseInt(localStorage.getItem("goldUnlocked")) || 1;
    for (let i = 1; i <= 20; i++) {
        const box = document.createElement("div");
        box.className = `lvl-box ${i > unlocked ? 'locked' : ''}`;
        box.innerHTML = i <= unlocked ? i : '<i class="fas fa-lock"></i>';
        box.onclick = () => { if(i <= unlocked) startLevel(i-1); };
        grid.appendChild(box);
    }
}

document.getElementById("story-btn").onclick = () => {
    player = document.getElementById("player-name").value || "Amigo";
    maxMistakes = parseInt(document.getElementById("difficulty-select").value);
    document.getElementById("max-mistakes").innerText = maxMistakes;
    music.play().catch(() => {});
    startLevel(0);
};

function startLevel(idx) {
    currentLvl = idx; mistakes = 0; guessed = []; timer = 0;
    document.getElementById("start-screen").classList.add("hidden");
    document.getElementById("levels-screen").classList.add("hidden");
    document.getElementById("game-screen").classList.remove("hidden");
    document.getElementById("mistake-count").innerText = "0";
    document.getElementById("trash-canvas").innerHTML = "";
    
    // MENSAJE DINÁMICO
    const task = gameDB[lang].tasks[idx];
    document.getElementById("char-speech").innerText = `${gameDB[lang].actionText} ${task.msg}, ${player}`;
    
    startTimer();
    renderLevel();
}

function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timer++;
        let m = Math.floor(timer/60).toString().padStart(2,'0');
        let s = (timer%60).toString().padStart(2,'0');
        document.getElementById("timer").innerText = `${m}:${s}`;
    }, 1000);
}

function renderLevel() {
    const task = gameDB[lang].tasks[currentLvl];
    const display = task.w.split("").map(l => guessed.includes(l) ? l : "_").join(" ");
    document.getElementById("word-display").innerText = display;
    if(!display.includes("_")) win();
    renderKeyboard();
}

function renderKeyboard() {
    const kb = document.getElementById("keyboard");
    kb.innerHTML = "";
    const alph = lang === "es" ? "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    alph.split("").forEach(l => {
        const btn = document.createElement("button");
        btn.innerText = l;
        btn.className = "key-btn";
        if(guessed.includes(l)) btn.disabled = true;
        btn.onclick = () => {
            if(gameDB[lang].tasks[currentLvl].w.includes(l)) {
                guessed.push(l);
            } else {
                mistakes++;
                document.getElementById("mistake-count").innerText = mistakes;
                addTrash();
                if(mistakes >= maxMistakes) lose();
            }
            renderLevel();
        };
        kb.appendChild(btn);
    });
}

function addTrash() {
    const span = document.createElement("span");
    span.className = "trash-sym";
    span.innerText = "💩";
    span.style.left = Math.random() * 80 + "%";
    span.style.top = Math.random() * 80 + "%";
    document.getElementById("trash-canvas").appendChild(span);
}

function win() {
    clearInterval(timerInterval);
    const task = gameDB[lang].tasks[currentLvl];
    score += Math.max(10, 100 - timer);
    document.getElementById("score-val").innerText = score;

    let unlocked = parseInt(localStorage.getItem("goldUnlocked")) || 1;
    if(currentLvl + 1 === unlocked) localStorage.setItem("goldUnlocked", unlocked + 1);
    localStorage.setItem("goldRecord", Math.max(score, localStorage.getItem("goldRecord") || 0));

    document.getElementById("edu-modal").classList.remove("hidden");
    document.getElementById("edu-title").innerText = "¡CONSEGUIDO!";
    document.getElementById("edu-purpose").innerText = task.p;
    document.getElementById("edu-steps").innerText = task.s;
}

function lose() {
    clearInterval(timerInterval);
    alert("¡PERDISTE! La casa está muy sucia.");
    location.reload();
}

document.getElementById("next-level-btn").onclick = () => {
    document.getElementById("edu-modal").classList.add("hidden");
    if(currentLvl < gameDB[lang].tasks.length - 1) startLevel(currentLvl + 1);
    else location.reload();
};