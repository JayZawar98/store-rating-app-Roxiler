import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { Loader2 } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';

export default function LoginPage() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loginMutation = useMutation({
    mutationFn: () => api.auth.login(email, password),
    onSuccess: (data) => {
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else if (data.user.role === 'user') {
        navigate('/user');
      } else if (data.user.role === 'store_owner') {
        navigate('/store-owner');
      }
      toast.success('Login successful!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Login failed');
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    loginMutation.mutate();
  };

  const isLoading = loginMutation.isPending;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] text-[#F8F9FA] p-4 relative overflow-hidden font-sans">
      
      {/* Aurora Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-[#9D4EDD] opacity-20 blur-[120px] animate-blob" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#00F5FF] opacity-15 blur-[100px] animate-blob mix-blend-screen" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
      </div>

      <Card className="w-full max-w-md relative z-10 bg-[#050505]/70 backdrop-blur-2xl border border-white/10 shadow-[0_8px_40px_rgb(157,78,221,0.15)] rounded-3xl p-2 pb-6">
        <CardHeader className="space-y-3 pb-8 pt-8">
          <CardTitle className="text-3xl font-heading font-black tracking-tight text-center drop-shadow-md">
            Store Rating
          </CardTitle>
          <CardDescription className="text-center text-white/50 font-medium">
            Access the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/80 font-bold ml-1">Email Directive</Label>
              <Input
                id="email"
                type="email"
                placeholder="system@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="h-14 bg-white/5 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/30 transition-all font-medium"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-white/80 font-bold ml-1">Passcode</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="h-14 bg-white/5 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/30 transition-all font-medium"
              />
            </div>

            <Button type="submit" className="w-full h-14 rounded-xl font-bold tracking-wide text-md bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(157,78,221,0.4)] hover:shadow-[0_0_30px_rgba(157,78,221,0.6)] transition-all duration-300 mt-4" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              {isLoading ? 'Decrypting...' : 'Initialize Session'}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10 relative">
            <p className="text-sm text-white/50 text-center mb-4 font-semibold tracking-wide uppercase">
              No clearance?
            </p>
            <Button
              variant="outline"
              className="w-full h-12 rounded-xl border border-white/10 bg-transparent hover:bg-white/5 text-white/80 hover:text-white font-bold transition-all"
              onClick={() => navigate('/register')}
              disabled={isLoading}
            >
              Request Access
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
