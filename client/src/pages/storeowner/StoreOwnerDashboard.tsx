import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, Lock, Star } from 'lucide-react';
import { useAuth } from '@/_core/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { StatCardSkeleton, TableRowSkeleton, ChartSkeleton } from '@/components/ui/skeletons';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  Tooltip,
  PolarAngleAxis,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
} from 'recharts';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.09, duration: 0.4 },
  }),
};

function StarRow({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i < value ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30 fill-none'}`}
        />
      ))}
    </div>
  );
}

export default function StoreOwnerDashboard() {
  const [, navigate] = useLocation();
  const { logout } = useAuth();
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['storeOwner', 'dashboard'],
    queryFn: () => api.storeOwner.getDashboard(),
  });

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  // Build rating distribution histogram (1–5 stars)
  const ratingDistribution = [1, 2, 3, 4, 5].map((star) => ({
    star: `${star}★`,
    count: dashboard?.ratings.filter((r: any) => Math.round(r.ratingValue) === star).length ?? 0,
    fill: star >= 4 ? 'var(--color-chart-2)' : star === 3 ? 'var(--color-chart-3)' : 'var(--color-chart-5)',
  }));

  const avgRatingPercent = ((dashboard?.averageRating ?? 0) / 5) * 100;

  return (
    <div className="min-h-screen bg-[#050505] text-[#F8F9FA] relative overflow-hidden font-sans dark:from-slate-950 dark:via-amber-950/10 dark:to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-[#050505]/80 backdrop-blur-3xl shadow-2xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">
              {dashboard?.storeName ?? 'Store Dashboard'}
            </h1>
            <p className="text-sm text-muted-foreground">Your store performance</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/store-owner/change-password')}>
              <Lock className="mr-2 h-4 w-4" />
              Password
            </Button>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {isLoading ? (
            <>
              <StatCardSkeleton />
              <StatCardSkeleton />
            </>
          ) : (
            <>
              <motion.div custom={0} initial="hidden" animate="visible" variants={fadeUp}>
                <Card className="bg-white/5 border-white/10 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] hover:bg-white/10 hover:border-white/20 hover:shadow-[0_8px_40px_rgb(157,78,221,0.2)] transition-all duration-500 overflow-hidden relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                    <CardTitle className="text-sm font-bold text-white/70 uppercase tracking-widest">Average Rating</CardTitle>
                    <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 shadow-inner group-hover:bg-amber-400/20 transition-all">
                      <Star className="h-4 w-4 text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_currentColor]" />
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-4xl font-sans font-black tracking-tighter drop-shadow-md text-white group-hover:text-amber-400 transition-colors">
                      {dashboard?.averageRating.toFixed(2)}
                    </div>
                    <div className="flex items-center gap-1 mt-2">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.round(dashboard?.averageRating ?? 0)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-muted-foreground/30 fill-none'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Out of 5.0 stars</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div custom={1} initial="hidden" animate="visible" variants={fadeUp}>
                <Card className="bg-white/5 border-white/10 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] hover:bg-white/10 hover:border-white/20 hover:shadow-[0_8px_40px_rgb(157,78,221,0.2)] transition-all duration-500 overflow-hidden relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                    <CardTitle className="text-sm font-bold text-white/70 uppercase tracking-widest">Total Ratings</CardTitle>
                    <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 shadow-inner group-hover:bg-primary/20 transition-all">
                      <Star className="h-4 w-4 text-primary drop-shadow-[0_0_8px_currentColor]" />
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-4xl font-sans font-black tracking-tighter drop-shadow-md text-white group-hover:text-primary transition-colors">{dashboard?.totalRatings}</div>
                    <p className="text-xs text-white/50 font-bold uppercase tracking-wider mt-2">Community reviews submitted</p>
                  </CardContent>
                </Card>
              </motion.div>
            </>
          )}
        </div>

        {/* Rating Distribution Chart */}
        <motion.div custom={2} initial="hidden" animate="visible" variants={fadeUp}>
          {isLoading ? (
            <ChartSkeleton height={200} />
          ) : (
            <Card className="bg-white/5 border-white/10 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.5)]">
              <CardHeader>
                <CardTitle className="text-xl font-heading font-black tracking-tight drop-shadow-md">Rating Distribution</CardTitle>
                <CardDescription className="text-white/60 font-medium">How customers rate your store</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={ratingDistribution} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis dataKey="star" tick={{ fontSize: 13, fill: 'rgba(255,255,255,0.5)', fontWeight: 600 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'rgba(255,255,255,0.5)' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--card)',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        fontSize: '13px',
                      }}
                      cursor={{ fill: 'var(--muted)', opacity: 0.3 }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                      {ratingDistribution.map((entry, index) => (
                        <Cell key={index} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Ratings Table */}
        <motion.div custom={3} initial="hidden" animate="visible" variants={fadeUp}>
          <Card className="bg-white/5 border-white/10 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.5)]">
            <CardHeader>
              <CardTitle className="text-xl font-heading font-black tracking-tight drop-shadow-md">User Ratings</CardTitle>
              <CardDescription className="text-white/60 font-medium">Individual reviews from your customers</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <table className="w-full">
                  <tbody>
                    {Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={3} />)}
                  </tbody>
                </table>
              ) : dashboard?.ratings && dashboard.ratings.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/40">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-black/60 hover:bg-black/60 border-b border-white/10">
                        <TableHead className="font-bold text-white/70">Customer</TableHead>
                        <TableHead className="font-bold text-white/70">Rating</TableHead>
                        <TableHead className="font-bold text-white/70">Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dashboard.ratings.map((rating: any) => (
                        <TableRow key={rating.id} className="hover:bg-white/5 transition-colors border-white/5">
                          <TableCell className="font-bold">{rating.userName}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-amber-600">{rating.ratingValue.toFixed(1)}</span>
                              <StarRow value={Math.round(rating.ratingValue)} color="fill-amber-400" />
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {new Date(rating.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric', month: 'short', day: 'numeric',
                            })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Star className="h-10 w-10 mx-auto mb-3 opacity-20" />
                  <p className="font-medium">No ratings yet</p>
                  <p className="text-sm">Ratings will appear here as customers review your store.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
