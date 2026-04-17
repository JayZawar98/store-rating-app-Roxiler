import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader2, Copy, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { motion } from 'framer-motion';

/**
 * Shows the newly created store owner's credentials in a modal.
 * This is the ONLY time the initial password is shown — the admin must
 * copy and share it securely with the store owner.
 */
function CredentialsModal({
  credentials,
  onClose,
}: {
  credentials: { email: string; initialPassword: string } | null;
  onClose: () => void;
}) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const copyToClipboard = async (value: string, field: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedField(field);
    toast.success(`${field} copied to clipboard`);
    setTimeout(() => setCopiedField(null), 1800);
  };

  if (!credentials) return null;

  return (
    <Dialog open={!!credentials} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-md bg-[#0F0F14]/95 backdrop-blur-3xl border border-white/20 text-white rounded-3xl p-8 shadow-[0_0_50px_rgba(0,245,255,0.2)]">
        <DialogHeader className="mb-6">
          <DialogTitle className="flex items-center gap-3 text-2xl font-heading font-black">
            <CheckCircle2 className="h-7 w-7 text-[#00F5FF] drop-shadow-[0_0_8px_#00F5FF]" />
            Sector Created
          </DialogTitle>
          <DialogDescription className="text-white/60 font-medium text-base pt-2">
            Share these secure access keys with the sector manager. 
            <span className="text-primary block mt-1">This passcode is encrypted once and will never be shown again.</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label className="uppercase tracking-[0.2em] text-[10px] font-black text-white/40 ml-1">Assigned Email</Label>
            <div className="flex items-center gap-2">
              <Input value={credentials.email} readOnly className="h-12 bg-black/60 border-white/10 font-mono text-sm tracking-tight text-white/90 focus-visible:ring-0" />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-12 w-12 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 transition-all"
                onClick={() => copyToClipboard(credentials.email, 'Email')}
              >
                {copiedField === 'Email' ? (
                  <CheckCircle2 className="h-5 w-5 text-[#00F5FF]" />
                ) : (
                  <Copy className="h-5 w-5 text-white/60" />
                )}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="uppercase tracking-[0.2em] text-[10px] font-black text-white/40 ml-1">Auto-Generated Passcode</Label>
            <div className="flex items-center gap-2">
              <Input
                value={showPassword ? credentials.initialPassword : '••••••••••••'}
                readOnly
                className="h-12 bg-black/60 border-white/10 font-mono text-sm tracking-[0.3em] text-primary focus-visible:ring-0"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-12 w-12 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 transition-all font-mono"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? <EyeOff className="h-5 w-5 text-white/60" /> : <Eye className="h-5 w-5 text-white/60" />}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-12 w-12 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 transition-all"
                onClick={() => copyToClipboard(credentials.initialPassword, 'Password')}
              >
                {copiedField === 'Password' ? (
                  <CheckCircle2 className="h-5 w-5 text-[#00F5FF]" />
                ) : (
                  <Copy className="h-5 w-5 text-white/60" />
                )}
              </Button>
            </div>
          </div>

          <Button className="w-full h-14 mt-4 bg-primary hover:bg-primary/90 text-white font-black tracking-widest uppercase rounded-xl shadow-[0_0_20px_rgba(157,78,221,0.4)]" onClick={onClose}>
            Acknowledge & Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminAddStore() {
  const [, navigate] = useLocation();
  const [formData, setFormData] = useState({ name: '', email: '', address: '' });
  const [credentials, setCredentials] = useState<{
    email: string;
    initialPassword: string;
  } | null>(null);

  const addStoreMutation = useMutation({
    mutationFn: (data: { name: string; email: string; address: string }) =>
      api.admin.addStore(data),
    onSuccess: (data) => {
      if (data.ownerCredentials) {
        setCredentials(data.ownerCredentials);
      }
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to add store');
    },
  });

  const isLoading = addStoreMutation.isPending;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.address) {
      toast.error('Please fill in all fields');
      return;
    }
    if (formData.name.length < 20) {
      toast.error('Store name must be at least 20 characters');
      return;
    }
    if (formData.address.length > 400) {
      toast.error('Address must be at most 400 characters');
      return;
    }
    addStoreMutation.mutate({ name: formData.name, email: formData.email, address: formData.address });
  };

  return (
    <>
      <CredentialsModal
        credentials={credentials}
        onClose={() => {
          setCredentials(null);
          navigate('/admin/stores');
        }}
      />

      <div className="min-h-screen bg-[#050505] text-[#F8F9FA] relative overflow-hidden font-sans p-4 py-12">
        {/* Aurora Background Blobs */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#00F5FF] opacity-15 blur-[120px] animate-blob" />
          <div className="absolute bottom-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-[#9D4EDD] opacity-10 blur-[150px] animate-blob mix-blend-screen" style={{ animationDelay: '2s' }} />
          <div className="absolute inset-0 opacity-[0.02] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
        </div>

        <div className="max-w-2xl mx-auto relative z-10">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/admin/stores')} 
            className="mb-8 text-white/50 hover:text-white hover:bg-white/5 rounded-full px-6 transition-all duration-300 -ml-2"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Registry
          </Button>

          <motion.div initial={{ opacity: 0, scale: 0.98, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <Card className="bg-white/5 border border-white/10 backdrop-blur-2xl shadow-[0_8px_40px_rgb(0,0,0,0.5)] rounded-3xl p-8 group">
              <div className="flex flex-col gap-2 mb-10">
                <h1 className="text-3xl font-heading font-black tracking-tight drop-shadow-md">Register New Store</h1>
                <p className="text-white/50 font-medium">A fresh sector will be established with its own management account.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-white/80 font-bold ml-1 uppercase tracking-wider text-[10px]">
                    Brand Name Designation
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="e.g. The Coffee Emporium Central"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={isLoading}
                    className="h-12 bg-[#050505]/60 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/20 transition-all font-medium"
                  />
                  <div className="flex justify-between items-center px-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary/60">Minimum 20 Characters Required</p>
                    <p className={`text-[10px] font-black uppercase tracking-widest ${formData.name.length >= 20 ? 'text-[#00F5FF]' : 'text-white/20'}`}>{formData.name.length} / 60</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-white/80 font-bold ml-1 uppercase tracking-wider text-[10px]">Primary Manager Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="manager@domain.com"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isLoading}
                    className="h-12 bg-[#050505]/60 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/20 transition-all font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-white/80 font-bold ml-1 uppercase tracking-wider text-[10px]">Geographical Location</Label>
                  <Textarea
                    id="address"
                    name="address"
                    placeholder="Full street address and coordinates..."
                    value={formData.address}
                    onChange={handleChange}
                    disabled={isLoading}
                    rows={2}
                    className="bg-[#050505]/60 border border-white/10 hover:border-white/20 focus:border-primary shadow-inner rounded-xl px-4 text-white placeholder:text-white/20 transition-all font-medium py-3 resize-none"
                  />
                </div>

                <Button 
                    type="submit" 
                    className="w-full h-14 rounded-xl font-bold tracking-widest uppercase text-xs bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(157,78,221,0.4)] hover:shadow-[0_0_30px_rgba(157,78,221,0.6)] transition-all duration-300 mt-6" 
                    disabled={isLoading}
                >
                  {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                  {isLoading ? 'Creating Sector...' : 'Finalize Store & Generate Credentials'}
                </Button>
              </form>
            </Card>
          </motion.div>
        </div>
      </div>
    </>
  );
}
