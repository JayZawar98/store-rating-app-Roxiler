import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ArrowLeft, ChevronUp, ChevronDown, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function AdminStores() {
  const [, navigate] = useLocation();
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const { data: stores, isLoading } = useQuery({
    queryKey: ['admin', 'stores', filters, sortBy, sortOrder],
    queryFn: () => api.admin.listStores(
      Object.fromEntries(Object.entries(filters).filter(([, v]) => v)),
      sortBy || undefined,
      sortOrder,
    ),
  });

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const SortIcon = ({ column }: { column: string }) => {
    if (sortBy !== column) return null;
    return sortOrder === 'asc' ? 
      <ChevronUp className="h-4 w-4 inline" /> : 
      <ChevronDown className="h-4 w-4 inline" />;
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F8F9FA] relative overflow-hidden font-sans p-4 py-8">
      
      {/* Aurora Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-[#00F5FF] opacity-10 blur-[120px] animate-blob" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#9D4EDD] opacity-10 blur-[100px] animate-blob mix-blend-screen" style={{ animationDelay: '3s' }} />
        <div className="absolute inset-0 opacity-[0.02] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10 px-4 sm:px-6 lg:px-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/admin')} 
          className="mb-8 text-white/50 hover:text-white hover:bg-white/5 rounded-full px-6 transition-all duration-300"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Terminal
        </Button>

        <Card className="bg-white/5 border border-white/10 backdrop-blur-3xl shadow-[0_8px_40px_rgb(0,0,0,0.5)] rounded-3xl p-8 overflow-hidden relative group">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <h1 className="text-4xl font-heading font-black tracking-tight drop-shadow-md">Sector Management</h1>
              <p className="text-white/50 font-medium mt-1 uppercase tracking-widest text-[11px]">Database traversal of active storefronts</p>
            </div>
            
            <div className="flex items-center gap-3 bg-black/40 px-5 py-2.5 rounded-2xl border border-white/10 shadow-inner">
               <div className="h-2 w-2 rounded-full bg-[#00F5FF] animate-pulse shadow-[0_0_8px_#00F5FF]" />
               <span className="text-xs font-bold tracking-widest text-white/70">{!isLoading && stores ? `${stores.length} Registered Sectors` : 'Querying...'}</span>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            <div className="relative group/input">
              <Input
                placeholder="Designation Name"
                value={filters.name}
                onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                className="h-12 bg-[#050505]/60 border-white/10 hover:border-white/20 focus:border-primary rounded-xl px-4 text-white placeholder:text-white/20 transition-all font-medium"
              />
            </div>
            <div className="relative group/input">
              <Input
                placeholder="Manager Identity"
                value={filters.email}
                onChange={(e) => setFilters({ ...filters, email: e.target.value })}
                className="h-12 bg-[#050505]/60 border-white/10 hover:border-white/20 focus:border-primary rounded-xl px-4 text-white placeholder:text-white/20 transition-all font-medium"
              />
            </div>
            <div className="relative group/input">
              <Input
                placeholder="Coordinate Address"
                value={filters.address}
                onChange={(e) => setFilters({ ...filters, address: e.target.value })}
                className="h-12 bg-[#050505]/60 border-white/10 hover:border-white/20 focus:border-primary rounded-xl px-4 text-white placeholder:text-white/20 transition-all font-medium"
              />
            </div>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-white/30 font-bold uppercase tracking-widest text-xs">Accessing databanks...</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/40 shadow-inner">
              <Table>
                <TableHeader>
                  <TableRow className="bg-black/60 hover:bg-black/60 border-b border-white/10 h-14">
                    <TableHead 
                      className="cursor-pointer font-black text-white/50 uppercase tracking-widest text-[10px] hover:text-primary transition-colors pl-6" 
                      onClick={() => handleSort('name')}
                    >
                      Sector Name <SortIcon column="name" />
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer font-black text-white/50 uppercase tracking-widest text-[10px] hover:text-primary transition-colors" 
                      onClick={() => handleSort('email')}
                    >
                      Email Directive <SortIcon column="email" />
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer font-black text-white/50 uppercase tracking-widest text-[10px] hover:text-primary transition-colors" 
                      onClick={() => handleSort('address')}
                    >
                      Coordinates <SortIcon column="address" />
                    </TableHead>
                    <TableHead className="font-black text-white/50 uppercase tracking-widest text-[10px] pr-6">Performance Index</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stores?.map((store: any) => (
                    <TableRow key={store.id} className="hover:bg-white/5 border-white/5 transition-all group/row h-16">
                      <TableCell className="font-bold text-white/90 pl-6 group-hover/row:text-primary transition-colors">{store.name}</TableCell>
                      <TableCell className="font-medium text-white/40">{store.email}</TableCell>
                      <TableCell className="max-w-xs truncate text-white/40 group-hover/row:text-white/70 transition-colors">{store.address}</TableCell>
                      <TableCell className="pr-6">
                         <div className="flex items-center gap-2">
                           <div className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
                           <span className="font-sans font-black text-lg text-white drop-shadow-sm">{parseFloat(store.averageRating).toFixed(2)}</span>
                         </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
