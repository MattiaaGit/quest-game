const ROLES = {
    cleric: 
    {   
        nome: "Sacerdote", 
        fazione: "bene", 
        obiettivo: "Completare 3 missioni con successo.", 
        poteri: "Vede la fazione del primo Leader all'inizio della partita.", 
        conoscenza: "" 
    },

    youth: 
    { 
        nome: "Giovane cavaliere", 
        fazione: "bene", 
        obiettivo: "Completare 3 missioni con successo.", 
        poteri: "Deve fallire la missione se viene colpito dal token magico.", 
        conoscenza: "Nessuna." 
    },

    loyal_servant: 
    { 
        nome: "Cavaliere", 
        fazione: "bene", 
        obiettivo: "Completare 3 missioni con successo.", 
        poteri: "Nessuno.", 
        conoscenza: "Nessuna." 
    },

    duke: 
    {
        nome: "Duca", 
        fazione: "bene", 
        obiettivo: "Completare 3 missioni con successo.", 
        poteri: "Può rimuovere una votazione nella fase finale del gioco.", 
        conoscenza: "Nessuna." 
    },

    archduke: 
    { 
        nome: "Arciduca", 
        fazione: "bene", 
        obiettivo: "Completare 3 missioni con successo.", 
        poteri: "Può cambiare una votazione nella fase finale del gioco dopo la scoperta dei membri del male.", 
        conoscenza: "Nessuna." 
    },

    troublemaker: 
    { 
        nome: "Furfante", 
        fazione: "bene", 
        obiettivo: "Completare 3 missioni.", 
        poteri: "Deve mentire sulla sua fazione qundo interrogato dall'amuleto.", 
        conoscenza: "Nessuna." 
    },

    morgana: 
    { 
        nome: "Strega", 
        fazione: "male", 
        obiettivo: "Sabotare 3 missioni.", 
        poteri: "Il token magico non ha effetto su di lei.", 
        conoscenza: "" 
    },

    blind_hunter: 
    { 
        nome: "Cacciatore Cieco", 
        fazione: "male", 
        obiettivo: "Sabotare 3 missioni.", 
        poteri: "Può attivare la caccia finale durante l'ultima missione.", 
        conoscenza: "Nessuna." 
    },

    scion: 
    { 
        nome: "Erede malvagio", 
        fazione: "male", 
        obiettivo: "Sabotare 3 missioni.", 
        poteri: "Viene visto solo dalla strega.", 
        conoscenza: "Nessuna." 
    },

    minion: 
    { 
        nome: "Sgherro", 
        fazione: "male", 
        obiettivo: "Sabotare 3 missioni.", 
        poteri: "Nessuno.", 
        conoscenza: "" 
    }
};

let sessionData = null;
let assignedRoles = {};

window.addEventListener('load', () => {
    const hash = window.location.hash.substring(1);
    if (!hash) {
        document.getElementById('master-setup').style.display = 'block';
    } else {
        document.getElementById('role-login').style.display = 'block';
        try {
            sessionData = JSON.parse(decodeURIComponent(atob(hash)));
            inizializza(sessionData.players, sessionData.game);
            document.getElementById('game-info').textContent = "ID Partita: " + sessionData.game;
        } catch (e) { console.error(e); }
    }
});

