// 1. VARIABLES GLOBALES POUR ENREGISTRER LA SESSION
let currentAdminUser = "";
let currentAdminPassword = "";

// 2. GESTION DE LA CONNEXION (FORMULAIRE)
document.getElementById('formLogin').addEventListener('submit', async function(event) {
    event.preventDefault(); // Empêche la page de se recharger

    const user = document.getElementById('adminUser').value;
    const pass = document.getElementById('adminPassword').value;

    try {
        const reponse = await fetch('/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: user, password: pass })
        });

        const resultat = await reponse.json();

        if (reponse.ok && resultat.success) {
            currentAdminUser = user;
            currentAdminPassword = pass;

            // On cache la connexion et on montre le panneau secret
            document.getElementById('zone-connexion').style.display = 'none';
            document.getElementById('panneau-controle').style.display = 'block';

            // On charge immédiatement les réservations
            chargerListeReservations();
        } else {
            alert(resultat.message || "Accès refusé.");
        }
    } catch (erreur) {
        alert("Erreur de connexion avec le serveur.");
    }
});

// 3. RECUPERATION ET AFFICHAGE DES RESERVATIONS
async function chargerListeReservations() {
    try {
        const reponse = await fetch('/admin/liste', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: currentAdminUser, password: currentAdminPassword })
        });

        const resultat = await reponse.json();

        if (resultat.success) {
            const tbody = document.getElementById('listeReservations');
            tbody.innerHTML = "";

            resultat.data.forEach((res, index) => {
                const boutonId = `btn-supprimer-${res.id}`;

                // Traduction dynamique du nom du document lors de l'insertion dans la ligne
                let docAffiche = res.document || 'Non spécifié';
                const langueActive = localStorage.getItem('langueSelectionnee') || 'fr';
                if (traductions[langueActive] && traductions[langueActive].docs) {
                    if (res.document === 'tadrage') docAffiche = traductions[langueActive].docs.tadrage || 'تدرج الدراسة';
                    if (res.document === 'certificat') docAffiche = traductions[langueActive].docs.certificat || 'شهادة قيد';
                    if (res.document === 'releve') docAffiche = traductions[langueActive].docs.releve || 'كشف النقاط';
                }

                // Traduction du texte du bouton de suppression
                let texteBoutonSupprimer = "🗑️ DELETE";
                if (traductions[langueActive] && traductions[langueActive].btnTermine) {
                    texteBoutonSupprimer = traductions[langueActive].btnTermine;
                }

                const ligne = `
                    <tr>
                        <td><strong>#${index + 1}</strong></td>
                        <td>${res.nom}</td>
                        <td>Table ${res.id_table}</td>
                        <td style="color: #e74c3c; font-weight: bold;">${res.security_code || 'Aucun'}</td>
                        <td style="font-style: italic; color: #2c3e50; font-weight: bold;">${docAffiche}</td>
                        <td>${res.date_reservation ? res.date_reservation.split(' ')[1] : '00:00:00'}</td>
                        <td>
                            <button id="${boutonId}" style="background-color: #dc3545; color: white; border: none; padding: 5px 10px; cursor: pointer; border-radius: 4px;">${texteBoutonSupprimer}</button>
                        </td>
                    </tr>
                `;
                
                tbody.insertAdjacentHTML('beforeend', ligne);

                // Événement clic pour le bouton de suppression
                const btn = document.getElementById(boutonId);
                if (btn) {
                    btn.onclick = function() {
                        let texteConfirmation = `Marquer la réservation de ${res.nom} comme terminée ?`;
                        if (traductions[langueActive] && traductions[langueActive].confirmTermine) {
                            texteConfirmation = traductions[langueActive].confirmTermine.replace("{nom}", res.nom);
                        }

                        if (confirm(texteConfirmation)) {
                            fetch('/admin/supprimer', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    username: currentAdminUser || "admin",
                                    password: currentAdminPassword || "1234",
                                    id: res.id
                                })
                            })
                            .then(rep => rep.json())
                            .then(data => {
                                if (data.success) {
                                    alert(data.message);
                                    chargerListeReservations(); // Relance le chargement
                                } else {
                                    alert("Erreur : " + data.error);
                                }
                            })
                            .catch(err => alert("Erreur de connexion avec le serveur."));
                        }
                    };
                }
            });
        }
    } catch (erreur) {
        console.error("Erreur lors du chargement des réservations :", erreur);
    }
}

