import { auth } from '@/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth

  const isLoginPage = nextUrl.pathname === '/login'
  const isSetupPage = nextUrl.pathname === '/setup'
  const isApiRoute = nextUrl.pathname.startsWith('/api')

  if (isApiRoute || isSetupPage) return NextResponse.next()

  if (!isLoggedIn && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', nextUrl))
  }

  if (isLoggedIn && isLoginPage) {
    const role = req.auth?.user?.role
    return NextResponse.redirect(new URL(role === 'parent' ? '/parent' : '/dashboard', nextUrl))
  }
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
