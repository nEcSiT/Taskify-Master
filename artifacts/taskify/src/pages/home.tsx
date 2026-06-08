import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Layout, Zap, ArrowRight } from "lucide-react";

export default function Home() {
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <header className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <img src={`${basePath}/logo.svg`} alt="Taskify Logo" className="w-8 h-8 rounded-lg" />
          <span className="font-semibold text-xl text-primary">Taskify</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/sign-in">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
              Sign in
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 max-w-4xl mx-auto w-full space-y-16">
        <div className="space-y-6">
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80">
            A quiet workspace for your day
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-primary text-balance">
            Organize with <br className="hidden md:block" /> clarity and intention.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Taskify is the personal notebook you actually want to open. 
            Structured but not rigid. Serious but not cold. Every pixel earns its place.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/sign-up">
              <Button size="lg" className="w-full sm:w-auto text-base px-8 h-12">
                Start organizing today
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 text-left border-t border-border pt-16 w-full">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-semibold text-foreground">Clear Priorities</h3>
            <p className="text-muted-foreground leading-relaxed">
              Tag tasks by priority and status. Your most important work always stays at the top of your list.
            </p>
          </div>
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Layout className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-semibold text-foreground">Spacious Design</h3>
            <p className="text-muted-foreground leading-relaxed">
              Information is dense but breathable. A focused environment that helps you concentrate on what matters.
            </p>
          </div>
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-semibold text-foreground">Rewarding Interactions</h3>
            <p className="text-muted-foreground leading-relaxed">
              Crossing off a task should feel satisfying. Enjoy smooth transitions and satisfying completion states.
            </p>
          </div>
        </div>
      </main>
      
      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-border">
        <p>&copy; {new Date().getFullYear()} Taskify Workspace. Built with intention.</p>
      </footer>
    </div>
  );
}
