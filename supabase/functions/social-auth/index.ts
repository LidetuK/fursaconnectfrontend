import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders } from '../_shared/cors.ts';
import { generateTwitterAuthUrl, exchangeTwitterToken, postToTwitter, testTwitterCredentials } from './twitter-auth.ts';
import { generateAuthUrl, exchangeCodeForToken } from './oauth-utils.ts';

// Define social media API configurations
const socialConfigs = {
  facebook: {
    authUrl: 'https://www.facebook.com/v17.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v17.0/oauth/access_token',
    scope: 'public_profile,email,pages_show_list,pages_read_engagement,pages_manage_posts',
    apiUrl: 'https://graph.facebook.com/v17.0',
  },
  instagram: {
    // Instagram uses Facebook's OAuth system with different scopes
    authUrl: 'https://www.facebook.com/v17.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v17.0/oauth/access_token',
    scope: 'instagram_basic,instagram_content_publish,pages_show_list',
    apiUrl: 'https://graph.facebook.com/v17.0',
  },
  twitter: {
    // Twitter OAuth 1.0a credentials
    apiKey: Deno.env.get('TWITTER_API_KEY') || '',
    apiSecret: Deno.env.get('TWITTER_API_SECRET') || '',
    authUrl: 'https://api.twitter.com/oauth/authorize',
    requestTokenUrl: 'https://api.twitter.com/oauth/request_token',
    accessTokenUrl: 'https://api.twitter.com/oauth/access_token',
    apiUrl: 'https://api.twitter.com/1.1',
    // Approved callback URLs matching Twitter Developer Portal
    approvedCallbacks: [
      'https://skilllinkafricapremium.vercel.app/auth/social-callback',
      'http://localhost:8080/auth/social-callback',
      'http://localhost:3000/auth/social-callback',
      'https://cdcde2d6-d698-41ac-9c72-bdaecfd82351.lovableproject.com/auth/social-callback',
      'https://id-preview--cdcde2d6-d698-41ac-9c72-bdaecfd82351.lovable.app/auth/social-callback',
      'https://id-preview--cdcde2d6-d698-41ac-9c72-bdaecfd82351.lovable.app/auth/twitter-callback',
      'http://localhost:5173/auth/social-callback',
      'http://localhost:5173/auth/twitter-callback'
    ]
  },
  linkedin: {
    authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
    scope: 'r_liteprofile r_emailaddress w_member_social',
    apiUrl: 'https://api.linkedin.com/v2',
  },
};

// An in-memory store for tokens - in production, use a proper database
const tokenStore: Record<string, any> = {};
const tempTwitterSecrets: Record<string, string> = {};

