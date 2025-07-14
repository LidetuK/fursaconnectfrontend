import { generateTwitterOAuthSignature, validateCredentials } from "./auth-utils.ts";

// Generate parameters for a Twitter OAuth request
function generateTwitterOAuthParams(apiKey: string, timestamp = Date.now(), callback?: string): Record<string, string> {
  const params: Record<string, string> = {
    oauth_consumer_key: apiKey,
    oauth_nonce: Math.random().toString(36).substring(2),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: Math.floor(timestamp / 1000).toString(),
    oauth_version: '1.0',
  };
  
  if (callback) {
    params.oauth_callback = callback;
  }
  
  return params;
}

// Create an Authorization header for Twitter requests
function createTwitterAuthHeader(
  params: Record<string, string>, 
  signature: string
): string {
  return 'OAuth ' + Object.entries({
    ...params,
    oauth_signature: signature
  })
  .map(([key, value]) => `${encodeURIComponent(key)}="${encodeURIComponent(value as string)}"`)
  .join(', ');
}

// Specific function to handle Twitter OAuth 1.0a
export async function generateTwitterAuthUrl(userId: string, redirectUri: string, socialConfigs: any): Promise<{ authUrl: string; oauthToken: string; oauthTokenSecret: string }> {
  try {
    // Validate credentials first
    const { apiKey, apiSecret } = validateCredentials('twitter', socialConfigs);
    
    // Log redirect URI for troubleshooting
    console.log('Redirect URI:', redirectUri);
    
    // Ensure the redirect URI is in the list of approved callbacks
    if (!socialConfigs.twitter.approvedCallbacks.includes(redirectUri)) {
      console.warn(`Warning: ${redirectUri} is not in the list of approved callbacks. This might cause issues.`);
    }
    
    // Generate OAuth request parameters with callback
    const oauthParams = generateTwitterOAuthParams(apiKey);
    oauthParams.oauth_callback = redirectUri;
    
    console.log('OAuth parameters:', JSON.stringify(oauthParams, null, 2));
    
    // Generate signature for the request
    const signature = generateTwitterOAuthSignature(
      'POST',
      'https://api.twitter.com/oauth/request_token',
      oauthParams,
      apiSecret
    );
    
    // Create authorization header
    const authHeader = createTwitterAuthHeader(oauthParams, signature);
    
    console.log('Making request to get Twitter request token with callback:', redirectUri);
    console.log('Request URL:', 'https://api.twitter.com/oauth/request_token');
    
    // Get request token
    const response = await fetch('https://api.twitter.com/oauth/request_token', {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Twitter API Response Status:', response.status);
      console.error('Twitter API Response Headers:', Object.fromEntries(response.headers.entries()));
      console.error('Twitter API Response Body:', errorText);
      throw new Error(`Failed to get request token: ${response.status} - ${errorText}`);
    }
    
    const responseText = await response.text();
    console.log('Twitter response data:', responseText);
    
    const responseParams = new URLSearchParams(responseText);
    const oauthToken = responseParams.get('oauth_token');
    const oauthTokenSecret = responseParams.get('oauth_token_secret');
    const oauthCallbackConfirmed = responseParams.get('oauth_callback_confirmed');
    
    if (!oauthToken) {
      throw new Error('No oauth_token received from Twitter');
    }
    
    if (oauthCallbackConfirmed !== 'true') {
      console.warn('Warning: oauth_callback_confirmed is not true');
    }
    
    // Store token secret temporarily for later use
    console.log('Storing token secret for later use');
    
    // Generate authorization URL
    const authUrl = new URL('https://api.twitter.com/oauth/authorize');
    authUrl.searchParams.append('oauth_token', oauthToken);
    
    // Create state parameter with necessary information
    const stateObj = {
      platform: 'twitter',
      userId: userId,
      timestamp: Date.now(),
      oauth_token: oauthToken,
      oauth_token_secret: oauthTokenSecret  // Include this for the token exchange step
    };
    
    console.log('State object:', JSON.stringify(stateObj, null, 2));
    
    return {
      authUrl: authUrl.toString(),
      oauthToken: oauthToken || '',
      oauthTokenSecret: oauthTokenSecret || ''
    };
  } catch (error) {
    console.error('Error generating Twitter auth URL:', error);
    throw error;
  }
}

// Specific function to handle Twitter OAuth 1.0a token exchange
export async function exchangeTwitterToken(oauthToken: string, oauthVerifier: string, oauthTokenSecret: string | null, socialConfigs: any) {
  console.log('Exchanging Twitter token', { oauthToken, oauthVerifier, oauthTokenSecret });
  
  const { apiKey, apiSecret } = validateCredentials('twitter', socialConfigs);
  
  // Generate OAuth parameters
  const oauthParams = {
    ...generateTwitterOAuthParams(apiKey),
    oauth_token: oauthToken,
    oauth_verifier: oauthVerifier,
  };
  
  // Generate a signature for the request
  const signature = generateTwitterOAuthSignature(
    'POST',
    'https://api.twitter.com/oauth/access_token',
    oauthParams,
    apiSecret,
    oauthTokenSecret || ''
  );
  
  // Create the Authorization header
  const authHeader = createTwitterAuthHeader(oauthParams, signature);
  
  console.log('Token exchange request headers:', {
    'Authorization': authHeader,
    'Content-Type': 'application/x-www-form-urlencoded'
  });
  
  try {
    // Make the request to exchange for an access token
    const response = await fetch('https://api.twitter.com/oauth/access_token', {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: `oauth_verifier=${encodeURIComponent(oauthVerifier)}`
    });
    
    console.log('Token exchange response status:', response.status);
    console.log('Token exchange response headers:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      const error = await response.text();
      console.error('Twitter API error:', error);
      throw new Error(`Failed to get Twitter access token: ${response.status} - ${error}`);
    }
    
    const data = await response.text();
    console.log('Token exchange response body:', data);
    
    const urlParams = new URLSearchParams(data);
    
    const accessToken = urlParams.get('oauth_token');
    const accessTokenSecret = urlParams.get('oauth_token_secret');
    const userId = urlParams.get('user_id');
    const screenName = urlParams.get('screen_name');
    
    if (!accessToken || !accessTokenSecret) {
      throw new Error('Missing required token data from Twitter response');
    }
    
    // Return the access token data in a format similar to OAuth 2.0 responses
    return {
      access_token: accessToken,
      access_token_secret: accessTokenSecret,
      user_id: userId || '',
      screen_name: screenName || '',
      // Include the original oauth_token for state verification
      oauth_token: oauthToken
    };
  } catch (error) {
    console.error('Error getting Twitter access token:', error);
    throw error;
  }
}

export async function postToTwitter(text: string, accessToken: string, accessTokenSecret: string, socialConfigs: any) {
  const apiKey = socialConfigs.twitter.apiKey;
  const apiSecret = socialConfigs.twitter.apiSecret;
  
  if (!apiKey || !apiSecret) {
    throw new Error("Missing Twitter API credentials");
  }
  
  // For Twitter API v1.1, we need to use OAuth 1.0a for authentication
  const tweetUrl = `${socialConfigs.twitter.apiUrl}/statuses/update.json`;
  
  try {
    // Generate OAuth parameters
    const oauthParams = {
      ...generateTwitterOAuthParams(apiKey),
      oauth_token: accessToken,
    };
    
    // Generate a signature for the request - don't include the status in signature calculation
    const signature = generateTwitterOAuthSignature(
      'POST',
      tweetUrl,
      oauthParams,
      apiSecret,
      accessTokenSecret
    );
    
    // Create the Authorization header
    const authHeader = createTwitterAuthHeader(oauthParams, signature);
    
    console.log("Posting to Twitter with auth header:", authHeader);
    console.log("Tweet text:", text);
    
    const response = await fetch(tweetUrl, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: `status=${encodeURIComponent(text)}`
    });
    
    const responseText = await response.text();
    console.log("Twitter API response:", responseText);
    
    if (!response.ok) {
      throw new Error(`Twitter API error: ${response.status} - ${responseText}`);
    }
    
    try {
      return JSON.parse(responseText);
    } catch (e) {
      console.log("Error parsing JSON response:", e);
      return { success: true, rawResponse: responseText };
    }
  } catch (error) {
    console.error('Error posting to Twitter:', error);
    throw error;
  }
}

