import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import SocialMediaFeatureExplanation from './SocialMediaFeatureExplanation';
import { SocialMediaCard } from './SocialMediaCard';
import { useSocialMediaConnections } from '@/hooks/useSocialMediaConnections';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSocialAccounts } from '@/hooks/social/useSocialAccounts';
import SocialMediaPostSection from './SocialMediaPostSection';
import { GoogleLoginButton } from '@/components/auth/GoogleLoginButton';
import { useGoogleAuth } from '@/hooks/useGoogleAuth';
import { GoogleAdsConnectButton } from '@/components/google-ads/GoogleAdsConnectButton';

const SocialMediaConnector = () => {
  const location = useLocation();
  const { socialAccounts, loadUserSocialAccounts } = useSocialAccounts();
  const {
    connectAccount,
    disconnectAccount,
    checkConnectionStatus
  } = useSocialMediaConnections();
  const { startGoogleLogin } = useGoogleAuth();

  // Platforms to show in the UI
  const platforms = [
    { platform: 'facebook', label: 'Facebook' },
    { platform: 'instagram', label: 'Instagram' },
    { platform: 'twitter', label: 'Twitter' },
    { platform: 'linkedin', label: 'LinkedIn' },
  ];

  useEffect(() => {
    if (location.hash === '#social') {
      console.log('Social hash detected, refreshing social accounts');
      loadUserSocialAccounts();
      checkConnectionStatus();
      window.history.replaceState(
        {},
        document.title,
        location.pathname
      );
    }
  }, [location.hash, loadUserSocialAccounts, checkConnectionStatus]);

  // Map backend socialAccounts to UI state for cards
  const getAccountStatus = (platform: string) => {
    const found = socialAccounts.find(acc => acc.platform === platform);
    return {
      connected: !!found,
      username: found?.platform_user_id || '',
    };
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Social Media Integration</CardTitle>
        <CardDescription>
          Connect your social media accounts to schedule and publish content directly from our platform.
        </CardDescription>
      </CardHeader>
      <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {platforms.map(({ platform }) => {
              const { connected, username } = getAccountStatus(platform);
              return (
                <SocialMediaCard
                  key={platform}
                  platform={platform as "facebook" | "instagram" | "twitter" | "linkedin"}
                  connected={connected}
                  username={username}
                  onConnect={connectAccount}
                  onDisconnect={disconnectAccount}
                />
              );
            })}
            {/* Google Ads connect card (replaces Google login card) */}
            <div className="flex flex-col items-center justify-between border rounded-lg p-4 bg-gray-50">
              <div className="flex items-center gap-2 mb-2">
                <img src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" alt="Google Ads" className="w-6 h-6" />
                <span className="font-medium">Google Ads</span>
              </div>
              <p className="text-sm text-gray-500 mb-2">Connect your Google Ads account</p>
              <GoogleAdsConnectButton />
            </div>
            {/* YouTube connect card */}
            <div className="flex flex-col items-center justify-between border rounded-lg p-4 bg-gray-50">
              <div className="flex items-center gap-2 mb-2">
                <img src="https://upload.wikimedia.org/wikipedia/commons/b/b8/YouTube_Logo_2017.svg" alt="YouTube" className="w-10 h-6" />
                <span className="font-medium">YouTube</span>
              </div>
              <p className="text-sm text-gray-500 mb-2">Connect your YouTube account</p>
              <button
                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded"
                onClick={() => window.location.href = 'http://localhost:3000/auth/youtube'}
              >
                Connect YouTube
              </button>
            </div>
          </div>
        {/* Removed <SocialMediaPostSection /> from here */}
      </CardContent>
    </Card>
  );
};

export default SocialMediaConnector;
