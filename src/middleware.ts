import { withAuth } from "next-auth/middleware"

export default withAuth({
  pages: {
    signIn: "/login",
  },
})

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/tutores/:path*",
    "/pets/:path*",
    "/vacinas/:path*",
    "/agenda/:path*",
    "/banho-tosa/:path*",
    "/historico/:path*",
    "/financeiro/:path*",
    "/empresa/:path*",
    "/usuarios/:path*",
  ],
}
