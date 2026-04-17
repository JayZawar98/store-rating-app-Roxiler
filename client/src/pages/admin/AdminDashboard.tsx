import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/_core/hooks/useAuth';
import { Users, Store, Star, LogOut, Lock, Plus, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { StatCardSkeleton, ChartSkeleton } from '@/components/ui/skeletons';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4 },
  }),
};

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const { logout } = useAuth();
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin', 'dashboard-stats'],
    queryFn: () => api.admin.getDashboardStats(),
  });

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const chartData = [
    { label: 'Users', value: stats?.totalUsers ?? 0, color: 'var(--color-chart-2)' },
    { label: 'Stores', value: stats?.totalStores ?? 0, color: 'var(--color-chart-3)' },
    { label: 'Ratings', value: stats?.totalRatings ?? 0, color: 'var(--color-chart-4)' },
  ];

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers ?? 0,
      subtitle: 'Registered accounts',
      icon: Users,
      color: 'text-blue-500',
      bg: 'bg-blue-50 dark:bg-blue-950/40',
    },
    {
      title: 'Total Stores',
      value: stats?.totalStores ?? 0,
      subtitle: 'Active listings',
      icon: Store,
      color: 'text-indigo-500',
      bg: 'bg-indigo-50 dark:bg-indigo-950/40',
    },
    {
      title: 'Total Ratings',
      value: stats?.totalRatings ?? 0,
      subtitle: 'Community reviews',
      icon: Star,
      color: 'text-amber-500',
      bg: 'bg-amber-50 dark:bg-amber-950/40',
    },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-[#F8F9FA] relative overflow-hidden font-sans dark:from-slate-950 dark:via-blue-950/20 dark:to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-[#050505]/80 backdrop-blur-3xl shadow-2xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground">Manage your platform</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/admin/change-password')}>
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => <StatCardSkeleton key={i} />)
            : statCards.map((card, i) => {
                const Icon = card.icon;
                return (
                  <motion.div key={card.title} custom={i} initial="hidden" animate="visible" variants={fadeUp}>
                    <Card className="bg-white/5 border-white/10 backdrop-blur-2xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] hover:bg-white/10 hover:border-white/20 hover:shadow-[0_8px_40px_rgb(157,78,221,0.2)] transition-all duration-500 overflow-hidden relative group">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                        <CardTitle className="text-sm font-bold text-white/70 uppercase tracking-widest">{card.title}</CardTitle>
                        <div className={`p-2.5 rounded-xl bg-black/40 border border-white/10 shadow-inner group-hover:bg-primary/20 transition-all`}>
                          <Icon className={`h-4 w-4 ${card.color} drop-shadow-[0_0_8px_currentColor]`} />
                        </div>
                      </CardHeader>
                      <CardContent className="relative z-10">
                        <div className="text-4xl font-sans font-black tracking-tighter drop-shadow-md text-white group-hover:text-[#00F5FF] transition-colors">{card.value.toLocaleString()}</div>
                        <p className="text-xs text-white/50 font-bold uppercase tracking-wider mt-2">{card.subtitle}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
        </div>

        {/* Analytics Chart */}
        <motion.div custom={3} initial="hidden" animate="visible" variants={fadeUp}>
          {isLoading ? (
            <ChartSkeleton height={260} />
          ) : (
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl font-heading font-black tracking-tight drop-shadow-md">Platform Analytics</CardTitle>
                <CardDescription className="text-white/60 font-medium">Real-time metrics tracking</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={chartData} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 13, fill: 'rgba(255,255,255,0.5)', fontWeight: 600 }}
                      axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--card)',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        fontSize: '13px',
                      }}
                      cursor={{ fill: 'var(--muted)', opacity: 0.3 }}
                    />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={72}>
                      {chartData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} style={{ filter: 'drop-shadow(0 0 8px rgba(157,78,221,0.5))' }} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Quick Actions */}
        <motion.div custom={4} initial="hidden" animate="visible" variants={fadeUp}>
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Navigate to management sections</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Manage Users', icon: Users, href: '/admin/users' },
                { label: 'Add New User', icon: Plus, href: '/admin/users/add' },
                { label: 'View Stores', icon: Store, href: '/admin/stores' },
                { label: 'Add New Store', icon: Plus, href: '/admin/stores/add' },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.href}
                    onClick={() => navigate(action.href)}
                    className="flex items-center justify-between w-full px-5 py-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-primary/50 transition-all duration-300 group text-left shadow-[0_4px_20px_rgb(0,0,0,0.5)]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-primary/20 group-hover:bg-primary text-primary group-hover:text-black transition-all shadow-[0_0_10px_rgba(157,78,221,0)] group-hover:shadow-[0_0_15px_rgba(157,78,221,0.6)]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-[15px] font-bold text-white/90">{action.label}</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-white/40 group-hover:text-primary transition-colors" />
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
