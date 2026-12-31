import { NextResponse } from 'next/server'

/** PayStation is retired; redirect to dues page. */
export async function GET(request: Request): Promise<NextResponse> {
  return NextResponse.redirect(new URL('/dashboard/dues', request.url), 302)
}

export async function POST(request: Request): Promise<NextResponse> {
  return NextResponse.redirect(new URL('/dashboard/dues', request.url), 303)
}
