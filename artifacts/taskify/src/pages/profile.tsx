import { useGetMe } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Profile() {
  const { data: user, isLoading } = useGetMe();

  if (isLoading) {
    return (
      <div className="space-y-8 max-w-2xl animate-in fade-in duration-500">
        <div>
          <Skeleton className="h-10 w-32 mb-2" />
          <Skeleton className="h-5 w-64" />
        </div>
        <Card>
          <CardContent className="p-8">
            <div className="flex items-center gap-6">
              <Skeleton className="w-24 h-24 rounded-full" />
              <div className="space-y-3">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-5 w-64" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || user.email[0].toUpperCase();
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Unnamed User';

  return (
    <div className="space-y-8 max-w-2xl animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your account information.</p>
      </div>

      <Card className="shadow-sm overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-primary/20 to-primary/5"></div>
        <CardContent className="p-8 relative pt-0">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 -mt-12 sm:-mt-16 mb-8">
            <Avatar className="w-24 h-24 sm:w-32 sm:h-32 border-4 border-card bg-card shadow-sm">
              <AvatarImage src={user.imageUrl || undefined} alt={fullName} />
              <AvatarFallback className="text-2xl sm:text-4xl bg-primary/10 text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="text-center sm:text-left pb-2">
              <h2 className="text-2xl font-bold text-foreground">{fullName}</h2>
              <p className="text-muted-foreground">{user.email}</p>
            </div>
          </div>
          
          <div className="grid gap-6 divider-y border-t border-border pt-6">
            <div className="grid sm:grid-cols-3 gap-2">
              <div className="text-sm font-medium text-muted-foreground">User ID</div>
              <div className="sm:col-span-2 text-sm text-foreground font-mono bg-muted px-2 py-1 rounded w-fit">{user.id}</div>
            </div>
            <div className="grid sm:grid-cols-3 gap-2">
              <div className="text-sm font-medium text-muted-foreground">First Name</div>
              <div className="sm:col-span-2 text-sm text-foreground">{user.firstName || '—'}</div>
            </div>
            <div className="grid sm:grid-cols-3 gap-2">
              <div className="text-sm font-medium text-muted-foreground">Last Name</div>
              <div className="sm:col-span-2 text-sm text-foreground">{user.lastName || '—'}</div>
            </div>
            <div className="grid sm:grid-cols-3 gap-2">
              <div className="text-sm font-medium text-muted-foreground">Email</div>
              <div className="sm:col-span-2 text-sm text-foreground">{user.email}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
