import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
const clerkSecret = process.env.CLERK_SECRET_KEY;

const isClerkConfigured = Boolean(
  clerkKey &&
    clerkKey.startsWith("pk_test_") &&
    clerkSecret &&
    clerkSecret.startsWith("sk_test_"),
);

const isProtectedRoute = createRouteMatcher(["/build(.*)", "/profile(.*)"]);

export default isClerkConfigured
  ? clerkMiddleware(async (auth, req) => {
      if (isProtectedRoute(req)) {
        await auth.protect();
      }
      return NextResponse.next();
    })
  : function middleware(req: any) {
      const url = new URL(req.url);
      if (url.pathname.startsWith("/build") || url.pathname.startsWith("/profile")) {
        const loginUrl = new URL("/login", req.url);
        loginUrl.searchParams.set("redirect_url", url.pathname);
        return NextResponse.redirect(loginUrl);
      }
      return NextResponse.next();
    };

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
