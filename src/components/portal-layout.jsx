import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar } from "./app-sidebar";
import { MobileHeader } from "./mobile-header";
import { MobileFooter } from "./mobile-footer";
import { ThemeProvider } from "./theme-provider";
import { TalukaProvider } from "./taluka-provider";

export function PortalLayout({ children }) {
  return (
    <ThemeProvider>
      <TooltipProvider>
        <SidebarProvider defaultOpen={false} className="h-dvh max-h-dvh w-full overflow-hidden">
          <AppSidebar />
          <SidebarInset className="h-dvh max-h-dvh w-full bg-background flex flex-col items-center overflow-hidden sm:bg-zinc-100 dark:sm:bg-zinc-950">
            <div className="relative flex h-full max-h-dvh w-full flex-col bg-background sm:max-w-md sm:border-x sm:border-border sm:shadow-lg overflow-hidden">
              <div className="w-full h-[env(safe-area-inset-top)] bg-black shrink-0" />
              <TalukaProvider>
                <MobileHeader />
                <div className="flex-1 w-full overflow-y-auto overscroll-contain pb-6 pt-1">
                  {children}
                </div>
                <MobileFooter />
              </TalukaProvider>
              <div className="w-full h-[env(safe-area-inset-bottom)] bg-black shrink-0" />
            </div>
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
