# SCOM — Site public (apps/web)

Site vitrine Next.js (App Router) alimenté par l'API Nest via REST `/public/*`.
Principe « miroir » : tout le contenu est géré dans l'ERP et publié d'un bouton.

## Démarrage

```bash
pnpm install
cp .env.example .env.local   # renseigner API_INTERNAL_URL etc.
pnpm dev                     # http://localhost:3000
```

Ce dossier est conçu pour être placé dans le monorepo : `apps/web`.
S'il n'existe pas encore : `npx create-next-app@latest apps/web --typescript --tailwind --app` puis copier ces fichiers.

## Contrat API attendu (à implémenter côté Nest, phase 1)

Lecture (GET, sans auth) :
| Endpoint | Description |
|---|---|
| `/public/settings` | Coordonnées, slogan, réseaux sociaux (Setting isPublic) |
| `/public/services` · `/public/services/:slug` | Domaines d'expertise publiés (triés par sortOrder) |
| `/public/realisations?service=&featured=&limit=` · `/:slug` | Portfolio (projet terminé + case « publier » cochée) |
| `/public/tenders?open=` · `/public/tenders/:slug` | Appels d'offres (règle de visibilité + deadline) |
| `/public/articles?limit=` · `/public/articles/:slug` | Actualités publiées |
| `/public/pages/:slug` | a-propos, mentions-legales, politique-confidentialite |
| `/public/team` | Équipe (isPublic) |

Écriture (POST, sans auth, à protéger par rate-limit + Turnstile + honeypot côté API) :
| Endpoint | Body |
|---|---|
| `/public/contact` | { name, email, phone?, subject?, message } |
| `/public/quote-requests` | { name, organization?, email, phone?, serviceSlug?, need, budget?, desiredDate? } → crée un prospect en phase 3 |
| `/public/newsletter` | { email } |
| `/public/tenders/:slug/click` | — (incrémente clickCount, preuve de diffusion) |

Note : `GET /public/tenders/:slug` incrémente `viewCount` côté API.

## Règle de visibilité publique (à coder une seule fois côté API)

```
status = PUBLISHED
AND (publishAt IS NULL OR publishAt <= now)
AND (unpublishAt IS NULL OR unpublishAt > now)
```
Pour un appel d'offres : `isOpen = deadline == null OR deadline > now` → badge « Clos »
automatique à l'échéance, sans cron.

## Cache et revalidation

- Les pages utilisent `fetch(..., { next: { revalidate: 300, tags: [...] } })`.
- À chaque publication dans l'ERP, l'API appelle :
  `POST {NEXT_PUBLIC_SITE_URL}/api/revalidate { secret: REVALIDATE_SECRET, tag: "tenders" }`
  Tags : settings, services, realisations, tenders, articles, pages, team, gallery, documents.

## SEO

- `metadataBase`, template de titre, Open Graph fr_FR dans `layout.tsx`
- JSON-LD `ProfessionalService` (adresse, téléphones, réseaux) injecté dans `layout.tsx`
- `sitemap.ts` (statique + dynamique), `robots.ts`, URLs propres en français
- Mots-clés cibles : « agence de communication Bamako », « production audiovisuelle Mali »

## Charte

Tokens Tailwind dans `globals.css` (`@theme`) : `--color-green` (dominant), `--color-yellow`,
`--color-red` (couleurs du Mali), titres en Montserrat black uppercase, corps en Inter.

## Points d'attention / TODO

1. **Adresse** : la plaquette dit Rue 181, le cahier des charges dit Rue 152 — fallback actuel : 152.
   À confirmer avec le client (la valeur réelle vit dans `Setting`, pas dans le code).
2. **Logo vectoriel + photos réelles** : demander au client. Tant qu'aucune couverture n'est
   fournie, les cartes affichent un visuel de marque (pas d'images stock).
3. **Vidéos** : embeds YouTube en lazy-load ; jamais de vidéo autoplay (connexion variable).
4. **Anti-spam** : honeypot en place ; ajouter Cloudflare Turnstile côté API.
5. **i18n** : prévoir `next-intl` avec `localePrefix: 'as-needed'` plus tard (fr par défaut,
   URLs françaises inchangées). Ne pas modéliser les traductions maintenant.
6. `next.config.ts` : restreindre `remotePatterns` au hostname MinIO/CDN en production,
   activer `output: 'standalone'` pour Docker.
7. La carte OSM (contact) : ajuster bbox/marker sur l'adresse exacte.