// 4. BARRE DE RECHERCHE RAPIDE MODIFIÉE POUR SUPPORTER LES TRADUCTIONS DYNAMIQUES
function verifierCode() {
    const codeAChasser = document.getElementById('searchCode').value.toUpperCase().trim();
    const tableHTML = document.getElementById('listeReservations');
    const lignes = tableHTML.getElementsByTagName('tr');
    const zoneResultat = document.getElementById('resultatVerification');

    // On récupère la langue sélectionnée par l'utilisateur
    const langueActive = localStorage.getItem('langueSelectionnee') || 'fr';
    const t = traductions[langueActive];

    let trouve = false;

    for (let i = 0; i < lignes.length; i++) {
        const celluleCode = lignes[i].getElementsByTagName('td')[3]; 
        if (celluleCode) {
            const texteCode = celluleCode.textContent || celluleCode.innerText;
            if (texteCode.trim() === codeAChasser) {
                const nomEleve = lignes[i].getElementsByTagName('td')[1].textContent; 
                const numTable = lignes[i].getElementsByTagName('td')[2].textContent; 
                const docEleve = lignes[i].getElementsByTagName('td')[4].textContent; 
                
                zoneResultat.style.color = "#2ecc71"; // Vert
                
                // Utilisation des clés du dictionnaire pour le ticket valide
                if (t && t.ticketValide) {
                    // Si tu utilises des variables dynamiques dans tes chaînes de traduction :
                    let message = t.ticketValide
                        .replace("{nom}", nomEleve)
                        .replace("{table}", numTable)
                        .replace("{doc}", docEleve);
                    zoneResultat.innerHTML = message;
                } else {
                    // Message de secours si la traduction est absente
                    zoneResultat.innerHTML = `✅ TICKET VALIDE : ${nomEleve} (${numTable}) - Document : ${docEleve}`;
                }
                
                trouve = true;
                break;
            }
        }
    }

    if (!trouve) {
        zoneResultat.style.color = "#e74c3c"; // Rouge
        // Utilisation de la clé pour le code invalide
        if (t && t.ticketInvalide) {
            zoneResultat.innerHTML = t.ticketInvalide;
        } else {
            zoneResultat.innerHTML = "رمز غير معروف أو غير صالح !";
        }
    }
}

function changerLangue(langue) {
    // Sauvegarde du choix de langue
    localStorage.setItem('langueSelectionnee', langue);

    // Inversion de l'interface pour l'arabe (RTL)
    if (langue === 'ar') {
        document.documentElement.dir = "rtl";
        document.documentElement.lang = "ar";
    } else {
        document.documentElement.dir = "ltr";
        document.documentElement.lang = langue;
    }

    const t = traductions[langue];
    if (!t) return;

    // Traduction de l'écran de Connexion
    if (document.getElementById('txt-titreConnexion')) document.getElementById('txt-titreConnexion').textContent = t.titreConnexion;
    if (document.getElementById('lbl-adminUser')) document.getElementById('lbl-adminUser').textContent = t.lblAdminUser;
    if (document.getElementById('lbl-adminPassword')) document.getElementById('lbl-adminPassword').textContent = t.lblAdminPassword;
    if (document.getElementById('btn-connexion')) document.getElementById('btn-connexion').textContent = t.btnConnexion;

    // Traduction du Panneau de Contrôle Admin
    if (document.getElementById('txt-titreAdmin')) document.getElementById('txt-titreAdmin').textContent = t.titreAdmin;
    if (document.getElementById('txt-bienvenueAdmin')) document.getElementById('txt-bienvenueAdmin').textContent = t.bienvenueAdmin;
    if (document.getElementById('txt-verifTicket')) document.getElementById('txt-verifTicket').textContent = t.verifTicket;
    if (document.getElementById('btn-verifier')) document.getElementById('btn-verifier').textContent = t.boutonVerifier;
    if (document.getElementById('txt-listeResa')) document.getElementById('txt-listeResa').textContent = t.listeResa;

    // Traduction des en-têtes du Tableau
    if (document.getElementById('th-passage')) document.getElementById('th-passage').textContent = t.thPassage;
    if (document.getElementById('th-nom')) document.getElementById('th-nom').textContent = t.thNom;
    if (document.getElementById('th-table')) document.getElementById('th-table').textContent = t.thTable;
    if (document.getElementById('th-code')) document.getElementById('th-code').textContent = t.thCode;
    if (document.getElementById('th-doc')) document.getElementById('th-doc').textContent = t.thDoc;
    if (document.getElementById('th-heure')) document.getElementById('th-heure').textContent = t.thHeure;
    if (document.getElementById('th-action')) document.getElementById('th-action').textContent = t.thAction;
    
    // Si la liste est déjà affichée lors du changement de langue, on rafraîchit pour traduire le tableau en direct
    if (currentAdminUser) {
        chargerListeReservations();
    }
}

// Lancement automatique au chargement
document.addEventListener("DOMContentLoaded", () => {
    const langueMeme = localStorage.getItem('langueSelectionnee') || 'fr';
    const select = document.getElementById('selectLangue');
    if (select) select.value = langueMeme;
    changerLangue(langueMeme);
});