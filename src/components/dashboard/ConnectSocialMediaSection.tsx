import { useState } from 'react';
import { RefreshCw, Check, Plus } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Facebook, 
  Instagram, 
  Twitter, 
  Linkedin, 
  Youtube,
  MessageCircle
} from 'lucide-react';

interface SocialPlatform {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  description: string;
  connected: boolean;
  username?: string;
  popular?: boolean;
}

const ConnectSocialMediaSection = () => {
  const [platforms, setPlatforms] = useState<SocialPlatform[]>([
    {
      id: 'telegram',
      name: 'Telegram',
      icon: <MessageCircle className="w-6 h-6" />,
      color: 'bg-blue-500',
      description: 'Connect and manage your Telegram channels',
      connected: true,
      username: '@skilllink_channel'
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      icon: <Linkedin className="w-6 h-6" />,
      color: 'bg-blue-600',
      description: 'Share professional updates and manage company pages',
      connected: true,
      username: 'SkillLink Africa',
      popular: true
    },
    {
      id: 'youtube',
      name: 'YouTube',
      icon: <Youtube className="w-6 h-6" />,
      color: 'bg-red-500',
      description: 'Connect and manage your YouTube channel',
      connected: true,
      username: 'SkillLink Channel',
      popular: true
    },
    {
      id: 'twitter',
      name: 'Twitter/X',
      icon: <Twitter className="w-6 h-6" />,
      color: 'bg-black',
      description: 'Schedule tweets and manage your Twitter presence',
      connected: true,
      username: '@skilllink_africa',
      popular: true
    },
    {
      id: 'facebook',
      name: 'Facebook',
      icon: <Facebook className="w-6 h-6" />,
      color: 'bg-blue-500',
      description: 'Manage your Facebook pages and content',
      connected: true,
      username: 'SkillLink Africa',
      popular: true
    },
    {
      id: 'instagram',
      name: 'Instagram',
      icon: <Instagram className="w-6 h-6" />,
      color: 'bg-gradient-to-r from-purple-400 to-pink-400',
      description: 'Share photos and stories, manage your Instagram presence',
      connected: true,
      username: '@skilllink_africa',
      popular: true
    }
  ]);

  const handleConnect = (platformId: string) => {
    setPlatforms(platforms.map(platform => 
      platform.id === platformId 
        ? { ...platform, connected: !platform.connected }
        : platform
    ));
  };

  const connectedCount = platforms.filter(p => p.connected).length;
  const availableCount = platforms.filter(p => !p.connected).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Connect Social Media</h1>
          <p className="text-muted-foreground">Connect and manage your social media accounts</p>
        </div>
        <Button variant="outline" className="flex items-center gap-2">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </Button>
      </div>

      {/* Connection Status */}
      <div className="flex items-center gap-4 p-4 rounded-xl bg-card/50 border border-border/50">
        <div className="flex items-center gap-2">
          <Check className="w-5 h-5 text-primary" />
          <span className="font-medium">Connected ({connectedCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <Plus className="w-5 h-5 text-muted-foreground" />
          <span className="text-muted-foreground">Available ({availableCount})</span>
        </div>
      </div>

      {/* Social Media Platforms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {platforms.map((platform) => (
          <Card key={platform.id} className="futuristic-card hover:scale-105 transition-all duration-300">
            <CardContent className="p-6">
              {/* Platform Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-lg ${platform.color} flex items-center justify-center text-white`}>
                    {platform.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{platform.name}</h3>
                    {platform.popular && (
                      <Badge variant="secondary" className="text-xs">Popular</Badge>
                    )}
                  </div>
                </div>
                <Badge variant={platform.connected ? "default" : "outline"} className="flex items-center gap-1">
                  {platform.connected ? (
                    <>
                      <Check className="w-3 h-3" />
                      Connected
                    </>
                  ) : (
                    "Available"
                  )}
                </Badge>
              </div>

              {/* Platform Description */}
              <p className="text-sm text-muted-foreground mb-4">
                {platform.description}
              </p>

              {/* Connection Info */}
              {platform.connected ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      {platform.icon}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{platform.username}</p>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => handleConnect(platform.id)}
                  >
                    Disconnect {platform.name}
                  </Button>
                </div>
              ) : (
                <Button 
                  className="w-full btn-primary"
                  onClick={() => handleConnect(platform.id)}
                >
                  Connect {platform.name}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="futuristic-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Connected</p>
                <p className="text-2xl font-bold text-primary">{connectedCount}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Check className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="futuristic-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Available</p>
                <p className="text-2xl font-bold text-primary">{availableCount}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-muted/20 flex items-center justify-center">
                <Plus className="w-6 h-6 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="futuristic-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Platforms</p>
                <p className="text-2xl font-bold text-primary">{platforms.length}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <RefreshCw className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="futuristic-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Success Rate</p>
                <p className="text-2xl font-bold text-primary">100%</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Check className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ConnectSocialMediaSection;