// Funzione di shuffle deterministico
const seededShuffle = (arr, seed) => {

    const result = [...arr];
    let state = (Math.imul(seed ^ (seed >>> 16), 0x85ebca6b) ^ 0x5DEECE66) | 0;
    for (let i = result.length - 1; i > 0; i--) {
        state = (Math.imul(state, 1103515245) + 12345) | 0;
        const ratio = (state >>> 0) / 0x100000000;
        const j = Math.floor(ratio * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
};

const inizializza = (nomi, seed) => {
    const n = nomi.length;

    const nomiShuffledPerLeader = seededShuffle(nomi, seed + 999);
    const primoLeader = nomiShuffledPerLeader[0];
    
    document.getElementById('ui-first-leader-overlay').textContent = "👑 Primo Leader: " + primoLeader.toUpperCase();

    let deck = [];
    switch (n) {
        case 4:
            deck = [...[ROLES.morgana, ROLES.blind_hunter], ...(seededShuffle([ROLES.loyal_servant, ROLES.youth, ROLES.cleric], seed).slice(0, 2))];
            break;

        case 5:
            deck = [...[ROLES.morgana, ROLES.blind_hunter, ROLES.minion], ...(seededShuffle([ROLES.loyal_servant, ROLES.youth, ROLES.cleric], seed).slice(0, 2))];
            break;

        case 6:
            deck = [ROLES.cleric, ROLES.youth, ROLES.morgana, ROLES.blind_hunter, ROLES.minion, ROLES.duke];
            break;

        case 7:
            deck = [ROLES.cleric, ROLES.youth, ROLES.morgana, ROLES.blind_hunter, ROLES.minion, ROLES.duke, ROLES.troublemaker];
            break;

        case 8:
            deck = [ROLES.cleric, ROLES.youth, ROLES.morgana, ROLES.blind_hunter, ROLES.minion, ROLES.duke, ROLES.troublemaker, ROLES.minion];
            break;

        case 9:
            deck = [ROLES.cleric, ROLES.youth, ROLES.morgana, ROLES.blind_hunter, ROLES.minion, ROLES.archduke, ROLES.troublemaker, ROLES.minion, ROLES.loyal_servant];
            break;

        case 10:
            deck = [ROLES.cleric, ROLES.youth, ROLES.morgana, ROLES.blind_hunter, ROLES.minion, ROLES.archduke, ROLES.troublemaker, ROLES.minion, ROLES.duke, ROLES.minion];
            break;
    }

    const sDeck = seededShuffle(deck, seed);
    const sNomi = seededShuffle(nomi, seed + 666); 

    assignedRoles = {};
    sNomi.forEach((nome, i) => { 
        assignedRoles[nome.toLowerCase()] = { ...sDeck[i], realName: nome }; 
    });
    processKnowledge(primoLeader);
};

const processKnowledge = (primoLeader) => {
    const players = Object.values(assignedRoles);
    players.forEach(p => {
        if (p.nome === "Strega" || p.nome === "Sgherro") {
            const evilPlayers = players.filter(a => (a.nome === "Cacciatore Cieco" || a.nome === "Sgherro" || a.nome === "Strega")).map(a => a.realName);
            p.conoscenza = evilPlayers.length ? "I membri del male sono: " + evilPlayers.join(", ").toUpperCase() : "Non ci sono membri del male.";
        }
        if (p.nome === "Sacerdote") {
            p.conoscenza = "La fazione del primo Leader è: " + assignedRoles[primoLeader.toLowerCase()].fazione.toUpperCase();
        }
    });
};

function generaLinkPartita() {
    const nomi = document.getElementById('nomiGiocatori').value.split('\n');
    const filtrati = nomi.map(n => n.trim()).filter(n => n !== "").map(n => n.toLowerCase());
    if (filtrati.length < 4 || filtrati.length > 10) return alert("Errore numero giocatori!");
    const info = { players: filtrati, game: Math.floor(Math.random() * 9999) };
    const hash = btoa(encodeURIComponent(JSON.stringify(info)));
    const baseUrl = window.location.href.split('#')[0];
    const finalUrl = baseUrl + "#" + hash;
    const anchor = document.getElementById('link-anchor');
    anchor.href = finalUrl;
    anchor.textContent = "Link partita";
    document.getElementById('link-box').style.display = 'block';
}

function showRoleCard() {
    const name = document.getElementById('player-name-input').value.trim().toLowerCase();
    const data = assignedRoles[name];
    if (!data) return alert("Nome non trovato!");
    document.getElementById('ui-name').textContent = data.nome;
    document.getElementById('ui-faction').textContent = "FAZIONE DEL " + data.fazione.toUpperCase();
    document.getElementById('ui-goal').textContent = data.obiettivo;
    document.getElementById('ui-power').textContent = data.poteri;
    document.getElementById('ui-knowledge').textContent = data.conoscenza || "Nessuna.";
    document.getElementById('role-card-ui').className = "role-card faction-" + (data.fazione === "bene" ? "good" : "evil");
    document.getElementById('role-login').style.display = 'none';
    document.getElementById('role-display').style.display = 'block';
}

function prossimaPartita() {
    if (!confirm("Rimescolare per tutti?")) return;
    sessionData.game += 1;
    const hash = btoa(encodeURIComponent(JSON.stringify(sessionData)));
    const baseUrl = window.location.href.split('#')[0];
    window.location.replace(baseUrl + "#" + hash);
    window.location.reload();
}




