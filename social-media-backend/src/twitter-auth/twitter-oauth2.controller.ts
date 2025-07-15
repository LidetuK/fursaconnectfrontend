import { Controller, Get, Req, Res, Query, UseGuards, Body, Post } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { Request, Response } from 'express';
import * as crypto from 'crypto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SocialAccount } from '../users/social-account.entity';
import { JwtService } from '@nestjs/jwt';

@Controller('auth/twitter2')
export class TwitterOAuth2Controller {
  constructor(
    private configService: ConfigService,
    @InjectRepository(SocialAccount)
    private socialAccountRepo: Repository<SocialAccount>,
    private jwtService: JwtService,
  ) {}

  // Helper: Generate PKCE code verifier and challenge
  private generatePKCE() {
    const codeVerifier = crypto.randomBytes(32).toString('base64url');
    const codeChallenge = crypto
      .createHash('sha256')
      .update(codeVerifier)
      .digest('base64url');
    return { codeVerifier, codeChallenge };
  }

  // Step 1: Start OAuth 2.0 flow
  @Get()
  async startAuth(@Req() req: Request, @Res() res: Response) {
    const { codeVerifier, codeChallenge } = this.generatePKCE();
    // Store codeVerifier in session/cookie (for demo, use cookie)
    res.cookie('twitter_code_verifier', codeVerifier, { httpOnly: true, sameSite: 'lax', path: '/' });
    const clientId = this.configService.get<string>('TWITTER_CLIENT_ID');
    const callbackUrl = this.configService.get<string>('TWITTER_CALLBACK_URL');
    if (!clientId || !callbackUrl) {
      throw new Error('Missing Twitter OAuth environment variables');
    }
    const state = crypto.randomBytes(16).toString('hex');
    const scope = [
      'tweet.read',
      'tweet.write',
      'users.read',
      'offline.access',
    ].join(' ');
    const authUrl =
      'https://twitter.com/i/oauth2/authorize' +
      `?response_type=code` +
      `&client_id=${encodeURIComponent(clientId)}` +
      `&redirect_uri=${encodeURIComponent(callbackUrl)}` +
      `&scope=${encodeURIComponent(scope)}` +
      `&state=${state}` +
      `&code_challenge=${codeChallenge}` +
      `&code_challenge_method=S256`;
    return res.redirect(authUrl);
  }

  // Step 2: Handle callback
  @Get('callback')
  async handleCallback(@Req() req: Request, @Res() res: Response, @Query() query: any) {
    const { code, state, error } = query;
    if (error) {
      return res.status(400).json({ error });
    }
    const codeVerifier = req.cookies['twitter_code_verifier'];
    if (!codeVerifier) {
      return res.status(400).json({ error: 'Missing PKCE code verifier' });
    }
    const clientId = this.configService.get<string>('TWITTER_CLIENT_ID');
    const clientSecret = this.configService.get<string>('TWITTER_CLIENT_SECRET');
    const callbackUrl = this.configService.get<string>('TWITTER_CALLBACK_URL');
    if (!clientId || !clientSecret || !callbackUrl) {
      throw new Error('Missing Twitter OAuth environment variables');
    }
    try {
      // Exchange code for access token
      const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
      const tokenRes = await axios.post('https://api.twitter.com/2/oauth2/token',
        new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri: callbackUrl,
          code_verifier: codeVerifier,
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': `Basic ${basicAuth}`,
          }
        }
      );
      // Store tokens in social_accounts table
      const jwt = req.cookies['jwt'];
      if (!jwt) {
        return res.status(401).json({ error: 'Missing authentication token' });
      }
      const payload = this.jwtService.decode(jwt) as any;
      const userId = payload?.sub;
      if (!userId) {
        return res.status(401).json({ error: 'Invalid session' });
      }
      await this.socialAccountRepo.upsert({
        user_id: userId,
        platform: 'twitter',
        access_token: tokenRes.data.access_token,
        refresh_token: tokenRes.data.refresh_token,
        expires_at: tokenRes.data.expires_in ? new Date(Date.now() + tokenRes.data.expires_in * 1000) : undefined,
        // Optionally add more fields if available (platform_user_id, screen_name, etc.)
      }, ['user_id', 'platform']);
      res.clearCookie('twitter_code_verifier');
      // Redirect to dashboard or success page
      return res.redirect('http://localhost:8080/dashboard#social');
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to exchange code', details: err.response?.data || err.message });
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('test')
  async testConnection(@Req() req: Request, @Res() res: Response) {
    // Assume req.user.sub contains the user ID (from JWT)
    const user: any = (req as any).user || {};
    const userId = user.sub;
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Not authenticated' });
    }
    const account = await this.socialAccountRepo.findOne({
      where: { user_id: userId, platform: 'twitter' },
    });
    if (account && account.access_token) {
      return res.json({ success: true });
    } else {
      return res.json({ success: false });
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('post')
  async postTweet(@Req() req: Request, @Body() body: { text: string }, @Res() res: Response) {
    const user: any = (req as any).user || {};
    const userId = user.sub;
    if (!userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    const account = await this.socialAccountRepo.findOne({
      where: { user_id: userId, platform: 'twitter' },
    });
    if (!account || !account.access_token) {
      return res.status(400).json({ error: 'Twitter account not connected' });
    }
    try {
      const tweetRes = await axios.post(
        'https://api.twitter.com/2/tweets',
        { text: body.text },
        {
          headers: {
            'Authorization': `Bearer ${account.access_token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return res.json({ success: true, tweet: tweetRes.data });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to post tweet', details: err.response?.data || err.message });
    }
  }

  @Get('posts')
  async getTwitterPosts(@Req() req: Request, @Res() res: Response) {
    const jwt = req.cookies['jwt'];
    if (!jwt) return res.status(401).json({ error: 'Missing authentication token' });
    const payload = this.jwtService.decode(jwt) as any;
    const userId = payload?.sub;
    if (!userId) return res.status(401).json({ error: 'Invalid session' });

    const account = await this.socialAccountRepo.findOne({ where: { user_id: userId, platform: 'twitter' } });
    if (!account || !account.access_token) {
      return res.status(400).json({ error: 'Twitter account not connected' });
    }
    const accessToken = account.access_token;

    try {
      // Fetch user profile
      const userRes = await axios.get('https://api.twitter.com/2/users/me', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      // Fetch recent tweets
      const tweetsRes = await axios.get(`https://api.twitter.com/2/users/${userRes.data.data.id}/tweets`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { max_results: 10 }
      });
      return res.json({ profile: userRes.data.data, tweets: tweetsRes.data.data });
    } catch (err: any) {
      console.error('Twitter API error:', err.response?.data || err.message);
      return res.status(500).json({ error: 'Failed to fetch Twitter data' });
    }
  }
} 