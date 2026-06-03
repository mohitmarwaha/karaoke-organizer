import { withAuth } from "next-auth/middleware";
import type { NextRequest } from "next/server";

// next-auth/middleware exports `withAuth` which handles JWT token validation
// and redirects to the signIn page when unauthenticated.
// In Next.js 16, the proxy file replaces middleware.ts.
const authMiddleware = withAuth({
  pages: {
    signIn: "/admin/login",
  },
});

export function proxy(req: NextRequest) {
  return (authMiddleware as (req: NextRequest) => Response | undefined | void)(req);
}

export const config = {
  matcher: ["/admin/events/:path*"],
};
