
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Middleware is no longer needed as there are no protected routes.
export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  // No matcher needed anymore.
  matcher: [],
}
