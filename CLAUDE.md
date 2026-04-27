# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
pnpm dev                              # start dev server (Turbopack)
pnpm build                            # production build
pnpm lint                             # run eslint

pnpm dlx prisma migrate dev --name <name>   # create and apply a migration
pnpm dlx prisma generate                    # regenerate client after schema changes
pnpm dlx prisma studio                      # open Prisma visual DB editor
```

## Next.js 16 Breaking Changes

**Always read `node_modules/next/dist/docs/` before touching any Next.js API.**

Critical differences from earlier versions:

- **`middleware.ts` is renamed to `proxy.ts`** — exported function must be named `proxy`, not `middleware`. Use `NextProxy` type from `next/server`. Codemod: `npx @next/codemod@canary middleware-to-proxy .`
- **`error.tsx` reset prop is `unstable_retry`** — not `retry`. Error boundaries must be `'use client'` components.
- Server Functions are POST requests to their route — a proxy matcher that excludes a path also blocks server actions on that path. Always authenticate inside each server action too; never rely solely on proxy.

## Clerk v7 Hook API (Signals/Future API)

**`@clerk/nextjs@7` uses a completely different hook API from training data. Do not use the old API.**

`useSignIn()` and `useSignUp()` return a signals object — not `{ isLoaded, setActive, signIn/signUp }`:

```ts
const { signIn, fetchStatus, errors } = useSignIn();
// signIn is SignInFutureResource | null (null while loading)
// fetchStatus: 'idle' | 'fetching'
// errors.fields.identifier / .password / .code
// errors.global: ClerkGlobalHookError[] | null
```

- Check `signIn !== null` instead of `isLoaded`
- `fetchStatus === 'fetching'` replaces `isSubmitting` state
- All methods return `Promise<{ error: ClerkError | null }>` — no try/catch, no `isClerkAPIResponseError`
- `setActive` is not returned — get it from `useClerk()` if needed (not required when using `finalize()`)

**Sign-in flow:**
```ts
await signIn.create({ identifier: email })     // identify
await signIn.password({ password })             // authenticate
// check signIn.status: 'complete' → finalize(), 'needs_second_factor' → mfa.sendEmailCode()
await signIn.finalize()                         // activates session automatically
await signIn.mfa.sendEmailCode()
await signIn.mfa.verifyEmailCode({ code })
await signIn.sso({ strategy, redirectCallbackUrl, redirectUrl })
```

**Sign-up flow:**
```ts
await signUp.create({ emailAddress, password, firstName, lastName, username, unsafeMetadata })
// check signUp.status: 'complete' → finalize(), 'missing_requirements' → send email code
await signUp.verifications.sendEmailCode()
await signUp.verifications.verifyEmailCode({ code })
await signUp.finalize()                         // activates session automatically
```

**Error display** — read from the signal's `errors` object (reactive, auto-updated after each call):
```ts
errors.fields.identifier   // maps to email input in sign-in
errors.fields.password
errors.fields.emailAddress // maps to email input in sign-up
errors.fields.username
errors.fields.code
errors.global              // non-field errors
```

**`isClerkAPIResponseError` is NOT needed** with the new API — errors come back as `{ error: ClerkError | null }`.

## Form Resolvers

**Do not use `zodResolver` from `@hookform/resolvers/zod`** — it has TypeScript overload resolution failures with Zod v4.3+.

Always use `standardSchemaResolver` from `@hookform/resolvers/standard-schema`:
```ts
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
resolver: standardSchemaResolver(mySchema)
```

## Architecture

**Package manager:** pnpm. Path alias `@/*` → `src/*`.

**Prisma client** is generated into `src/app/generated/prisma/` and instantiated as a singleton in `src/lib/prisma.ts` using the `PrismaPg` driver adapter (`@prisma/adapter-pg`). Import from there — never instantiate `PrismaClient` elsewhere. The `prisma.config.ts` at root reads `DATABASE_URL` from `.env` via `dotenv/config`.

**Route groups:**
- `src/app/(auth)/` — unauthenticated: landing/sign-in (`/`), sign-up (`/sign-up/[[...sign-up]]/`), OAuth verify callback (`/verify`)
- `src/app/(main)/` — protected behind Clerk: `/feed`, `/profile`, `/profile/[username]`, `/profile/edit`
- Every route folder must include `page.tsx`, `loading.tsx`, and `error.tsx`

**Auth flow:**
- `src/proxy.ts` — uses `createRouteMatcher` + `auth.protect()` for `/feed(.*)` and `/profile(.*)`
- `src/lib/auth.ts` — `checkAuth()`: calls `getUser()`, redirects to `/feed` if a DB user exists; called from root `page.tsx`
- `src/app/page.tsx` — calls `checkAuth()` then renders `LandingPage`
- OAuth callback lands at `(auth)/verify/` which mounts Clerk's `<AuthenticateWithRedirectCallback>`
- Sign-in SSO: `redirectCallbackUrl` = `${origin}/verify`, `redirectUrl` = `/feed`

**Auth components** in `src/app/(auth)/components/`:
- `SignInForm.tsx` — email/password + MFA + OAuth (Google/Facebook). Uses Clerk Future API.
- `SignUpForm.tsx` — email, password, name, username, birthday (month/day/year via shadcn Select). Uses `date-fns/format` for birthday ISO string. Birthday stored in `unsafeMetadata.birthday`.

**Form validations** in `src/app/(auth)/validations/`:
- `SignIn.ts` — `signInSchema`, `verificationCodeSchema`
- `SignUp.ts` — `signUpSchema` (email, password, name, username, month/day/year), `verificationCodeSchema`

**Landing page** — `src/app/components/LandingPage.tsx`: two-column layout (logo + heading + branding image | vertical separator | SignInForm), horizontal separator at bottom above Footer.

**Server actions** live in `src/server/actions/`:
- `user.actions.ts` — `getUser`, `createOrUpdateUser`, `deleteUser`
- `post.actions.ts` — `createPost`, `getUserOwnPosts`, `getUserPostsByUsername`, `getPostById`, `deletePost`
- `search.actions.ts` — user search (case-insensitive on username + name, limit 10, sorted by follower count)

**Data fetching pattern:** Pass promises from server components to client components and unwrap with React `use()` inside Suspense boundaries — never `useEffect` for data fetching.

**Database schema — 6 models:** `User`, `Post`, `Story`, `ViewedStory`, `Interaction`, `Notification`. The `Interaction` model handles likes, comments, follows, and follow requests via `InteractionType` enum. Comments support 3-level nesting via a self-relation on `parentId`. The `_UserFollows` join table is auto-managed by Prisma for the User↔User many-to-many follow relation.

**Static assets** are in `public/assets/`: `logo.svg`, `logo-black.svg`, `branding-image.png`, `meta-logo-3.png`.

**UI components:** shadcn/ui. Installed: `button`, `input`, `separator`, `select`. Search modal → `Dialog`. Notifications panel → `Sheet` (slides from left, overlays the sidebar). Create menu → `Dialog`.

**Utility libraries:** `date-fns` — use `format(date, "yyyy-MM-dd")` for birthday ISO strings.

**LeftSidebar** is icon-only by default, expands on hover. Accepts `profilePromise` and `notificationCountPromise` resolved with React `use()`.

**Stories** expire after 24 hours — enforced at query time on the server only. View tracking uses upsert to prevent duplicates. Progress bar intervals are stored in refs and always cleaned up before starting new ones.

**Tailwind CSS v4** — configured via `@tailwindcss/postcss` (not the legacy plugin). No `tailwind.config.*` file.
