# liens

Un raccourcisseur de liens avec compteur de clics, sur `pkg/http` et `sql.sqlite` (le SQLite
ecrit en Blood). Local, sans compte, sans page web, sans TLS : le serveur n'ecoute que sur
127.0.0.1.

## Ce que l'exemple montre

- `@derive(http.Api)` : trois routes declarees sur un `service`, servies par un `layer`, et
  testees sans ouvrir de socket.
- `sql"..."` avec des valeurs `$nom` : toujours des parametres, jamais de texte colle.
- Un clic se compte en une seule requete (`UPDATE ... SET clics = clics + 1 ... RETURNING`), donc
  deux clics en meme temps comptent bien deux fois.
- Un code deja pris n'est jamais ecrase (`ON CONFLICT(code) DO NOTHING`, puis un autre tirage).
- Un `service Tirage` pour le hasard : les tests choisissent les codes, y compris un code deja
  pris.
- Une route `GET` repond aussi a `HEAD`. Ici `HEAD /{code}` annonce la redirection sans compter
  de clic.
- L'adresse est controlee avant d'etre rangee : `http://` ou `https://`, un nom d'hote, 2 000
  caracteres au plus, aucun caractere de controle (elle finit dans l'en-tete `Location`).

## Essayer

Depuis ce dossier, avec `blood` dans le `PATH` :

```sh
blood pkg lock
blood test
blood check && blood lint
blood build -o /tmp/liens
/tmp/liens --port 8787 --base /tmp/liens.db
```

Par defaut : port 8787, base `liens.db` dans le dossier courant. La table est creee au demarrage
si elle manque. Ctrl-C ou `kill` arretent le serveur ; les liens et les compteurs restent.

Creer un lien (201) :

```sh
curl -i -d '{"url": "https://exemple.test/page"}' http://127.0.0.1:8787/liens
```

```json
{"code":"k3x9q2a","url":"https://exemple.test/page"}
```

Suivre le lien (302 avec `Location`, un clic compte), puis lire le compteur (200) :

```sh
curl -i http://127.0.0.1:8787/k3x9q2a
curl -i http://127.0.0.1:8787/liens/k3x9q2a
```

```json
{"code":"k3x9q2a","url":"https://exemple.test/page","clics":1}
```

## Reponses d'erreur

Les refus decides par l'exemple ont un corps `{"erreur": "..."}`. Ceux que `pkg/http` decide
avant d'appeler une route sont en texte simple : un chemin qui ne correspond a aucune route
(404), une methode non prevue (405), un `%` mal forme (400), un corps trop gros (413).

- 400 : JSON illisible, ou adresse refusee (ecrire `%20` pour un espace, `%C3%A9` pour un accent).
- 404 : code inconnu.
- 413 : corps de plus de 16 Ko.
- 500 : panne de la base ; le detail va sur la sortie d'erreur.

## Limites connues

- La base ne peut pas vivre sur le stockage partage d'Android : `bsqlite` n'arrive pas a y
  ecrire, et le programme refuse de demarrer. Voir
  [`docs/android-chroot.fr.md`](../../docs/android-chroot.fr.md).
- Une page web ouverte sur la meme machine peut creer des liens : `POST /liens` accepte
  n'importe quel `Content-Type`, donc aussi un envoi de formulaire venu d'un autre site. Elle ne
  peut pas lire la reponse.
- D'apres la documentation de `pkg/http`, un plantage dans une route arrete tout le serveur.
- Pas essaye : coupure de courant, longue duree, client lent, Ctrl-C au clavier (seul `kill`).

Verifie avec Blood 0.0.26 sur Linux arm64 : 26 tests, puis le programme lance pour de vrai
(creation, deux redirections, compteur a 2, un 404, des 400, arret puis relance avec le lien et
le compteur conserves, 100 clics dont 20 en parallele comptes 100).