serve(async (req) => {
  console.log('social-auth function invoked');
  // Handle preflight CORS
  if (req.method === 'OPTIONS') {
    console.log('OPTIONS request received');
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const path = url.pathname.split('/').pop() || '';
    console.log('Request path:', path);
    let requestData;
    try {
      requestData = await req.json();
      console.log('Request data:', requestData);
    } catch (jsonError) {
      console.error('Failed to parse JSON body:', jsonError);
      return new Response(
        JSON.stringify({ error: 'Invalid JSON body' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Generate OAuth URL
    if (requestData.path === 'auth-url') {
      const { platform, redirectUri, state } = requestData;
      console.log('auth-url requested', { platform, redirectUri, state });
      
      if (!platform || !redirectUri) {
        console.error('Missing required parameters for auth-url', { platform, redirectUri });
        return new Response(
          JSON.stringify({ error: 'Missing required parameters' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      try {
        // For Twitter OAuth 1.0a, we need to generate a request token first
        if (platform === 'twitter') {
          // Extract userId from state
          let userId = '';
          try {
            const stateObj = JSON.parse(state || '{}');
            userId = stateObj.userId || '';
            console.log('Extracted userId from state:', userId);
          } catch (e) {
            console.error('Error parsing state:', e);
          }
          const { authUrl, oauthToken, oauthTokenSecret } = await generateTwitterAuthUrl(userId, redirectUri, socialConfigs);
          // Store the oauth_token_secret for local testing
          if (oauthToken && oauthTokenSecret) {
            tempTwitterSecrets[oauthToken] = oauthTokenSecret;
            console.log('Stored oauth_token_secret in tempTwitterSecrets for', oauthToken);
          }
          console.log('Generated Twitter authUrl:', authUrl);
          return new Response(
            JSON.stringify({ authUrl, oauthToken, oauthTokenSecret }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        } else {
          // For other platforms using OAuth 2.0
          const authUrl = generateAuthUrl(platform, redirectUri, state || '', socialConfigs);
          console.log('Generated OAuth 2.0 authUrl:', authUrl);
          return new Response(
            JSON.stringify({ authUrl }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      } catch (error) {
        console.error('Error generating auth URL:', error);
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }
    
    // Twitter token exchange endpoint
    if (requestData.path === 'twitter-token') {
      const { oauth_token, oauth_verifier, userId, oauth_token_secret } = requestData;
      console.log('twitter-token requested', { oauth_token, oauth_verifier, userId, oauth_token_secret });
      
      if (!oauth_token || !oauth_verifier) {
        console.error('Missing required parameters for Twitter token exchange', { oauth_token, oauth_verifier });
        return new Response(
          JSON.stringify({ error: 'Missing required parameters for Twitter token exchange' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      console.log('Processing Twitter token exchange', { oauth_token, oauth_verifier, userId, oauth_token_secret });

      try {
        // Get the token secret from the request or from our temporary storage
        let tokenSecret = oauth_token_secret;
        if (!tokenSecret && oauth_token) {
          tokenSecret = tempTwitterSecrets[oauth_token] || null;
          console.log('Retrieved token secret from temp storage', { tokenSecret });
        }
        
        const tokenData = await exchangeTwitterToken(oauth_token, oauth_verifier, tokenSecret, socialConfigs);
        console.log('Exchanged Twitter token, received tokenData:', tokenData);
        
        // Store the token with user ID
        const key = `${userId}:twitter`;
        tokenStore[key] = {
          ...tokenData,
          platformUserId: tokenData.user_id || tokenData.screen_name,
          timestamp: new Date().toISOString()
        };
        
        console.log(`Stored Twitter token for ${userId}`);
        
        return new Response(
          JSON.stringify(tokenData),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } catch (error) {
        console.error('Error exchanging Twitter token:', error);
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }
    
    // Exchange code for token (OAuth 2.0 platforms)
    if (requestData.path === 'token') {
      const { platform, code, redirectUri } = requestData;
      
      if (!platform) {
        return new Response(
          JSON.stringify({ error: 'Missing required parameters' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      try {
        // Standard OAuth 2.0 flow
        if (!code || !redirectUri) {
          return new Response(
            JSON.stringify({ error: 'Missing code or redirectUri' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        const tokenData = await exchangeCodeForToken(platform, code, redirectUri, socialConfigs);
        return new Response(
          JSON.stringify(tokenData),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } catch (error) {
        console.error('Error exchanging token:', error);
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }
    
    // Store token data
    if (requestData.path === 'store-token') {
      const { userId, platform, platformUserId, tokenData } = requestData;
      
      if (!userId || !platform || !tokenData) {
        return new Response(
          JSON.stringify({ error: 'Missing required parameters' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      try {
        // In a real implementation, store in database
        // For now, use in-memory storage
        const key = `${userId}:${platform}`;
        tokenStore[key] = {
          ...tokenData,
          platformUserId: platformUserId || tokenData.user_id || tokenData.screen_name,
          timestamp: new Date().toISOString()
        };
        
        console.log(`Stored token for ${userId}:${platform}`);
        
        return new Response(
          JSON.stringify({ success: true }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } catch (error) {
        console.error('Error storing token:', error);
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Post content to Twitter
    if (requestData.path === 'post-twitter') {
      const { text, userId } = requestData;
      
      if (!text) {
        return new Response(
          JSON.stringify({ error: 'Missing required parameters' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      try {
        // If userId is provided, use their stored tokens
        let accessToken = Deno.env.get('TWITTER_ACCESS_TOKEN');
        let accessTokenSecret = Deno.env.get('TWITTER_ACCESS_TOKEN_SECRET');
        
        if (userId) {
          const key = `${userId}:twitter`;
          if (tokenStore[key]) {
            accessToken = tokenStore[key].access_token;
            accessTokenSecret = tokenStore[key].access_token_secret;
          }
        }
        
        if (!accessToken || !accessTokenSecret) {
          throw new Error('Twitter access tokens not configured');
        }
        
        const result = await postToTwitter(text, accessToken, accessTokenSecret, socialConfigs);
        return new Response(
          JSON.stringify(result),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } catch (error) {
        console.error('Error posting to Twitter:', error);
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }
    
    // Test Twitter credentials
    if (requestData.path === 'test-twitter') {
      try {
        console.log('Testing Twitter API credentials');
        const result = await testTwitterCredentials(socialConfigs);
        return new Response(
          JSON.stringify(result),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } catch (error) {
        console.error('Error testing Twitter credentials:', error);
        return new Response(
          JSON.stringify({ valid: false, error: error.message }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }
    
    // Disconnect social account
    if (requestData.path === 'disconnect') {
      const { platform, userId } = requestData;
      
      if (!platform) {
        return new Response(
          JSON.stringify({ error: 'Missing platform parameter' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      try {
        // In a real implementation, revoke token with the platform API
        // For now, just remove from in-memory store
        if (userId) {
          const key = `${userId}:${platform}`;
          delete tokenStore[key];
          console.log(`Removed token for ${userId}:${platform}`);
        }
        
        return new Response(
          JSON.stringify({ success: true }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } catch (error) {
        console.error(`Error disconnecting ${platform}:`, error);
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Default response for unhandled routes
    return new Response(
      JSON.stringify({ error: 'Route not found' }),
      { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Unhandled error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
