import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Lee la expiración (exp, en segundos) del JWT sin verificar la firma: solo sirve para
 * saber si la sesión ya venció. La API sigue siendo la que valida el token.
 */
function tokenExpired(token: string): boolean {
  try {
    const payload = token.split('.')[1];
    if (!payload) return true;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(payload.length / 4) * 4, '=');
    const { exp } = JSON.parse(atob(base64)) as { exp?: number };
    return typeof exp !== 'number' || exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

function clearSession(response: NextResponse) {
  response.cookies.delete('auth_token');
  response.cookies.delete('session');
  return response;
}

export function middleware(request: NextRequest) {
  const rawToken = request.cookies.get('auth_token')?.value;
  const { pathname } = request.nextUrl;

  // allow direct access to assets (public files)
  if (pathname.includes('.')) {
    return NextResponse.next();
  }

  const isPublicPath = pathname === '/ingresar' || pathname === '/login';

  // La cookie dura más que el JWT (2 h): un token vencido equivale a no tener sesión.
  const expired = Boolean(rawToken) && tokenExpired(rawToken!);
  const token = expired ? undefined : rawToken;

  // If the user is authenticated and tries to access the login page, redirect to dashboard.
  if (isPublicPath && token) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // If the user is not authenticated and tries to access a protected page, redirect to login.
  if (!isPublicPath && !token) {
    const response = NextResponse.redirect(new URL('/ingresar', request.url));
    return expired ? clearSession(response) : response;
  }

  const response = NextResponse.next();
  return expired ? clearSession(response) : response;
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};
