# TP Autorisation & Authentification

Mini projet Express qui reprend pas a pas les consignes du TP :

- `GET /hello` renvoie `<h1>Hello</h1>`.
- `GET /restricted1` renvoie `403` sans token valide puis `{ "message": "topsecret" }` si autorise.
- `GET /restricted2` renvoie `403` sans token valide puis `<h1>Admin space</h1>` si autorise.
- Middleware `headerLogger` affiche les en-tetes de chaque requete dans la console.
- Middleware `firewall` protege toutes les URL sauf `/`, `/hello`, `/authenticate` et `/register`.
- `POST /authenticate` cree un jeton unique apres verification des identifiants.
- `POST /register` ajoute un utilisateur apres hashage du mot de passe.

Un token statique (`42`) reste disponible pour illustrer la premiere partie du TP : vous pouvez placer `token: 42` dans les en-tetes pour acceder aux routes restreintes sans vous connecter. Pour la version complete, utilisez `/authenticate` afin de recuperer un jeton dynamique, puis envoyez-le dans l'entete `Authorization: Bearer <token>` (ou `token: <token>`).

## Prerequis

- Node.js 18+
- npm

## Installation

```bash
npm install
```

## Lancer le serveur

```bash
npm run dev
# ou
npm start
```

Le serveur ecoute sur `http://localhost:3000` par defaut.

## Flot d'utilisation (Postman ou equivalent)

1. **Verifier les routes publiques**
   - `GET /hello` -> `<h1>Hello</h1>`
   - `GET /` -> liste des routes publiques
2. **Acces restreints sans token**
   - `GET /restricted1` ou `/restricted2` -> `403` et message `Token requis`
3. **Utiliser le token statique (partie autorisation simple)**
   - Ajouter l'entete `token: 42` -> acces aux routes restreintes
4. **Cycle d'authentification complet**
   - `POST /register` avec `{ "email": "alice@example.com", "password": "mypassword" }`
   - `POST /authenticate` avec les memes identifiants -> recupere `{ "token": "..." }`
   - Ajouter l'entete `Authorization: Bearer <token>` sur `/restricted1` ou `/restricted2`
5. **Observation des en-tetes**
   - Regarder les logs du serveur pour voir le middleware afficher `request.headers`

## Notes supplementaires

- Les utilisateurs sont stockes en memoire. Relancer le serveur reinitialise les donnees (deux comptes sont pre-crees : `admin@example.com/admin123` et `user@example.com/user123`).
- Les mots de passe sont hashes avec `bcryptjs` avant stockage.
- Le middleware `firewall` peut etre adapte facilement pour connecter une vraie base de donnees ou un systeme de roles (bonus du TP).
