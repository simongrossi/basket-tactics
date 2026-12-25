# Vue inclinée du terrain — Design

> **Statut** : conception validée le 2026-12-25. [Plan de réalisation](../plans/2026-12-25-vue-inclinee.md).
> **Portée** : un second affichage du terrain, en consultation seulement.
> Aucun changement du moteur (défense, écrans, trajectoires, temps).

## But

Permettre au coach de montrer un système aux joueurs sous un angle proche de
celui du bord du terrain, avec un panier en relief et un ballon dont on voit la
hauteur. La vue du dessus reste la vue de travail.

## Décisions

| # | Question | Décision |
|---|---|---|
| 1 | Type de vue | Inclinée fixe, panier d'attaque habituel au fond, projection parallèle |
| 2 | Angle de caméra | 50° au-dessus du sol (90° = vue du dessus), non réglable |
| 3 | Rotation | Aucune |
| 4 | Édition | Aucune : la vue inclinée force le terrain en lecture seule |
| 5 | Où | Mode lecteur (`isPlayerMode`) et mode présentation (`presentMode`) |
| 6 | Technique | SVG, sans nouvelle dépendance |
| 7 | Mémorisation | Préférence locale, hors de l'état tactique |

**Pourquoi pas la lecture depuis l'éditeur ?** Dans l'éditeur, une pause rend
aussitôt la main pour modifier. Le terrain changerait donc d'angle à chaque
lecture et à chaque pause. Le mode lecteur offre déjà lecture, pause et
défilement sans ce problème.

## Hors périmètre de la V1

- Édition, rotation, réglage d'angle, vraie perspective, vue depuis un joueur.
- Match simulé (`liveMatchState`, page Simulation) : ces écrans restent en vue
  classique. Selon les réglages, la hauteur du ballon sur un tir n'y est pas
  fournie, et le cercle y est placé à une hauteur de 50 px, qui ne correspond
  pas au panier dessiné ici.
- Enregistrement manuel et sa relecture : vue classique.
- Exports GIF/WebM, vignettes et playbook : vue classique.
- **Animation du tir** : la lecture d'un système n'anime pas les tirs
  aujourd'hui, seul le match simulé le fait. La maquette en montrait un pour
  illustrer le relief. Ce serait un chantier distinct, côté moteur de lecture.

## Comportement

1. Un bouton « Vue inclinée » / « Vue classique » apparaît en haut à droite du
   terrain, en mode lecteur et en mode présentation. Cible tactile de 44 px
   minimum, `aria-pressed` tenu à jour.
2. Le bouton est absent dans les contextes exclus ci-dessus.
3. Le choix est retenu sur l'appareil. Revenir à l'éditeur réaffiche toujours la
   vue classique ; rouvrir le mode lecteur retrouve le dernier choix.
4. Le changement est immédiat, sans animation, et recadre le terrain entier.
   Il n'interrompt pas la lecture et ne change pas l'instant affiché.
5. Le zoom et le déplacement du terrain restent disponibles.
6. En mode lecteur, l'encart d'étape du haut est masqué en vue inclinée : il
   cacherait le panneau, et la barre du bas donne déjà la même information.

## Architecture

### Principe

Sans rotation, la vue inclinée se réduit à deux opérations dans le repère du
terrain :

- **sol** : écrasement vertical de `s = sin(50°) ≈ 0,766` ;
- **hauteur** : un point à la hauteur `z` remonte à l'écran de
  `z × cos(50°) ≈ 0,643 z`.

Tout reste dans un groupe `transform="translate(0, headroom) scale(1, s)"`,
placé **à l'intérieur** du groupe de caméra existant. Les couches actuelles
gardent leurs coordonnées terrain et suivent le sol sans être modifiées. La
caméra (`camera.ts`) continue de travailler sur le `viewBox`.

### Module pur `src/lib/logic/tiltedView.ts` (créer)

