import React from 'react';

const clientId = import.meta.env.VITE_GOOGLE_ADS_CLIENT_ID;
const redirectUri = import.meta.env.VITE_GOOGLE_ADS_REDIRECT_URI;
const developerToken = import.meta.env.VITE_GOOGLE_ADS_DEVELOPER_TOKEN;
const mccId = import.meta.env.VITE_GOOGLE_ADS_MCC_ID;

const SCOPE = 'https://www.googleapis.com/auth/adwords';
const RESPONSE_TYPE = 'code';
const ACCESS_TYPE = 'offline';
const PROMPT = 'consent';

export function GoogleAdsConnectButton() {
  const handleConnect = () => {
    const oauthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
      clientId
    )}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=${RESPONSE_TYPE}&scope=${encodeURIComponent(
      SCOPE
    )}&access_type=${ACCESS_TYPE}&prompt=${PROMPT}`;
    window.location.href = oauthUrl;
  };

  return (
    <button onClick={handleConnect} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
      Connect Google Ads
    </button>
  );
}

export default GoogleAdsConnectButton; 