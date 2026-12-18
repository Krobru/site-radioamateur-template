# 📡 Site radioamateur — modèle gratuit

Modèle de site personnel pour radioamateur ou club, issu du site de **ON5EE** (https://on5ee.be).
Gratuit, sans publicité, **sans traceur ni cookie**, sans base de données, sans photo. Hébergement gratuit sur **GitHub Pages**.

Contenu : design moderne « IA / console SDR » bleu sur noir, avec un fin liseré dégradé jaune-vert fluo → bleu électrique ; bandeau d'accueil avec votre indicatif en dégradé et une barre de télémétrie en direct (heures UTC et locale, température au QTH, soleil et ligne grise), easter egg « CQ » qui ouvre le formulaire QSL ; bascule **FR/EN** (français par défaut), station, relais, outils (locator, Morse), liens **WebSDR**, température au QTH (Open-Meteo, d'après le locator), tableau des **bandes HF ouvertes** (sans requête tierce depuis le navigateur), **carte QSL interactive + demande d'e-QSL** avec confirmation automatique bilingue, formulaire de contact, bouton de don PayPal, mentions légales, articles APRS et packet radio.

> Toutes vos informations se trouvent dans **un seul fichier : `config.js`**. Pas besoin de savoir coder.

---

## Pas à pas (sans savoir coder)

### 1. Créer un compte GitHub
Allez sur https://github.com/signup et créez un compte gratuit. Votre pseudo apparaîtra dans l'adresse du site (`https://pseudo.github.io/...`).

