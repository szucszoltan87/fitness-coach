import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const isOnboardingComplete = req.nextauth.token?.onboardingComplete;

    if (
      !isOnboardingComplete &&
      !pathname.startsWith("/onboarding") &&
      !pathname.startsWith("/api")
    ) {
      return NextResponse.redirect(new URL("/onboarding", req.url));
    }

    if (isOnboardingComplete && pathname.startsWith("/onboarding")) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/training-plan/:path*",
    "/workout/:path*",
    "/feedback/:path*",
    "/progress/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/achievements/:path*",
    "/onboarding/:path*",
  ],
};
