# 🎬 SINEMA — Plateforme Cinématographique Interactive Haut de Gamme

> **Projet : Gestionnaire de Films**  
> **Examen : EFM – S1 – 2026/2027 (Épreuve Pratique)**  
> **Établissement : iSMAGI**  
> **Professeur : Nassim KHARMOUM**  
> **Filière : CW - L3 DEV / L3 IOT / L3 M3D**

---

## 🎨 Palette Chromatique Extraite

Les couleurs exactes ont été extraites fidèlement de l'affiche drive-in vintage et déclarées dans `:root` ainsi que dans la configuration Tailwind :

| Variable CSS | Hexadécimal | Rôle & Ambiance |
| :--- | :--- | :--- |
| `--color-mauve` | `#866379` | Violet crépusculaire / Textes adoucis & bordures secondaires |
| `--color-rose` | `#AA514A` | Terracotta vintage / Bordures de cartes & accents rétro |
| `--color-burgundy` | `#59090D` | Bordeaux profond / Halos d'ambiance & surfaces immersives |
| `--color-red` | `#D40B01` | **Rouge Cinéma Vibrant** / Boutons d'action, CTA & logo |
| `--color-amber` | `#E49A1A` | Or ambré pop-corn / Étoiles de notation, badges & surbrillances |
| `--color-champagne` | `#FBD58A` | Beurre champagne / Titres dorés, sous-titres & reflets |

---

## ✨ Fonctionnalités Clés Réalisées

1. **Introduction Cinématique 3D (Style Netflix Ultime) :**
   - Écran de chargement immersif plein écran avec halo rouge & ambré.
   - Révélation progressive du logo officiel 3D avec balayage lumineux chromatique (*light sweep*).
   - Bouton « Passer l'intro » (touche Échap) et persistance par session (`sessionStorage`).
   - Bouton « Intro 3D » dans la Navbar et le Footer pour la rejouer à tout moment lors de la démonstration !
   - Respect de `prefers-reduced-motion`.

2. **Page d'Accueil (`/`) :**
   - **Hero Blockbuster** : Carrousel dynamique avec synopsis, notation, boutons Bande-annonce & Ajout à la liste.
   - **Rangée Tendances Actuelles** : Défilement horizontal fluide avec cartes interactives.
   - **Filtres par Genre** : Puces rouge néon (Tous, Action, Aventure, Animation, Drame, etc.).
   - **Bannière Lecteur Vidéo** : Interface de lecteur de projection (style *Jurassic World*) avec commandes personnalisées (Play/Pause, timeline interactive, volume).

3. **Recherche de Films (`/recherche`) :**
   - Barre de recherche avec détection instantanée de frappe (debounce).
   - Filtre par note minimale (6+, 7+, 8+) et par catégorie.
   - Retour visuel en cas de liste vide avec suggestions.

4. **Ajout de Film (`/ajouter`) :**
   - Formulaire complet validé (Titre et Description obligatoires, Date de sortie optionnelle).
   - Champs additionnels : Genre, Réalisateur, Note estimée, URL d'affiche avec presets immédiats.
   - **Prévisualisation en direct** de la carte du film à côté du formulaire.
   - Enregistrement immédiat dans `localStorage` : le film apparaît directement dans l'accueil et la recherche avec un badge distinctif « Personnalisé ».

5. **Détails d'un Film (`/film/:id`) :**
   - Bannière grand angle avec synopsis détaillé, note sur 10, réalisateur, casting principal et durée.
   - Modal de lecteur vidéo pour visionner la bande-annonce.
   - Système de notation interactif (1 à 5 étoiles) et rédaction d'avis stocké localement.
   - Possibilité de supprimer un film personnalisé créé par l'étudiant.
   - Rangée de recommandations similaires.

6. **Ma Liste / Watchlist (`/watchlist`) :**
   - Sauvegarde et suppression des films favoris via `localStorage`.
   - Compteur interactif en temps réel dans la barre de navigation.

7. **Connexion API TMDb & Mode Fallback :**
   - Intégration de l'API The Movie Database via `fetch`.
   - Bouton de configuration de clé API dans la barre de navigation.
   - Si aucune clé n'est fournie ou hors-ligne, un jeu de données cinématographiques riche de 20+ blockbusters prend le relais sans rupture.

---

## 📁 Architecture du Projet

```text
Sinema/
├── public/
│   ├── logo.png             # Logo officiel 3D Cinema en rouge et chrome
│   └── favicon.png          # Favicon du site
├── src/
│   ├── assets/              # Ressources graphiques
│   ├── components/
│   │   ├── IntroAnimation.jsx       # Animation d'intro cinématique 3D
│   │   ├── Navbar.jsx               # Barre de navigation & gestion clé TMDb
│   │   ├── Footer.jsx               # Pied de page avec palette & mentions EFM
│   │   ├── HeroBanner.jsx           # Grande bannière carrousel blockbuster
│   │   ├── MovieCard.jsx            # Carte de film avec survol & actions rapides
│   │   ├── MovieRow.jsx             # Rangée défilante horizontale
│   │   ├── GenreBar.jsx             # Puces de filtres de catégories
│   │   ├── FeaturedPlayerBanner.jsx # Lecteur vidéo immersif projeté
│   │   └── TrailerModal.jsx         # Modal de lecteur de bande-annonce
│   ├── data/
│   │   └── moviesData.js            # Données locales riches de blockbusters
│   ├── pages/
│   │   ├── HomePage.jsx             # Page Accueil (/)
│   │   ├── SearchPage.jsx           # Page Recherche (/recherche)
│   │   ├── AddMoviePage.jsx         # Formulaire d'ajout (/ajouter)
│   │   ├── MovieDetailPage.jsx      # Fiche détaillée (/film/:id)
│   │   └── WatchlistPage.jsx        # Ma Liste (/watchlist)
│   ├── services/
│   │   ├── storage.js               # Service LocalStorage / SessionStorage
│   │   └── tmdbApi.js               # Client API TMDb avec fallback transparent
│   ├── App.jsx                      # Routeur principal React Router
│   ├── index.css                    # Variables :root & styles d'animation
│   └── main.jsx                     # Point d'entrée React
├── index.html                       # HTML5, typographie Cinzel & Plus Jakarta Sans
├── tailwind.config.js               # Configuration Tailwind avec la palette exacte
├── vite.config.js                   # Configuration du bundler Vite
└── package.json                     # Scripts & dépendances
```

---

## 🚀 Lancer le Projet en Local

```bash
# 1. Installer les dépendances (déjà fait)
npm install

# 2. Lancer le serveur de développement
npm run dev

# 3. Compiler pour la production
npm run build
```
Le site s'ouvre sur `http://localhost:3000`.