### 2. Copier le modèle
En haut de cette page, cliquez sur le bouton vert **Use this template → Create a new repository**
(ou sur **Fork** si le bouton n'apparaît pas).
- *Repository name* : par exemple votre indicatif en minuscules (`on0xxx`).
- Choisissez **Public**, puis **Create repository**.

### 3. Mettre vos informations dans `config.js`
1. Dans **votre** dépôt, cliquez sur le fichier `config.js`, puis sur l'icône ✏️ (*Edit this file*).
2. Remplacez les valeurs **entre guillemets** : indicatif, ancien indicatif, prénom, locator, e-mail, adresse du site, lien PayPal, club, relais, liste du matériel (`STATION`).
   - `WX_LABEL` : le nom affiché pour la température (par ex. votre ville ou « QTH »). Mettez `""` pour masquer la température.
   - La température est calculée au **centre de votre locator** Maidenhead (pas une adresse précise).
   - Gardez les guillemets `"..."` et les virgules en fin de ligne.
   - Les fréquences s'écrivent avec un **point** : `438.750`.
3. Cliquez sur **Commit changes…** puis **Commit changes**.

Pour supprimer une section (par ex. le relais si vous n'en gérez pas, ou l'ancien indicatif) : ouvrez `index.html` avec ✏️, cherchez la section (`<section id="relais">`) et supprimez-la jusqu'au `</section>` correspondant. Pour retirer aussi le lien dans le menu, supprimez la ligne `<li><a href="#relais"...`. Même principe pour la section WebSDR (`#websdr`).

### 4. Mettre le site en ligne (GitHub Pages)
1. Dans votre dépôt : **Settings → Pages**.
2. *Source* : **Deploy from a branch** ; *Branch* : **main** et **/ (root)** → **Save**.
3. Après 1 à 2 minutes, l'adresse s'affiche en haut : `https://pseudo.github.io/nom-du-depot/`.
4. Reportez cette adresse dans `config.js` (`SITE_URL` et `DOMAIN`).
5. Adaptez aussi l'URL dans `robots.txt` et `sitemap.xml` (ces deux fichiers ne lisent pas `config.js`).

### 5. Activer les formulaires (FormSubmit)
Les formulaires de contact et de QSL utilisent le service gratuit [FormSubmit](https://formsubmit.co), qui envoie les messages à l'adresse `EMAIL` de `config.js`.
1. Ouvrez votre site en ligne et envoyez-vous **un premier message** via le formulaire de contact (ou de QSL).
2. FormSubmit vous envoie un e-mail **« Activate Form »** : cliquez sur le lien (regardez aussi dans les courriers indésirables). **Sans cette confirmation, les messages suivants n'arrivent pas.**
3. C'est tout : les messages suivants arrivent directement dans votre boîte.

**Réponse automatique QSL.** Si le visiteur indique une adresse e-mail dans le formulaire QSL, FormSubmit lui envoie une confirmation bilingue (FR puis EN), signée avec votre prénom, votre indicatif et l'adresse du site. Le texte est construit automatiquement à partir de `config.js`. Pour le personnaliser, ajoutez une ligne `AUTORESPONSE: "Votre texte…",` dans l'objet `CFG` de `config.js`.

> Si vous changez d'adresse e-mail plus tard, il faudra refaire cette activation.

### 6. Activer le tableau de propagation (bandes ouvertes)
Le site peut afficher les conditions HF (jour/nuit) ainsi que les indices SFI, SSN, A, K et X-ray, aux couleurs du thème. Les indices (SFI, SSN, A, K, X-ray) sont chargés **en direct par le navigateur du visiteur** depuis le NOAA SWPC (`services.swpc.noaa.gov`, sans cookie ; l'adresse IP du visiteur est donc transmise à ce service, ce que `mentions-legales.html` indique). Un fichier `propagation.json`, hébergé sur votre site, fournit les conditions par bande (jour/nuit) et sert de repli ; il est mis à jour par GitHub Actions, à partir des données publiques de [N0NBH (hamqsl.com)](https://www.hamqsl.com/solar.html) et du [NOAA SWPC](https://www.swpc.noaa.gov/).

1. Dans votre dépôt : **Settings → Actions → General**.
2. Sous *Workflow permissions*, choisissez **Read and write permissions**, puis **Save**. Sans cela, le workflow ne pourra pas enregistrer le fichier.
3. Onglet **Actions** du dépôt : acceptez les workflows s'il vous le demande (*I understand my workflows, go ahead and enable them*).
4. Ouvrez le workflow **Update HF propagation**, puis cliquez sur **Run workflow** pour créer le premier `propagation.json` (ou laisser tourner la mise à jour horaire).
5. Si vous publiez le site depuis une branche `gh-pages` (et non `main`), le workflow met aussi à jour `gh-pages` automatiquement, dès que cette branche existe.

Sans cette activation, le tableau affiche simplement « Données indisponibles ».

### 7. (Facultatif) Votre propre nom de domaine
1. Achetez un domaine (OVH, Gandi, etc.), par ex. `on0xxx.be`.
2. Dans **Settings → Pages → Custom domain**, entrez le domaine et enregistrez (GitHub crée un fichier `CNAME`).
3. Chez votre registrar, dans la zone DNS :
   - 4 enregistrements **A** sur le domaine : `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - (facultatif) 4 **AAAA** : `2606:50c0:8000::153` à `2606:50c0:8003::153`
   - **CNAME** `www` → `pseudo.github.io.`
4. Attendez la propagation (de quelques minutes à quelques heures), puis cochez **Enforce HTTPS**.
5. Mettez `SITE_URL` et `DOMAIN` à jour dans `config.js`, ainsi que l'URL dans `robots.txt` et `sitemap.xml`.

### 8. Adapter les mentions légales ⚠️
Ouvrez `mentions-legales.html` et **relisez-le entièrement** : vous devenez l'éditeur et le responsable du traitement des données (RGPD). Vérifiez le pays, les services utilisés (FormSubmit, PayPal, Open-Meteo, et le tableau de propagation : NOAA SWPC en direct depuis le navigateur du visiteur, et N0NBH / NOAA via GitHub Actions), la source des données du relais (on0.be) et retirez ce qui ne vous concerne pas. Ce modèle n'est pas un avis juridique.

### 9. (Facultatif) Personnaliser le design
Le site utilise un design sombre « IA / console SDR », bleu sur noir : fond noir profond avec une grille de points discrète, cartes à bordures fines, et un fin **liseré dégradé du jaune-vert fluo au bleu électrique** (en haut de la page, sur la barre de télémétrie, le panneau de propagation, les numéros de section et le survol des cartes). L'**indicatif** du bandeau d'accueil est lui aussi en dégradé jaune fluo → cyan → bleu électrique.

Les couleurs sont définies dans `style.css`, dans les blocs `:root` en tête de fichier et dans la partie « REDESIGN 2026 » plus bas :
- `--acc` : bleu principal (liens, boutons) ;
- `--acc2` : cyan (accents, valeurs de télémétrie) ;
- `--neon` : jaune-vert fluo du liseré.

Ouvrez `style.css` avec ✏️, cherchez ces variables, changez les codes couleur, puis **Commit changes**. Le liseré dégradé lui-même est défini par les variables `--trim` et `--trim-fade` (dans `style.css`, partie « LISERÉ DÉGRADÉ ») ; le dégradé de l'indicatif est dans `fun.css`, partie « Indicatif … dégradé ». Gardez un contraste suffisant entre le texte et le fond noir.

**Bandeau d'accueil et barre de télémétrie.** L'ancien transceiver virtuel (VFO, S-mètre, PTT) a été retiré. À sa place, le bandeau affiche une pastille de statut (indicatif · QRV · locator · région), l'indicatif en grand, une courte présentation, puis une barre de télémétrie :
- heure **UTC** et heure **locale** (heure belge, `Europe/Brussels`) ;
- **température** au centre de votre locator, fournie par Open-Meteo ; le nom affiché vient de `WX_LABEL` dans `config.js` (`""` pour masquer la température) ;
- **soleil** : jour, ligne grise ou nuit, hauteur du soleil calculée pour votre locator, heures de lever et de coucher en UTC.

La région affichée dans la pastille vient de `REGION_FR` / `REGION_EN`, et l'ancien indicatif de `EXCALL` (pour retirer la mention « ex-… », supprimez le `<span class="hx-ex"…>` dans `index.html`). Les trois boutons mènent au contact, au relais et à la station.

---

## Bon à savoir
- **Pas de photo** incluse ; si vous en ajoutez, utilisez uniquement vos propres images.
- La langue choisie par le visiteur est mémorisée en `localStorage` (pas de cookie).
- La température interroge le service public Open-Meteo : ce n'est pas un traceur, mais l'adresse IP du visiteur lui est techniquement transmise. Pour désactiver cette fonction, mettez `WX_LABEL: ""`.
- Le tableau de propagation lit `propagation.json` sur ce site (conditions par bande) et charge les indices solaires en direct depuis le NOAA SWPC (le navigateur du visiteur contacte `services.swpc.noaa.gov`, sans cookie). Voir la section 6 pour activer la mise à jour.
- En tapant **CQ** au clavier (hors d'un champ de formulaire), la surprise s'affiche puis la page descend vers le formulaire QSL. Le code Konami (↑ ↑ ↓ ↓ ← → ← → B A) n'affiche que la surprise.
- L'émission sur les bandes amateurs reste soumise à votre licence (IBPT en Belgique).
- Langue : textes FR dans le HTML, traduction EN dans les attributs `data-en="..."`.

## Licence
Code sous licence **MIT** (voir `LICENSE`). Merci de **conserver la mention « modèle par ON5EE »** en pied de page.
Les textes des articles sont fournis tels quels ; vérifiez-les et adaptez-les.

---

## English (short)
Free ham radio website template (FR/EN, no trackers/cookies), with a modern blue-on-black “AI / SDR console” design, a thin neon yellow-green → electric blue trim and a gradient callsign above a live telemetry bar (UTC/local time, QTH temperature, sun). Colours can be tweaked through the CSS variables `--acc`, `--acc2` and `--neon` in `style.css`. Click **Use this template**, edit **`config.js`** on github.com, enable **Settings → Pages** (branch `main`, root), send one message through the form and confirm FormSubmit’s **Activate Form** e-mail. For the HF band-conditions panel, set **Settings → Actions → General** to **Read and write permissions**, then run the **Update HF propagation** workflow once. QSL visitors who leave an e-mail receive a bilingual automatic confirmation built from your name, callsign and site URL. Optional: add a custom domain (A records to GitHub Pages IPs, `www` CNAME) and update `robots.txt` / `sitemap.xml`. **Review the legal notice** (`mentions-legales.html`). MIT licence — please keep the “template by ON5EE” credit.
