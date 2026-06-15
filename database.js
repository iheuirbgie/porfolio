const sqlite3 = require('sqlite3').verbose();

// Cela va créer un fichier nommé 'ecole.db' dans ton dossier
const db = new sqlite3.Database('./ecole.db');

db.serialize(() => {
    // Création de la table des élèves autorisés
    db.run(`CREATE TABLE IF NOT EXISTS eleves (
        id_table INTEGER PRIMARY KEY,
        nom TEXT NOT NULL
    )`);

    // Création de la table des réservations
    // Création de la table des réservations
    // Création de la table des réservations
    db.run(`CREATE TABLE IF NOT EXISTS reservations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nom TEXT,
        id_table INTEGER UNIQUE,
        security_code TEXT,
        document TEXT,
        date_reservation DATETIME DEFAULT (datetime('now', 'localtime')),
        FOREIGN KEY(id_table) REFERENCES eleves(id_table)
    )`);

     // =================================================================
    // SIMULATION COMPLÈTE DE L'ÉCOLE (Génération de milliers d'élèves)
    // =================================================================
    
    // 1. On lance une transaction pour que l'insertion de masse soit ultra rapide
    db.run("BEGIN TRANSACTION");

    const stmt = db.prepare("INSERT OR IGNORE INTO eleves (id_table, nom) VALUES (?, ?)");
    
    // On va simuler une école avec 1500 élèves inscrits !
    const nombreElevesSimulation = 1500;

    // Quelques prénoms pour rendre la simulation un peu plus réaliste
    const prenomsFictifs = ["Moussa", "Amadou", "Ibrahim", "Mariam", "Fatoumata", "Oumar", "Zainab", "Ali", "Sidi", "Aicha"];
    const nomsFictifs = ["Diallo", "Traoré", "Diakité", "Cissé", "Keita", "Kouyaté", "Sow", "Touré", "Dembélé", "Fofana"];

    for (let i = 1; i <= nombreElevesSimulation; i++) {
        // Optionnel : On génère un nom qui ressemble à quelque chose, ou un truc simple comme "Eleve 45"
        const prenomAleatoire = prenomsFictifs[i % prenomsFictifs.length];
        const nomAleatoire = nomsFictifs[(i * 3) % nomsFictifs.length];
        const nomComplet = `${prenomAleatoire} ${nomAleatoire} (${i})`; 
        
        // i sera l'id_table (de 1 à 1500)
        stmt.run(i, nomComplet);
    }

    stmt.finalize();

    // 2. On valide la transaction, toutes les données sont enregistrées d'un coup !
    db.run("COMMIT", (err) => {
        if (err) console.error("Erreur lors de la simulation de l'école :", err.message);
        else console.log(`[OK] Simulation d'école réussie : ${nombreElevesSimulation} élèves injectés.`);
    });
});

module.exports = db;