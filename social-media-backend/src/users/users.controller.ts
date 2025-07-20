import { Controller, Get, Req, UseGuards, Delete, Param, Res } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Request, Response } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { SocialAccount } from './social-account.entity';

@Controller('user')
export class UsersController {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(SocialAccount)
    private readonly socialAccountRepo: Repository<SocialAccount>,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('social-accounts')
  async getSocialAccounts(@Req() req: Request) {
    // req.user is set by JwtStrategy
    const userJwt: any = (req as any).user;
    if (!userJwt?.sub) {
      return { accounts: [] };
    }
    // Fetch all social accounts for the user
    const accounts = await this.socialAccountRepo.find({ where: { user_id: userJwt.sub } });
    // Map to frontend format
    const mapped = accounts.map(acc => ({
      platform: acc.platform,
      platform_user_id: acc.platform_user_id,
      screen_name: acc.screen_name,
      metadata: acc.metadata,
    }));
    return { accounts: mapped };
  }

  @UseGuards(JwtAuthGuard)
  @Get('social-accounts/twitter')
  async getTwitterAccount(@Req() req: Request) {
    // req.user is set by JwtStrategy
    const userJwt: any = (req as any).user;
    if (!userJwt?.sub) {
      return { account: null };
    }
    // Fetch Twitter account for the user
    const account = await this.socialAccountRepo.findOne({ 
      where: { user_id: userJwt.sub, platform: 'twitter' } 
    });
    
    if (!account) {
      return { account: null };
    }
    
    return { 
      account: {
        platform: account.platform,
        platform_user_id: account.platform_user_id,
        screen_name: account.screen_name,
        metadata: account.metadata,
      }
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('social-accounts/youtube')
  async getYouTubeAccount(@Req() req: Request) {
    // req.user is set by JwtStrategy
    const userJwt: any = (req as any).user;
    if (!userJwt?.sub) {
      return { account: null };
    }
    // Fetch YouTube account for the user
    const account = await this.socialAccountRepo.findOne({ 
      where: { user_id: userJwt.sub, platform: 'youtube' } 
    });
    
    if (!account) {
      return { account: null };
    }
    
    return { 
      account: {
        platform: account.platform,
        platform_user_id: account.platform_user_id,
        screen_name: account.screen_name,
        metadata: account.metadata,
        channelName: account.screen_name || 'YouTube Channel'
      }
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('social-accounts/linkedin')
  async getLinkedInAccount(@Req() req: Request) {
    // req.user is set by JwtStrategy
    const userJwt: any = (req as any).user;
    if (!userJwt?.sub) {
      return { account: null };
    }
    // Fetch LinkedIn account for the user
    const account = await this.socialAccountRepo.findOne({ 
      where: { user_id: userJwt.sub, platform: 'linkedin' } 
    });
    
    if (!account) {
      return { account: null };
    }
    
    return { 
      account: {
        platform: account.platform,
        platform_user_id: account.platform_user_id,
        screen_name: account.screen_name,
        metadata: account.metadata,
        name: account.screen_name || 'LinkedIn Profile'
      }
    };
  }

  @UseGuards(JwtAuthGuard)
  @Delete('social-accounts/:platform')
  async disconnectSocialAccount(
    @Req() req: Request,
    @Param('platform') platform: string,
    @Res() res: Response
  ) {
    const userJwt: any = (req as any).user;
    if (!userJwt?.sub) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const userId = userJwt.sub;
    try {
      const result = await this.socialAccountRepo.delete({ user_id: userId, platform });
      if (result.affected === 0) {
        return res.status(404).json({ error: 'Account not found' });
      }
      return res.json({ success: true });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to disconnect account', details: err.message });
    }
  }
} 