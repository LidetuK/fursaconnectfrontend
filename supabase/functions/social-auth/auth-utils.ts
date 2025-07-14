import { createHmac } from "https://deno.land/std@0.168.0/node/crypto.ts";

// Twitter OAuth 1.0a signature generation
export function generateTwitterOAuthSignature(
  method: string,
  url: string,
  params: Record<string, string>,
  consumerSecret: string,
  tokenSecret: string = ""
): string {
  const signatureBaseString = `${method}&${encodeURIComponent(
    url
  )}&${encodeURIComponent(
    Object.entries(params)
      .sort()
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join("&")
  )}`;
  
  const signingKey = `${encodeURIComponent(consumerSecret)}&${encodeURIComponent(tokenSecret)}`;
  const hmacSha1 = createHmac("sha1", signingKey);
  const signature = hmacSha1.update(signatureBaseString).digest("base64");

  console.log("Signature Base String:", signatureBaseString);
  console.log("Signing Key:", signingKey);
  console.log("Generated Signature:", signature);

  return signature;
}

// Helper function to get API credentials for a platform
export function getPlatformCredentials(platform: string, socialConfigs: any): { apiKey: string; apiSecret: string } {
  switch (platform) {
    case 'facebook':
      return {
        apiKey: Deno.env.get('FACEBOOK_CLIENT_ID') || '',
        apiSecret: Deno.env.get('FACEBOOK_CLIENT_SECRET') || '',
      };
    case 'instagram': 
      // Instagram uses Facebook credentials
      return {
        apiKey: Deno.env.get('FACEBOOK_CLIENT_ID') || '',
        apiSecret: Deno.env.get('FACEBOOK_CLIENT_SECRET') || '',
      };
    case 'twitter':
      return {
        apiKey: socialConfigs.twitter.apiKey || '',
        apiSecret: socialConfigs.twitter.apiSecret || '',
      };
    case 'linkedin':
      return {
        apiKey: Deno.env.get('LINKEDIN_CLIENT_ID') || '',
        apiSecret: Deno.env.get('LINKEDIN_CLIENT_SECRET') || '',
      };
    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }
}

// Validate required API keys for a platform
export function validateCredentials(platform: string, socialConfigs: any): { apiKey: string; apiSecret: string } {
  const { apiKey, apiSecret } = getPlatformCredentials(platform, socialConfigs);
  if (!apiKey || !apiSecret) {
    throw new Error(`Missing ${platform} API credentials`);
  }
  return { apiKey, apiSecret };
}