```typescript
export const TILT_DEG = 50;
export const TILT_SCALE_Y: number;   // sin
export const TILT_HEIGHT: number;    // cos
export const PAWN_HEIGHT = 13;       // épaisseur d'un pion
export const RIM_HEIGHT = 113;       // 3,05 m × 37 px/m

/** Dimensions du viewBox et marge haute pour chaque vue. */
export function courtViewport(view: CourtViewKind, fullCourt: boolean):
  { width: number; height: number; headroom: number };

/** Décalage vertical, dans le repère du sol, d'un objet à la hauteur z. */
export function liftY(z: number): number;            // -z × cos / sin

/** Annule l'écrasement autour d'un point : textes et ballon restent ronds. */
export function uprightTransform(x: number, y: number): string;

/** Position au sol et hauteur réelle du ballon (cf. ci-dessous). */
export function ballOnGround(input: BallInput): { x: number; y: number; z: number };

export function resolveCourtView(ctx: ViewContext): CourtViewKind;
```

`CourtViewKind = 'classic' | 'tilted'`. `resolveCourtView` est la seule règle qui
décide de la vue affichée : préférence inclinée, mode lecteur ou présentation,
et ni match simulé, ni enregistrement, ni export en cours.

**Dimensions** (marge haute 60 px pour le panneau, 15 px en bas pour la tranche
du parquet) :

| Terrain | Classique | Incliné |
|---|---|---|
| Demi | 600 × 560 | 600 × 505 |
| Complet | 600 × 1080 | 600 × 902 |

### Ballon : le point délicat

`frame.ballPos.y` **contient déjà la hauteur** quand le ballon est en vol :
`computeBallFrame` soustrait l'arc à `y`, puis renvoie aussi `z`. Appliquer la
hauteur par-dessus la compterait deux fois. `ballOnGround` rétablit la position
au sol :

| Cas | Position au sol | Hauteur |
|---|---|---|
| Passe en vol | `(x, y + z)` | `z + 25 px` |
| Ballon en main, orientation connue | main dominante, comme `Ball` aujourd'hui | `z`, ou 25 si absent |
| Ballon en main, orientation inconnue | `(x, y − (25 − z))` | `z`, ou 25 si absent |

Les 25 px ajoutés en vol correspondent à la hauteur du ballon en main : sans
eux, le ballon tomberait au sol au départ et à l'arrivée de chaque passe.
Exception : pour une passe à terre, cette base décroît jusqu'à 0 au milieu du
trajet afin que le ballon touche vraiment le sol, puis remonte. `BallInput`
reçoit donc le type et l'avancement de la passe, que `resolveFrameAt` connaît
déjà (`passKind`, `passLocalT`) et doit exposer dans `PlaybackFrame` en champ
facultatif. C'est le seul ajout côté lecture : il ne change aucun calcul.

Le calcul de la main dominante, aujourd'hui dans `Ball`, est extrait en fonction
partagée pour que les deux vues ne divergent pas.

### Composants

| Fichier | Changement |
|---|---|
| `src/components/court/tilted/TiltedFloor.tsx` (créer) | Tranche visible du parquet |
| `src/components/court/tilted/TiltedHoop.tsx` (créer) | Poteau, panneau translucide, cercle, filet |
| `src/components/court/tilted/TiltedPawn.tsx` (créer) | Socle et ombre sous un `Player` surélevé |
| `src/components/court/tilted/TiltedBall.tsx` (créer) | Ballon redressé et ombre au sol |
| `src/components/court/CourtViewToggle.tsx` (créer) | Bouton de bascule |
| `src/hooks/useCourtViewPreference.ts` (créer) | Préférence, clé `bt:courtView:v1` |
| `Court.tsx` | Option pour ne pas dessiner le panier à plat |
| `Player.tsx` | Prop facultative qui redresse numéro et nom ; dessin de `Ball` extrait |
| `CourtPlayersLayer.tsx` | En vue inclinée, socles et tri par profondeur |
| `CourtView.tsx` | Prop `view`, groupe du sol, `viewBox`, ordre des couches |
| `app/page.tsx` | Préférence, bouton, `view` et `readOnly` |

