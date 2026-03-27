// Auth hook to provide user profile and coach persona
// In production, this would connect to your auth provider (Supabase, NextAuth, etc.)

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  coachPersona: "tough-sergeant" | "supportive-friend" | "expert-companion";
  subscriptionType: "free" | "pro";
}

export function useAuth() {
  // Mock data - in production, get from your auth provider
  const profile: UserProfile = {
    id: "user_123",
    email: "trader@example.com",
    name: "Trading Buddy",
    coachPersona: "expert-companion",
    subscriptionType: "pro"
  };

  const isAuthenticated = true;

  const logout = () => {
    // Handle logout logic
    console.log("Logging out...");
  };

  return {
    profile,
    isAuthenticated,
    logout
  };
}
