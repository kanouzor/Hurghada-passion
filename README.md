# Hurghada Passion — V1
Site voyageurs responsive (/) et Passion Desk (/desk.html). Architecture statique + fonction Vercel /api/requests. Aucun paiement, prix ou calendrier fournisseur inventé. Les 16 entrées catalogue sont des propositions à vérifier avec les partenaires. Photos d’illustration IA, à remplacer au fil de la collecte de vrais visuels.

## Démarrage
Node 20+ : `npm run dev`, puis http://localhost:4173. Tests : `npm test`.
Sans variables serveur, le site permet de parcourir et de tester la constitution d’un dossier, puis de télécharger son récapitulatif sans envoyer de données. Le Desk montre des exemples fictifs, modifiables localement. Ne pas saisir de vrais dossiers en mode démo.

## GitHub → Vercel
1. Créer un dépôt GitHub privé, copier ce projet à la racine.
2. Vercel → Add New → Project → importer le dépôt. Framework Other ; Output Directory public ; pas de build nécessaire (vercel.json).
3. Déployer. Les deux espaces fonctionnent en mode démonstration immédiatement.
4. Supabase : créer un projet, exécuter db/schema.sql dans l'éditeur SQL.
5. Dans Vercel → Settings → Environment Variables, ajouter SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (serveur uniquement), STAFF_ACCESS_TOKEN (secret aléatoire de 24 caractères au minimum, idéalement 48+). Ne jamais mettre ces secrets dans Git ou le code public. Redéployer.
6. Tester une demande fictive sur le site et retrouver son dossier dans Desk avec le code d’accès. L’API accepte les demandes publiques et protège lecture/création staff/modification par le secret serveur. Aucun accès direct anonyme à la table.

## Avant lancement public
- Valider les 16 activités réellement opérées, prix, jours, inclusions, capacité et contraintes; enrichir avec des photos authentiques autorisées.
- Ajouter identité légale, mentions, conditions, politique de confidentialité, modalités d’annulation. Valider consentement et conservation des dossiers; prévoir suppression de données.
- Mettre en place une authentification staff individuelle, limitation des requêtes, anti-spam et journalisation; le code partagé de la V1 est destiné à une validation privée.
- Configurer les notifications, WhatsApp Business et les réseaux dans une phase ultérieure, ainsi que l'éventuel agenda externe.
- Ne pas déployer sur le domaine officiel avant ces validations.

## Architecture
public/ : site et Desk, données catalogue, ressources graphiques. api/ : REST serveur, lib/ : validation, db/ : SQL. Vercel sert les pages statiques et exécute la fonction serverless.

## Langues
Le site est disponible en français (/) et anglais (/en.html). Passion Desk est disponible en français (/desk.html) et anglais (/desk-en.html). Les boutons FR/EN permettent de changer de langue. Le catalogue est traduit en anglais dans public/catalogue-en.js ; les chaînes dynamiques sont centralisées dans public/i18n.js et les scripts de réservation et gestion sont communs. Les identifiants d’activités, préférences et statuts envoyés à l’API gardent les mêmes valeurs dans les deux langues.
