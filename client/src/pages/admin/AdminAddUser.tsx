import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export default function AdminAddUser() {
  const [, navigate] = useLocation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
    role: 'user',
  });
  const addUserMutation = useMutation({
    mutationFn: (data: { name: string; email: string; address: string; password: string; role: string }) =>
      api.admin.addUser(data),
    onSuccess: () => {
      toast.success('User added successfully');
      navigate('/admin/users');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to add user');
    },
  });

  const isLoading = addUserMutation.isPending;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.address || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    addUserMutation.mutate({
      name: formData.name,
      email: formData.email,
      address: formData.address,
      password: formData.password,
      role: formData.role as any,
    });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F8F9FA] relative overflow-hidden font-sans p-4 py-12">
      
      {/* Aurora Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#9D4EDD] opacity-15 blur-[120px] animate-blob" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-[#00F5FF] opacity-10 blur-[150px] animate-blob mix-blend-screen" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0 opacity-[0.02] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
      </div>

      <div className="max-w-2xl mx-auto relative z-10">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/admin/users')} 
          className="mb-8 text-white/50 hover:text-white hover:bg-white/5 rounded-full px-6 transition-all duration-300"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Terminal
        </Button>

        <Card className="bg-white/5 border border-white/10 backdrop-blur-2xl shadow-[0_8px_40px_rgb(0,0,0,0.5)] rounded-3xl p-8 group">
          <div className="flex flex-col gap-2 mb-10">
            <h1 className="text-3xl font-heading font-black tracking-tight drop-shadow-md">Initialize User Protocol</h1>
            <p className="text-white/50 font-medium">Create a new authenticated access identity</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-white/80 font-bold ml-1 uppercase tracking-wider text-[10px]">Full Identity Name</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="20-60 characters required"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="h-12 bg-[#050505]/60 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/20 transition-all font-medium"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-white/80 font-bold ml-1 uppercase tracking-wider text-[10px]">Network Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="user@domain.com"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="h-12 bg-[#050505]/60 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/20 transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-white/80 font-bold ml-1 uppercase tracking-wider text-[10px]">Coordinate Address</Label>
              <Textarea
                id="address"
                name="address"
                placeholder="Maximum 400 characters allowed"
                value={formData.address}
                onChange={handleChange}
                disabled={isLoading}
                rows={2}
                className="bg-[#050505]/60 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/20 transition-all font-medium py-3 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="password" className="text-white/80 font-bold ml-1 uppercase tracking-wider text-[10px]">Master Passcode</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Verify constraints"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="h-12 bg-[#050505]/60 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/20 transition-all font-medium"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role" className="text-white/80 font-bold ml-1 uppercase tracking-wider text-[10px]">Authorization Clearance</Label>
                <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                  <SelectTrigger className="h-12 bg-[#050505]/60 border border-white/10 hover:border-white/20 focus:border-primary rounded-xl px-4 text-white font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0F0F14] border-white/10 text-white">
                    <SelectItem value="user">Normal Operator</SelectItem>
                    <SelectItem value="admin">System Overseer</SelectItem>
                    <SelectItem value="store_owner">Sector Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button 
                type="submit" 
                className="w-full h-14 rounded-xl font-bold tracking-widest uppercase text-xs bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(157,78,221,0.4)] hover:shadow-[0_0_30px_rgba(157,78,221,0.6)] transition-all duration-300 mt-6" 
                disabled={isLoading}
            >
              {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              {isLoading ? 'Decrypting & Adding...' : 'Finalize Encryption'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
