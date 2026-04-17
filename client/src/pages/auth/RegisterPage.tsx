import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const [, navigate] = useLocation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const registerMutation = useMutation({
    mutationFn: (data: { name: string; email: string; address: string; password: string }) =>
      api.auth.register(data),
    onSuccess: () => {
      toast.success('Registration successful! Please log in.');
      navigate('/login');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Registration failed');
    },
  });

  const isLoading = registerMutation.isPending;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.name || !formData.email || !formData.address || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.name.length < 20) {
      toast.error('Name must be at least 20 characters');
      return;
    }

    if (formData.name.length > 60) {
      toast.error('Name must be at most 60 characters');
      return;
    }

    if (formData.address.length > 400) {
      toast.error('Address must be at most 400 characters');
      return;
    }

    if (formData.password.length < 8 || formData.password.length > 16) {
      toast.error('Password must be 8-16 characters');
      return;
    }

    if (!/[A-Z]/.test(formData.password)) {
      toast.error('Password must contain at least one uppercase letter');
      return;
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password)) {
      toast.error('Password must contain at least one special character');
      return;
    }

    registerMutation.mutate({
      name: formData.name,
      email: formData.email,
      address: formData.address,
      password: formData.password,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] text-[#F8F9FA] p-4 relative overflow-hidden font-sans py-12">
      
      {/* Aurora Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-[#00F5FF] opacity-15 blur-[120px] animate-blob" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#9D4EDD] opacity-20 blur-[100px] animate-blob mix-blend-screen" style={{ animationDelay: '3s' }} />
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
      </div>

      <Card className="w-full max-w-lg relative z-10 bg-[#050505]/70 backdrop-blur-2xl border border-white/10 shadow-[0_8px_40px_rgb(0,245,255,0.1)] rounded-3xl p-2 pb-6">
        <CardHeader className="space-y-3 pb-8 pt-8 text-center">
          <CardTitle className="text-3xl font-heading font-black tracking-tight drop-shadow-md">
            Create Account
          </CardTitle>
          <CardDescription className="text-white/50 font-medium">
            Join our exclusive platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-white/80 font-bold ml-1">Full Identity</Label>
              <Input
                id="name"
                name="name"
                placeholder="20-60 characters required"
                value={formData.name}
                onChange={handleChange}
                disabled={isLoading}
                className="h-12 bg-white/5 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/30 transition-all font-medium"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white/80 font-bold ml-1">Email Endpoint</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@domain.com"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="h-12 bg-white/5 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/30 transition-all font-medium"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white/80 font-bold ml-1">Passcode</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Min 8 chars"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="h-12 bg-white/5 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/30 transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-white/80 font-bold ml-1">Physical Address</Label>
              <Textarea
                id="address"
                name="address"
                placeholder="Max 400 characters"
                value={formData.address}
                onChange={handleChange}
                disabled={isLoading}
                rows={2}
                className="bg-white/5 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/30 transition-all font-medium py-3 resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-white/80 font-bold ml-1">Repeat Passcode</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Verify passcode"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={isLoading}
                className="h-12 bg-white/5 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/30 transition-all font-medium"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-14 rounded-xl font-bold tracking-wide text-md bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(157,78,221,0.4)] hover:shadow-[0_0_30px_rgba(157,78,221,0.6)] transition-all duration-300 mt-4"
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              {isLoading ? 'Processing Registration...' : 'Authorize Account'}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10 relative">
            <p className="text-sm text-white/50 text-center mb-4 font-semibold tracking-wide uppercase">
              Already authorized?
            </p>
            <Button
              variant="outline"
              className="w-full h-12 rounded-xl border border-white/10 bg-transparent hover:bg-white/5 text-white/80 hover:text-white font-bold transition-all"
              onClick={() => navigate('/login')}
              disabled={isLoading}
            >
              Sign In to Session
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