La préférence suit le modèle de `useSidebarState` : elle ne touche ni
l'annulation, ni les JSON exportés, ni les systèmes partagés. Une valeur
illisible ou un stockage indisponible donne la vue classique.

### Ordre d'affichage en vue inclinée

1. Tranche, parquet et lignes, puis panier du fond.
2. Zones, aides et autres repères au sol.
3. **Tracés d'action** : sous les joueurs, alors qu'ils passent au-dessus en vue
   classique, pour qu'une flèche au sol ne traverse pas un pion en relief.
4. Joueurs, du plus loin au plus proche. À profondeur égale, le poseur d'écran
   passe devant, comme aujourd'hui.
5. Ballon, puis notes et badges.
6. En terrain complet, panier proche, vu de dos et translucide.

L'ordre de la vue classique ne change pas.

### Textes

Numéros et noms sont redressés. Les autres textes (notes, badges, étiquettes de
zone) suivent le sol et perdent environ 23 % de hauteur. On vérifiera leur
lisibilité à l'écran ; `uprightTransform` permet de les redresser au cas par cas.

## Règles du projet

- **Règle 1, aucune superposition** : les positions ne changent pas. L'écart
  minimal de 34 px et le diamètre d'un socle (32 px) sont écrasés dans la même
  proportion, donc les dessus des socles ne se recouvrent jamais. Le pion de
  devant peut cacher environ 7 px du flanc de celui de derrière : c'est la
  profondeur normale, pas un chevauchement de joueurs. Les bras peuvent se
  croiser à l'écran, comme déjà en vue classique.
- **Règle 1bis, écrans** : aucune modification de détection, de réponse ou de
  position. Le champ ajouté à `PlaybackFrame` est purement descriptif, mais il
  touche `frameResolver.ts` : relire `docs/SCREEN-ENGINE.md` et lancer les tests
  `screens*`, `overlap*`, `userJson*` et `screenLab*` avant ce commit.
- **Règle 3, anatomie** : le tracé des bras et les limites du regard ne sont pas
  modifiés. Le joueur entier est posé à plat sur son socle.

## Tests

**Module pur**
- `ballOnGround` : pour chaque type de passe, la position au sol reste sur la
  ligne entre passeur et receveur ; hauteur continue au départ et à l'arrivée ;
  passe à terre à 0 au milieu du trajet.
- `resolveCourtView` : chaque contexte exclu renvoie `classic`.
- `courtViewport` : panneau et tranche tiennent dans le cadre, demi et complet.
- Deux socles à 34 px ne se recouvrent pas, dans toutes les directions.

**Composants**
- En vue inclinée, glisser un joueur ou tracer ne déclenche aucune modification.
- Joueurs rendus dans l'ordre de profondeur, poseur devant à égalité.
- Bouton présent en mode lecteur et présentation, absent dans l'éditeur.
- Pendant un export, le terrain est rendu en vue classique.
- Vue classique : ordre des couches et rendu inchangés.

**À l'écran** : demi et terrain complet, trois thèmes, attaque vers le haut et
vers le bas, tablette et téléphone, système avec écran porteur, zone et notes.

## Livraison

1. **Socle** : module pur, préférence, `viewBox`, sol et panier.
2. **Joueurs et ballon** : socles, tri, textes redressés, hauteur du ballon.
3. **Bascule** : bouton, lecture seule, export en classique, vérification à
   l'écran.

Le bouton n'apparaît qu'au lot 3 : les lots 1 et 2 n'ont aucun effet visible.

## Critères de réussite

- Un système se déroule en entier en vue inclinée, sans bascule involontaire.
- On distingue l'orientation et le numéro de chaque joueur, y compris sur un
  duel serré et un écran.
- Une passe lobée, une passe directe et une passe à terre se différencient.
- Aucun système ne peut être modifié depuis cette vue.
- La lecture reste aussi fluide qu'en vue classique sur tablette.
