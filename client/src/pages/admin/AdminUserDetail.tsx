import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export default function AdminUserDetail({ userId }: { userId: number }) {
  const [, navigate] = useLocation();
  const { data: user, isLoading } = useQuery({
    queryKey: ['admin', 'user', userId],
    queryFn: () => api.admin.getUserDetail(userId),
  });

  return (
    <div className="min-h-screen bg-[#050505] text-[#F8F9FA] relative overflow-hidden font-sans p-4">
      <div className="max-w-2xl mx-auto">
        <Button variant="ghost" onClick={() => navigate('/admin/users')} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Users
        </Button>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : user ? (
          <Card className="p-6">
            <h1 className="text-2xl font-bold mb-6">User Details</h1>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-muted-foreground">Name</label>
                <p className="text-lg">{user.name || '-'}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-muted-foreground">Email</label>
                <p className="text-lg">{user.email}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-muted-foreground">Address</label>
                <p className="text-lg">{user.address || '-'}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-muted-foreground">Role</label>
                <p className="text-lg capitalize">{user.role}</p>
              </div>
              {user.storeInfo && (
                <>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground">Store Name</label>
                    <p className="text-lg">{user.storeInfo.storeName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground">Average Rating</label>
                    <p className="text-lg">{user.storeInfo.averageRating}</p>
                  </div>
                </>
              )}
            </div>
          </Card>
        ) : (
          <Card className="p-6">
            <p className="text-muted-foreground">User not found</p>
          </Card>
        )}
      </div>
    </div>
  );
}
