import { 
  useGetDashboardStats, 
  useGetUpcomingDeadlines, 
  useGetRecentTasks 
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { TaskList } from "@/components/task/task-list";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  CheckCircle2, 
  Clock, 
  ListTodo, 
  XCircle,
  Plus,
  ArrowRight,
  Trash2
} from "lucide-react";
import { TaskDialog } from "@/components/task/task-dialog";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: upcoming, isLoading: upcomingLoading } = useGetUpcomingDeadlines({ limit: 3 });
  const { data: recent, isLoading: recentLoading } = useGetRecentTasks({ limit: 5 });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Here is what is happening today.</p>
        </div>
        <div className="flex items-center gap-3">
          <TaskDialog>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Button>
          </TaskDialog>
        </div>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array(4).fill(0).map((_, i) => (
            <Card key={i} className="shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4 rounded-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="shadow-sm border-l-4 border-l-primary/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Tasks</CardTitle>
              <ListTodo className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.total}</div>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-[hsl(40,60%,50%)]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
              <Clock className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.pending}</div>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-[hsl(150,50%,40%)]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
              <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.completed}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.completionRate.toFixed(0)}% completion rate
              </p>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-l-4 border-l-[hsl(0,60%,50%)]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Cancelled</CardTitle>
              <XCircle className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.cancelled}</div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">Upcoming Deadlines</h2>
            <Link href="/tasks">
              <Button variant="ghost" size="sm" className="text-primary">
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
          <Card className="shadow-sm">
            <CardContent className="p-0">
              {upcomingLoading ? (
                <div className="p-6 space-y-4">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : upcoming && upcoming.length > 0 ? (
                <TaskList tasks={upcoming} compact showActions={false} />
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  <Clock className="w-8 h-8 mx-auto mb-3 opacity-20" />
                  <p>No upcoming deadlines.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">Recent Tasks</h2>
            <Link href="/tasks">
              <Button variant="ghost" size="sm" className="text-primary">
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
          <Card className="shadow-sm">
            <CardContent className="p-0">
              {recentLoading ? (
                <div className="p-6 space-y-4">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : recent && recent.length > 0 ? (
                <TaskList tasks={recent} compact />
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  <ListTodo className="w-8 h-8 mx-auto mb-3 opacity-20" />
                  <p>No recent tasks.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      
      <div className="pt-4 flex gap-4 border-t border-border">
        <Link href="/tasks">
          <Button variant="outline" className="bg-card text-foreground">
            <ListTodo className="w-4 h-4 mr-2" />
            View All Tasks
          </Button>
        </Link>
        <Link href="/trash">
          <Button variant="outline" className="bg-card text-foreground">
            <Trash2 className="w-4 h-4 mr-2" />
            View Trash
          </Button>
        </Link>
      </div>
    </div>
  );
}
