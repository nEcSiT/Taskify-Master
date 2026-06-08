import { ClerkProvider, SignIn, SignUp, Show, useClerk } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from 'wouter';
import { queryClient } from "@/lib/queryClient";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/app-layout";

import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import Tasks from "@/pages/tasks";
import Trash from "@/pages/trash";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "hsl(200 80% 25%)",
    colorForeground: "hsl(200 40% 12%)",
    colorMutedForeground: "hsl(200 20% 45%)",
    colorDanger: "hsl(0 70% 50%)",
    colorBackground: "hsl(0 0% 100%)",
    colorInput: "hsl(0 0% 100%)",
    colorInputForeground: "hsl(200 40% 12%)",
    colorNeutral: "hsl(200 20% 88%)",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    borderRadius: "0.5rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden shadow-md",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "font-semibold text-xl text-[hsl(200,40%,12%)]",
    headerSubtitle: "text-[hsl(200,20%,45%)]",
    socialButtonsBlockButtonText: "font-medium",
    formFieldLabel: "font-medium text-sm text-[hsl(200,40%,12%)]",
    footerActionLink: "text-[hsl(200,80%,25%)] hover:underline",
    footerActionText: "text-[hsl(200,20%,45%)]",
    dividerText: "text-[hsl(200,20%,45%)] bg-white",
    identityPreviewEditButton: "text-[hsl(200,80%,25%)]",
    formFieldSuccessText: "text-[hsl(150,50%,40%)]",
    alertText: "text-[hsl(0,70%,50%)]",
    logoBox: "mb-6",
    logoImage: "w-10 h-10 rounded-xl",
    socialButtonsBlockButton: "border border-[hsl(200,20%,88%)] rounded-md bg-white hover:bg-[hsl(40,40%,92%)] transition-colors text-[hsl(200,40%,12%)]",
    formButtonPrimary: "bg-[hsl(200,80%,25%)] hover:bg-[hsl(200,80%,20%)] text-white rounded-md transition-colors",
    formFieldInput: "border border-[hsl(200,20%,88%)] rounded-md px-3 py-2 text-[hsl(200,40%,12%)] bg-white focus:ring-2 focus:ring-[hsl(200,80%,25%)] outline-none",
    footerAction: "bg-[hsl(40,33%,98%)] p-4 border-t border-[hsl(200,20%,88%)]",
    dividerLine: "bg-[hsl(200,20%,88%)]",
    alert: "bg-[hsl(0,70%,95%)] border-[hsl(0,70%,80%)] text-[hsl(0,70%,40%)]",
    otpCodeFieldInput: "border border-[hsl(200,20%,88%)] rounded-md text-[hsl(200,40%,12%)]",
    formFieldRow: "space-y-4",
    main: "space-y-6",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/dashboard" />
      </Show>
      <Show when="signed-out">
        <Home />
      </Show>
    </>
  );
}

function AuthRoute({ component: Component }: { component: any }) {
  return (
    <>
      <Show when="signed-in">
        <AppLayout>
          <Component />
        </AppLayout>
      </Show>
      <Show when="signed-out">
        <Redirect to="/" />
      </Show>
    </>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome to Taskify",
            subtitle: "Sign in to manage your tasks",
          },
        },
        signUp: {
          start: {
            title: "Create your account",
            subtitle: "Start organizing your day",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <Switch>
            <Route path="/" component={HomeRedirect} />
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            
            <Route path="/dashboard"><AuthRoute component={Dashboard} /></Route>
            <Route path="/tasks"><AuthRoute component={Tasks} /></Route>
            <Route path="/trash"><AuthRoute component={Trash} /></Route>
            <Route path="/profile"><AuthRoute component={Profile} /></Route>
            
            <Route component={NotFound} />
          </Switch>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
