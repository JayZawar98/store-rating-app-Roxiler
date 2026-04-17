import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LogOut, Store, Lock } from 'lucide-react';
import { useAuth } from '@/_core/hooks/useAuth';
import { toast } from 'sonner';

export default function UserDashboard() {
  const [, navigate] = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F8F9FA] relative overflow-hidden font-sans">
      <header className="sticky top-0 z-10 bg-[#050505]/80 backdrop-blur-3xl shadow-2xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-white">Welcome, {user?.name}</h1>
            <p className="text-sm text-muted-foreground">Normal User Dashboard</p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 cursor-pointer group bg-white/5 border-white/10 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] hover:bg-white/10 hover:border-white/20 hover:shadow-[0_8px_40px_rgb(157,78,221,0.2)] transition-all duration-300 rounded-3xl" onClick={() => navigate('/user/stores')}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white group-hover:text-primary transition-colors">Browse Stores</h2>
                <p className="text-sm text-white/50 mt-1">View and rate stores</p>
              </div>
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 group-hover:bg-primary/20 transition-colors shadow-inner">
                 <Store className="h-6 w-6 text-primary drop-shadow-[0_0_8px_rgba(157,78,221,0.8)]" />
              </div>
            </div>
          </Card>

          <Card className="p-6 cursor-pointer group bg-white/5 border-white/10 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] hover:bg-white/10 hover:border-white/20 hover:shadow-[0_8px_40px_rgb(157,78,221,0.2)] transition-all duration-300 rounded-3xl" onClick={() => navigate('/user/change-password')}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white group-hover:text-primary transition-colors">Change Password</h2>
                <p className="text-sm text-white/50 mt-1">Update your protocol</p>
              </div>
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 group-hover:bg-primary/20 transition-colors shadow-inner">
                 <Lock className="h-6 w-6 text-primary drop-shadow-[0_0_8px_rgba(157,78,221,0.8)]" />
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