export async function testTwitterCredentials(socialConfigs: any) {
  const apiKey = socialConfigs.twitter.apiKey;
  const apiSecret = socialConfigs.twitter.apiSecret;
  
  console.log('Testing Twitter credentials...');
  console.log('API Key length:', apiKey?.length || 0);
  console.log('API Secret length:', apiSecret?.length || 0);
  
  if (!apiKey || !apiSecret) {
    console.error('Missing Twitter API credentials');
    throw new Error("Missing Twitter API credentials");
  }
  
  try {
    // Generate OAuth parameters
    const oauthParams = generateTwitterOAuthParams(apiKey);
    
    // Generate a signature for the request
    const signature = generateTwitterOAuthSignature(
      'GET',
      'https://api.twitter.com/1.1/account/verify_credentials.json',
      oauthParams,
      apiSecret
    );
    
    // Create the Authorization header
    const authHeader = createTwitterAuthHeader(oauthParams, signature);
    
    console.log('Testing API with OAuth 1.0a...');
    const testResponse = await fetch('https://api.twitter.com/1.1/help/configuration.json', {
      headers: {
        'Authorization': authHeader
      }
    });
    
    if (!testResponse.ok) {
      const errorText = await testResponse.text();
      console.error('Twitter API test error:', errorText);
      console.error('Response status:', testResponse.status);
      console.error('Response headers:', Object.fromEntries(testResponse.headers.entries()));
      throw new Error(`Twitter API error: ${testResponse.status} - ${errorText}`);
    }
    
    console.log("Twitter API credentials are valid");
    return { valid: true, message: 'Twitter API credentials are valid' };
  } catch (error) {
    console.error('Error testing Twitter credentials:', error);
    throw error;
  }
}
