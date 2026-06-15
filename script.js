document.getElementById('reservationForm').addEventListener('submit', async function(event) {
    event.preventDefault();

    // 1. Récupération des données du formulaire
    const donneesFormulaire = {
        nom: document.getElementById('nom').value,
        pays: document.getElementById('pays').value,
        numero: document.getElementById('numeroTable').value,
        document: document.getElementById('document').value
    };

    // 2. Envoi de la requête au serveur Node.js
    try {
        const reponse = await fetch('/reserver', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(donneesFormulaire)
        });

        const resultat = await reponse.json();

        if (reponse.ok) {
            // Affichage du ticket de succès
            afficherTicket(donneesFormulaire, resultat.numero, resultat.code);
        } else {
            // Affichage du ticket d'erreur (Refus)
            afficherErreur(resultat.message, donneesFormulaire.numero);
        }

    } catch (erreur) {
        // Message d'erreur réseau entièrement en arabe
        alert("خطأ: الخادم غير مفعّل! يرجى التحقق من تشغيل النظام.");
    }
});

// Affiche le ticket bleu officiel en cas de succès
function afficherTicket(info, vraiNumero, codeSecurite) {
    document.getElementById('reservationForm').style.display = 'none';
    document.querySelector('h1').innerText = "تذكرتك الرسمية";
    document.querySelector('p').innerText = "تم تأكيد الحجز بنجاح ";

    const zoneResultat = document.getElementById('resultat');
    const infoTicket = document.getElementById('ticketInfo');

    // On transforme la valeur de l'option (ex: "certificat") en texte arabe propre pour le ticket
    let documentArabe = info.document;
    if (info.document === 'tadrage') documentArabe = 'تدرج الدراسة';
    if (info.document === 'certificat') documentArabe = 'شهادة قيد';
    if (info.document === 'releve') documentArabe = 'كشف النقاط';

    infoTicket.innerHTML = `
        <div style="text-align: right; background: white; padding: 15px; border-radius: 8px; color: #2c3e50; border: 2px solid #3498db;" dir="rtl">
            <p><strong>الاسم:</strong> ${info.nom}</p>
            <p><strong>بلد المنشأ:</strong> ${info.pays}</p>
            <p><strong>رقم السجل (ID):</strong> ${info.numero}</p>
            <p><strong>رمز الأمان:</strong> ${codeSecurite}</p>
            <p><strong>الوثيقة:</strong> ${documentArabe}</p>
            <hr style="border: 0; border-top: 1px solid #3498db; margin: 10px 0;">
            <p style="text-align: center; font-size: 24px; color: #e74c3c; margin: 10px 0;">
                <strong>رقم الدور: #${vraiNumero}</strong>
            </p>
            <p style="font-size: 10px; text-align: center; color: #bdc3c7; margin-top: 15px;">
                تم التحقق بواسطة خادم المدرسة بتاريخ ${new Date().toLocaleDateString('ar-EG')}
            </p>
        </div>
        <button onclick="window.print()" style="margin-top: 15px; background: #2ecc71; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 5px; width: 100%; font-weight: bold; font-size: 16px;">طباعة التذكرة</button>
        <button onclick="location.reload()" style="margin-top: 10px; background: #95a5a6; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 5px; width: 100%; font-weight: bold; font-size: 16px;">رجوع</button>
    `;

    zoneResultat.style.display = 'block';
}

// Affiche l'étiquette de refus en cas d'erreur
function afficherErreur(message, numTable) {
    document.getElementById('reservationForm').style.display = 'none';
    
    document.querySelector('h1').innerText = "تم رفض الطلب";
    document.querySelector('p').innerText = ""; 

    const zoneResultat = document.getElementById('resultat');
    const infoTicket = document.getElementById('ticketInfo');

    infoTicket.innerHTML = `
        <div style="text-align: right; background: white; padding: 15px; border-radius: 8px; color: #2c3e50; border: 2px solid #e74c3c;" dir="rtl">
            <p style="text-align: center; font-size: 20px; color: #e74c3c; margin-top: 5px; font-weight: bold;">
                🛑 الحجز متوقف
            </p>
            <hr style="border: 0; border-top: 1px solid #e74c3c; margin: 10px 0;">
            
            <p><strong>الحالة:</strong> غير مصرح به</p>
            <p><strong>رقم السجل (ID):</strong> ${numTable}</p>
            <p><strong>السبب:</strong> تم رفض الطلب من قبل الخادم</p>
            
            <hr style="border: 0; border-top: 1px solid #e74c3c; margin: 10px 0;">
            
            <p style="text-align: center; font-size: 18px; color: #e74c3c; margin: 15px 0; font-weight: bold; line-height: 1.4;">
                           عذرًا، يوجد حجز مسجل مسبقًا بهذا الرقم.
            </p>
            
            <p style="font-size: 11px; text-align: center; color: #95a5a6; margin-top: 15px; line-height: 1.3;">
                <em>ملاحظة: لضمان النظام، لا يسمح النظام إلا بحجز نشط واحد فقط لكل طاولة.</em>
            </p>
        </div>
        
        <button onclick="location.reload()" style="margin-top: 15px; background: #e74c3c; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 5px; width: 100%; font-weight: bold; font-size: 16px;">إعادة المحاولة</button>
    `;

    zoneResultat.style.display = 'block';
}