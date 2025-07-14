export const useGoogleAuth = () => {
  // Update this to your actual NestJS backend Google OAuth endpoint
  const backendUrl = "http://localhost:3000/auth/google";

  const startGoogleLogin = () => {
    window.location.href = backendUrl;
  };

  return { startGoogleLogin };
};