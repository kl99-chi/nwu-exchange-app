import ImageKit from 'imagekit';
import { NextResponse } from 'next/server';

// Client-side uploads to ImageKit must be signed with the private key, and
// that key must never reach the browser. This route runs on the server,
// generates a short-lived signature/token/expire trio, and hands only
// those (not the private key itself) back to the client -- which then
// uploads the file directly to ImageKit using them.
export async function GET() {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
  const urlEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;

  if (!privateKey || !publicKey || !urlEndpoint) {
    return NextResponse.json(
      { error: 'ImageKit environment variables are not configured on the server.' },
      { status: 500 }
    );
  }

  const imagekit = new ImageKit({ publicKey, privateKey, urlEndpoint });
  const authParams = imagekit.getAuthenticationParameters();

  return NextResponse.json(authParams);
}