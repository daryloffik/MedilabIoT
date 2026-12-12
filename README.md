# MediLab IoT

Tableau de bord web de télésurveillance médicale : un bracelet connecté, une balance connectée et
une station « Mini-Labo ». L'interface est en français ; le code et les commentaires sont en anglais.

**État actuel : front-end uniquement.** Il n'y a pas de serveur. Les mesures sont des données
d'exemple, la connexion accepte n'importe quel compte et les boutons matériels indiquent que rien
n'a été envoyé. N'y saisissez aucune donnée patient réelle.

## Installation

Il faut Node `^22.18` ou `>=24.12` et [pnpm](https://pnpm.io/). Utilisez pnpm, pas npm ni yarn.

```sh
pnpm install
pnpm dev          # http://localhost:5173
```

Connectez-vous avec n'importe quelle adresse e-mail et un mot de passe d'au moins 8 caractères.

| Commande | Effet |
| --- | --- |
| `pnpm dev` | Serveur de développement avec rechargement à chaud |
| `pnpm build` | Vérification des types, puis build de production dans `dist/` |
| `pnpm type-check` | Vérification des types seule |
| `pnpm lint` | oxlint et ESLint. **Corrige les fichiers directement** |
| `pnpm format` | Prettier sur `src/` |
| `pnpm test` | Tests unitaires |

Avant de partager votre travail, lancez `pnpm test`, `pnpm build` et `pnpm lint`.

Éditeur : VS Code avec l'extension « Vue (Official) ».

## Technologies

Vue 3 (`<script setup lang="ts">`), Vite, TypeScript, Vue Router, Pinia, VueUse, Tailwind CSS 4,
shadcn-vue (basé sur reka-ui), icônes Tabler, graphiques Unovis.

## Organisation du projet

```
src/
  api/            Appels HTTP (useFetch de VueUse)
  types/          Formats JSON issus des spécifications des appareils
  stores/         Pinia : auth, clinic (patients, alertes, pilulier, mesures d'exemple)
  pages/          Un fichier par écran ; test.vue est le catalogue des composants
  layouts/        AppLayout : barre latérale + en-tête autour des pages connectées
  components/     Nos composants
  components/ui/  Composants shadcn-vue
  router/         Routes et protection par connexion
  lib/            Fonctions pures et leurs tests
  style.css       Couleurs (tokens) et polices
DESIGN.md         Règles de couleurs, typographie et formes (en anglais)
```

`@/` désigne `src/`.

## Commencez ici : la page `/test`

Ouvrez `/test` (sans connexion). Elle montre tous les composants en clair et en sombre.
[`src/pages/test.vue`](src/pages/test.vue) contient au-dessus de chaque section un commentaire (en
anglais) qui dit quand utiliser le composant et comment. Copiez à partir de là.

## Comment coder

### Ajouter une page

1. Créez `src/pages/QuelqueChosePage.vue`. Le nom doit compter au moins deux mots (règle de lint).
2. Ajoutez la route dans `src/router/index.ts`, parmi les `children` d'`AppLayout`. Elle est alors
   protégée par la connexion. Pour une page publique, placez-la en dehors avec
   `meta: { public: true }`.
3. Ajoutez l'entrée de menu dans la liste `nav` de `src/components/AppSidebar.vue`.
4. Commencez le template par `<PageHeader title="…" subtitle="…" />`.

La page pilulier (`PillboxPage.vue`) est désactivée pour le moment : sa route et son entrée de menu
sont en commentaire. Le tableau de bord affiche encore les cartes du pilulier.

### Composants

- Réutilisez ce qui existe dans `components/ui` et `components` avant d'écrire du HTML.
- Pour ajouter un composant shadcn-vue : `pnpm dlx shadcn-vue@latest add <nom>`, puis :
  - **vérifiez `src/style.css`** : la commande a déjà réécrit l'import des polices et ajouté des
    doublons ;
  - ajoutez un exemple dans `test.vue`.
- Certains fichiers shadcn ont été modifiés (variantes d'état de Badge et Alert, Stepper, Card,
  Input, Table, Tabs, Progress ; pas d'ombres). Ne les réinstallez pas avec `--overwrite`.

### Couleurs et style

Lisez [DESIGN.md](DESIGN.md). En bref : utilisez les tokens (`bg-success`,
`text-muted-foreground`), jamais de code hexadécimal ni de classe comme `bg-teal-100`. Le vert,
l'orange et le rouge décrivent uniquement l'état d'un patient ou d'un appareil, et sont toujours
accompagnés d'un mot ou d'une icône. Vérifiez les deux thèmes.

### Appeler l'API

Les types sont dans `src/types/`, les appels dans `src/api/`. Copiez `.env.example` vers
`.env.local` et renseignez `VITE_API_URL`. Tant qu'elle est vide, **aucune requête n'est envoyée**
et `data` reste `null`.

```vue
<script setup lang="ts">
import { useScaleMeasurements } from '@/api/scale'
import AppLoader from '@/components/AppLoader.vue'

// Passez une fonction : la requête repart quand la valeur change.
const props = defineProps<{ deviceId: string }>()
const { data, error, isFetching } = useScaleMeasurements(() => props.deviceId)
</script>

<template>
  <AppLoader v-if="isFetching" />
  <p v-else-if="error">Impossible de charger les pesées.</p>
  <p v-else-if="!data?.length">Aucune pesée.</p>
  <ul v-else>
    <li v-for="m in data" :key="m.measurement_id">{{ m.weight_kg }} kg</li>
  </ul>
</template>
```

Gérez toujours les quatre états : chargement, erreur, vide, données.

Pour ajouter un point d'accès (endpoint) :

1. Ajoutez ou complétez un type dans `src/types/`.
2. Ajoutez une fonction dans `src/api/` avec `useApiGet<T>(() => chemin)` pour une lecture, ou
   `useApi(url, { immediate: false }).post(corps).json<T>()` pour une écriture.
3. N'appelez pas `fetch` ni `useFetch` directement dans une page. `useApiGet` efface aussi les
   anciennes données quand l'URL change, pour que les valeurs d'un patient n'apparaissent jamais
   sous un autre.

Les pages n'utilisent **pas encore** l'API ; elles lisent `stores/clinic.ts`.

#### Endpoints supposés par le code

Les spécifications décrivent seulement les messages des appareils vers le serveur. Ces endpoints de
lecture sont **notre proposition**, à valider avec la personne qui développera l'API :

| Fonction | Endpoint | Retour |
| --- | --- | --- |
| `useScaleMeasurements` | `GET /devices/{id}/measurements` | `ScaleMeasurement[]` |
| `useLatestBraceletReading` | `GET /devices/{id}/readings/latest` | `BraceletReading` |
| `useBraceletProfile` | `GET /devices/{id}/profile` | `BraceletProfile` |
| `useSaveBraceletProfile` | `PUT /devices/{id}/profile` | `BraceletProfile` |

### État partagé

Les données partagées vont dans un store Pinia ; celles d'une seule page restent dans la page. Les
stores sont enregistrés dans le `localStorage` sous les clés `medilab:*`. Pour réinitialiser les
données d'exemple, supprimez ces clés dans le navigateur.

### Graphiques

Utilisez `components/TrendChart.vue` : une seule mesure par graphique, jamais deux axes verticaux.
Si vous utilisez Unovis directement, importez les sous-chemins
(`import VisLine from '@unovis/vue/components/line'`). L'import depuis `@unovis/vue` a cassé le
serveur de développement sous Windows.

### Tests

`src/lib/__tests__/rules.test.ts` est un simple script Node qui utilise `node:assert`. Placez la
logique à tester dans `src/lib/`, sans import Vue, et ajoutez-y des assertions. Il n'y a pas d'outil
de test des composants.

## Questions ouvertes avant la vraie API

Les spécifications et les écrans actuels se contredisent sur ces points :

| Sujet | Spécification | Application aujourd'hui |
| --- | --- | --- |
| Identifiants | `SCALE_001`, `BRACELET_001` | `BALANCE_ESP_01`, `BRACELET_01` |
| Liaison de la balance | Wi-Fi directement vers l'API | « ESP-NOW » via la station |
| Liaison du bracelet | Lots envoyés à l'API par le réseau | « BLE » |
| `device_type` | Envoyé par la balance pour distinguer les appareils | Absent du format du bracelet |
| Qui monte sur la balance | Non défini | Déduit du badge RFID |

Pas encore spécifiés : la station (RFID, glycémie, pilulier), les alertes, les patients, la
connexion, ainsi que les résultats d'activité et de sommeil que le serveur doit calculer pour le
site.
