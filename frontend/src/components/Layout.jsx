import { Outlet, useNavigate } from '@tanstack/react-router';
import { Calendar, Heart, LogIn, LogOut, LayoutDashboard, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { useInternetIdentity } from '../../hooks/use-internet-identity';
import { useQueryClient } from '@tanstack/react-query';
import UserProfileSetup from './UserProfileSetUp';
import { useGetCallerUserProfile } from '../../hooks/use-queries';

export default function Layout() {
  const navigate = useNavigate();
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
      navigate({ to: '/' });
    } else {
      try {
        await login();
      } catch (error) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate({ to: '/' })}
              className="flex items-center gap-2 text-2xl font-bold text-primary hover:text-primary/80 transition-colors"
            >
              <Calendar className="h-7 w-7" />
              <span>EventHub</span>
            </button>
            <div className="flex items-center gap-3">
              {isAuthenticated && (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => navigate({ to: '/dashboard' })}
                    size="default"
                  >
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    My Events
                  </Button>
                  <Button onClick={() => navigate({ to: '/create' })} size="default">
                    Create Event
                  </Button>
                </>
              )}
              <Button
                onClick={handleAuth}
                disabled={isLoggingIn}
                variant={isAuthenticated ? 'outline' : 'default'}
                size="default"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Logging in...
                  </>
                ) : isAuthenticated ? (
                  <>
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4 mr-2" />
                    Login
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-card/30 backdrop-blur-sm mt-auto">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <span>© 2025. Built with</span>
            <Heart className="h-4 w-4 text-destructive fill-destructive" />
            <span>using</span>
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-primary/80 font-medium transition-colors"
            >
              caffeine.ai
            </a>
          </div>
        </div>
      </footer>

      {showProfileSetup && <UserProfileSetup />}
    </div>
  );
}
