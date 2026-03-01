import { NextRequest, NextResponse } from 'next/server'
import { SignJWT, importPKCS8 } from 'jose'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { homedir } from 'os'

const PRIVATE_KEY_PATH =
  process.env.JWT_PRIVATE_KEY_PATH ||
  resolve(homedir(), 'Documents/PycharmProjects/deepvu-api/keys/private.pem')

const TENANT_ID = process.env.DEV_TENANT_ID || '10000000-0000-0000-0000-000000000001'
const USER_ID = process.env.DEV_USER_ID || '20000000-0000-0000-0000-000000000001'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const email = body.email || 'dev@example.com'
    const role = body.role || 'advertiser_admin'

    const pem = readFileSync(PRIVATE_KEY_PATH, 'utf-8')
    const privateKey = await importPKCS8(pem, 'RS256')

    const now = Math.floor(Date.now() / 1000)
    const token = await new SignJWT({
      sub: USER_ID,
      tenant_id: TENANT_ID,
      role,
      email,
      type: 'access',
    })
      .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
      .setIssuedAt(now)
      .setExpirationTime(now + 3600)
      .sign(privateKey)

    return NextResponse.json({
      access_token: token,
      tenant_id: TENANT_ID,
      user_id: USER_ID,
      role,
      email,
      expires_in: 3600,
    })
  } catch (err) {
    console.error('Dev login error:', err)
    return NextResponse.json(
      { error: 'Failed to generate token', detail: String(err) },
      { status: 500 },
    )
  }
}
