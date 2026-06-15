 const express = require('express');
const cors = require('cors');
const db = require('./database'); // On importe notre cerveau SQL
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('.'));
// Route principale pour réserver
// Fonction pour générer un code de sécurité court (3 caractères)
function generateSecurityCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // On enlève le 'O' et le '1' pour éviter les confusions
    let code = '';
    for (let i = 0; i < 3; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}
 app.post('/reserver', (req, res) => {

    // CORRECTION 1 : On extrait bien le document envoyé par l'utilisateur ici
    const { nom, numero, document } = req.body; 

    // ÉTAPE 1 : Vérifier si l'élève existe dans la liste officielle
    db.get("SELECT * FROM eleves WHERE id_table = ?", [numero], (err, eleve) => {
        if (err) return res.status(500).json({ message: "Erreur serveur" });

        if (!eleve) {
            return res.status(403).json({
                message: "Accès refusé : Ce numéro de table n'est pas enregistré dans le système de l'école."
            });
        }

        // ÉTAPE 2 : Vérifier si ce numéro a déjà réservé
        db.get("SELECT * FROM reservations WHERE id_table = ?", [numero], (err, reservation) => {
            if (err) return res.status(500).json({ message: "Erreur serveur" });
            if (reservation) return res.status(400).json({ message: "Vous avez déjà une réservation active." });

            // ÉTAPE 3 : Tout est OK, on génère le code et on enregistre
        const securityCode = generateSecurityCode();
        
        // On récupère la date et l'heure locale du serveur au format ISO
        const dateActuelle = new Date().toLocaleString("sv-SE"); // Donne un format propre : YYYY-MM-DD HH:MM:SS

        const query = "INSERT INTO reservations (nom, id_table, security_code, document, date_reservation) VALUES (?, ?, ?, ?, ?)";
        
        db.run(query, [nom, numero, securityCode, req.body.document, dateActuelle], function(err) {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: "Erreur lors de l'enregistrement" });
            }

            // On renvoie le ticket avec le code au téléphone
            res.json({
                success: true,
                numero: this.lastID,
                code: securityCode
            });
        });
            
        }); // Ferme le db.get de l'étape 2
    }); // Ferme le db.get de l'étape 1
}); // Ferme le app.post
// ==========================================
// ESPACE ADMINISTRATEUR (SÉCURISÉ)
// ==========================================

// 1. Route pour la connexion de l'admin
app.post('/admin/login', (req, res) => {
    const { username, password } = req.body;

    // Ici, on définit l'identifiant et le mot de passe secrets
    // Tu pourras changer "admin" et "1234" par ce que tu veux !
    if (username === "admin" && password === "1234") {
        return res.json({ success: true, message: "Connexion réussie !" });
    } else {
        return res.status(401).json({ success: false, message: "Identifiant ou mot de passe incorrect." });
    }
});

// 2. Route pour récupérer TOUTES les réservations de la base SQL
app.post('/admin/liste', (req, res) => {
    const { username, password } = req.body;

    // PROTECTION SÉCURITÉ : Si ce n'est pas le bon admin, on refuse de donner les données
    if (username !== "admin" || password !== "1234") {
        return res.status(401).json({ error: "Accès refusé" });
    }

    // Si c'est le bon admin, on va chercher toutes les lignes dans SQLite
    db.all("SELECT * FROM reservations ORDER BY date_reservation ASC", [], (err, lignes) => {
        if (err) return res.status(500).json({ error: "Erreur serveur SQL" });
        res.json({ success: true, data: lignes });
    });
});
// Route pour supprimer une réservation quand elle est terminée
app.post('/admin/supprimer', (req, res) => {
    const { username, password, id } = req.body;

    // SÉCURITÉ : On vérifie que c'est bien l'admin qui demande la suppression
    if (username !== "admin" || password !== "1234") {
        return res.status(401).json({ error: "Accès refusé" });
    }

    const query = "DELETE FROM reservations WHERE id = ?";
    
    db.run(query, [id], function(err) {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Erreur lors de la suppression" });
        }
        
        res.json({ success: true, message: "Réservation supprimée avec succès !" });
    });
});
const PORT = 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
    console.log(`📱 Accessible sur ton téléphone via ton adresse IP sur le port ${PORT}`);
});
 