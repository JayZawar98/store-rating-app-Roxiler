import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Search, Star } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { StoreCardSkeleton } from '@/components/ui/skeletons';

/** Interactive star picker — click or hover to set a value 1–5 */
function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  const display = hovered || value;

  return (
    <div className="flex items-center gap-1.5 my-4">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(star)}
          className="transition-transform hover:scale-125 duration-100"
        >
          <Star
            className={`h-8 w-8 transition-colors ${
              star <= display
                ? 'fill-amber-400 text-amber-400'
                : 'fill-none text-muted-foreground/40'
            }`}
          />
        </button>
      ))}
      <span className="ml-2 text-sm text-muted-foreground font-medium">
        {value > 0 ? `${value} / 5` : 'Select a rating'}
      </span>
    </div>
  );
}

const UNSPLASH_IMAGES = [
  "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200&q=80",
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80",
  "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1200&q=80",
  "https://images.unsplash.com/photo-1525610553991-2bede1a236e2?w=1200&q=80",
  "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=1200&q=80",
  "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1200&q=80",
  "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=1200&q=80"
];

function StoreCard({ store, index, onRefetch }: { store: any; index: number; onRefetch: () => void }) {
  const [open, setOpen] = useState(false);
  const [ratingValue, setRatingValue] = useState<number>(store.userRating ?? 0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const queryClient = useQueryClient();

  const submitRatingMutation = useMutation({
    mutationFn: ({ storeId, ratingValue }: { storeId: number; ratingValue: number }) =>
      api.user.submitRating(storeId, ratingValue),
    onSuccess: () => {
      toast.success('Rating submitted!');
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ['user', 'stores'] });
      onRefetch();
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to submit rating');
    },
  });

  const handleSubmit = () => {
    if (ratingValue === 0) {
      toast.error('Please select a star rating');
      return;
    }
    submitRatingMutation.mutate({ storeId: store.id, ratingValue });
  };

  const avg = parseFloat(store.averageRating ?? '0');
  const imageUrl = UNSPLASH_IMAGES[store.id % UNSPLASH_IMAGES.length];
  const isFeatured = index === 0;

  return (
    <div className={`relative overflow-hidden bg-black/40 rounded-[2rem] group shadow-[0_8px_30px_rgb(0,0,0,0.4)] hover:shadow-[0_8px_40px_rgb(157,78,221,0.4)] transition-all duration-500 h-full w-full ${isFeatured ? 'md:col-span-2 min-h-[450px]' : 'min-h-[380px]'}`}>
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img src={imageUrl} alt={store.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700 ease-in-out" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-transparent" />
      </div>

      <div className="relative z-10 p-6 flex flex-col h-full justify-end text-white">
        
        {/* Superior Glassmorphic Content Card for Maximum Contrast */}
        <div className="bg-[#050505]/70 backdrop-blur-2xl border border-white/15 p-6 rounded-[1.5rem] flex flex-col gap-3 group-hover:border-primary/50 transition-colors duration-500 shadow-2xl">
          
          <div className="flex justify-between items-start gap-4">
            <div>
              <h3 className="font-heading text-2xl md:text-3xl font-black tracking-tight leading-tight text-white group-hover:text-[#00F5FF] transition-colors duration-300 drop-shadow-xl saturate-150">
                {store.name}
              </h3>
              <p className="text-sm text-white/95 mt-1.5 line-clamp-1 font-semibold drop-shadow-md">
                {store.address}
              </p>
            </div>
            <div className="flex flex-col items-end shrink-0 bg-black/80 px-3 py-2 rounded-xl border border-white/20 shadow-xl">
              <div className="flex items-center gap-1.5">
                <Star className="h-5 w-5 fill-[#FFB800] text-[#FFB800] drop-shadow-[0_0_8px_rgba(255,184,0,0.8)]" />
                <span className="font-sans font-extrabold text-xl leading-none">{avg.toFixed(1)}</span>
              </div>
              <span className="text-[11px] font-bold text-white/80 uppercase tracking-widest mt-1">{store.totalRatings} Reviews</span>
            </div>
          </div>

          <div className="flex items-end justify-between mt-2 gap-4">
            <div>
              {store.userRating != null ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#9D4EDD] text-white px-3 py-1.5 rounded-full ring-1 ring-[#9D4EDD]/50 shadow-[0_0_15px_rgba(157,78,221,0.5)]">
                  <Star className="h-3.5 w-3.5 fill-white" />
                  Your Rating: {store.userRating}
                </div>
              ) : (
                <div className="py-1.5" />
              )}
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="default"
                  className={`rounded-xl h-11 px-6 font-bold tracking-wide transition-all duration-300 shrink-0 ${store.userRating ? 'bg-white/10 hover:bg-white/20 text-white border border-white/10' : 'bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(157,78,221,0.6)] hover:shadow-[0_0_30px_rgba(157,78,221,0.8)]'}`}
                >
                  {store.userRating ? 'Update Rating' : 'Rate Store'}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md bg-[#0F0F14] text-white border-white/10">
                <DialogHeader>
                  <DialogTitle className="text-xl font-heading tracking-tight">Rate "{store.name}"</DialogTitle>
                </DialogHeader>
                <div className="py-6 flex justify-center">
                  <StarPicker value={ratingValue} onChange={setRatingValue} />
                </div>
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting || ratingValue === 0}
                  className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(157,78,221,0.4)]"
                >
                  {isSubmitting ? 'Submitting...' : store.userRating ? 'Update Rating' : 'Submit Rating'}
                </Button>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UserStores() {
  const [, navigate] = useLocation();
  const [search, setSearch] = useState('');

  const { data: stores, isLoading, refetch } = useQuery({
    queryKey: ['user', 'stores', search],
    queryFn: () => api.user.listStores(search || undefined),
  });

  return (
    <div className="min-h-screen bg-[#050505] text-[#F8F9FA] relative selection:bg-primary selection:text-white pb-20 overflow-hidden font-sans">
      
      {/* Aurora Glassmorphism Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#9D4EDD] opacity-20 blur-[120px] animate-blob" />
        <div className="absolute top-[20%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-[#00F5FF] opacity-10 blur-[120px] animate-blob mix-blend-screen" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-[-20%] left-[20%] w-[60vw] h-[60vw] rounded-full bg-[#FF00AA] opacity-15 blur-[150px] animate-blob mix-blend-screen" style={{ animationDelay: '4s' }} />
        
        {/* Subtle noise texture overlay to eliminate sheer vacancy */}
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Button variant="ghost" onClick={() => navigate('/user')} className="mb-10 text-white/50 hover:text-white hover:bg-white/5 rounded-full px-6 transition-all duration-300">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Hub
          </Button>
        </motion.div>

        <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8 mt-10">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <h1 className="text-5xl md:text-7xl font-heading font-bold tracking-tight leading-[1] text-transparent bg-clip-text bg-gradient-to-r from-white via-white/90 to-white/50 pb-2">
              Discover<br/>Stores.
            </h1>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.5 }}>
            <div className="flex items-center gap-3 bg-white/5 backdrop-blur-xl border border-white/10 px-6 py-3 rounded-full shadow-[0_0_30px_rgba(255,255,255,0.05)]">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium tracking-wide text-white/80 uppercase">
                {!isLoading && stores ? `${stores.length} Active locations` : 'Syncing...'}
              </span>
            </div>
          </motion.div>
        </div>

        {/* Ultra-smooth Search bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5 }} className="relative mb-16 max-w-2xl group">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-[#00F5FF]/30 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-white/60 group-focus-within:text-primary transition-colors duration-300" />
            <Input
              id="store-search"
              placeholder="Search by name or address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-14 h-16 text-lg font-bold bg-[#050505]/60 border border-white/20 hover:border-white/40 focus:border-primary backdrop-blur-2xl rounded-2xl text-white placeholder:text-white/60 transition-all duration-300 shadow-[0_8px_30px_rgb(0,0,0,0.5)]"
            />
          </div>
        </motion.div>

        {/* Store grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <StoreCardSkeleton key={i} />)}
          </div>
        ) : stores && stores.length > 0 ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={search}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {stores.map((store: any, i: number) => (
                <motion.div
                  key={store.id}
                  className={i === 0 ? "md:col-span-2" : ""}
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.5, type: 'spring', damping: 20 }}
                >
                  <StoreCard store={store} index={i} onRefetch={refetch} />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <Search className="h-12 w-12 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">No stores found</p>
            <p className="text-sm">Try adjusting your search or check back later.</p>
          </div>
        )}
      </div>
    </div>
  );
}
