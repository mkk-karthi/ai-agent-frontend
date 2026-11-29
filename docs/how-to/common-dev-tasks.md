# Common Developer Tasks (Frontend)

Step-by-step recipes for extending and maintaining the **MKK AI Agent Frontend**.

---

## 1. Add a Protected or Admin Route

1. Create your page component under `src/page/user/` or `src/page/admin/`.
2. Wrap its `<title>` / meta tags with `<MetaHead />` (`src/components/common/MetaHead.tsx`).
3. Register the route in `src/routes/AppRoutes.tsx`:
   - Place user routes under the `Layout` + `authMiddleware` branch.
   - Place admin routes under the `AdminLayout` + `authAdminMiddleware` branch.

---

## 2. Call Backend APIs with `fetchService` & TanStack Query

Always use `fetchService` (`src/lib/fetchService.ts`) rather than raw `fetch`:

1. Add any new query key factory to `QUERY_KEYS` in `src/common.ts`.
2. Call `fetchService({ url: "/your-endpoint", method: "GET" })` (note: `/api` is prefixed automatically, and `Authorization`, `x-timezone`, `x-locale`, and `401` single-flight refresh are handled automatically).
3. Use `useQuery` / `useInfiniteQuery` / `useMutation` from `@tanstack/react-query` and invalidate the corresponding `QUERY_KEYS` entry on mutation success.

---

## 3. Handle Session Cleanup Safely

If you add a new persisted store or cached auth state, update `clearAllClientData()` in `src/lib/clearSession.ts` so logouts and `401` refresh failures leave zero stale user data in `localStorage` or React Query's cache.

---

## 4. Run Lint & Production Build

```bash
# ESLint check
npm run lint

# Type-check & build production bundle to dist/
npm run build
```
