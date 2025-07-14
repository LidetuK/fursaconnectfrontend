
import { validateCredentials } from "./auth-utils.ts";

// Generate OAuth URL for the specified platform
export function generateAuthUrl(platform: string, redirectUri: string, state: string, socialConfigs: any) {
  if (!socialConfigs[platform]) {
    throw new Error(`Unsupported platform: ${platform}`);
  }
  
  const { clientId } = validateCredentials(platform, socialConfigs);
  const config = socialConfigs[platform];
  
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: config.scope,
    state,
  });

  return `${config.authUrl}?${params.toString()}`;
}

// Exchange OAuth code for access token
export async function exchangeCodeForToken(platform: string, code: string, redirectUri: string, socialConfigs: any) {
  if (!socialConfigs[platform]) {
    throw new Error(`Unsupported platform: ${platform}`);
  }
  
  const { clientId, clientSecret } = validateCredentials(platform, socialConfigs);
  const config = socialConfigs[platform];
  
  const params = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
  });

  try {
    const response = await fetch(config.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error(`Error exchanging code for token: ${errorData}`);
      throw new Error(`Failed to exchange code for token: ${response.status} - ${errorData}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error exchanging code for token:', error);
    throw error;
  }
}
