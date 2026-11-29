import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar } from "./app-sidebar";
import { MobileHeader } from "./mobile-header";
import { MobileFooter } from "./mobile-footer";
import { ThemeProvider } from "./theme-provider";
import { TalukaProvider } from "./taluka-provider";
import { LanguageProvider } from "./language-provider";

export function PortalLayout({ children }) {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <TooltipProvider>
          <SidebarProvider defaultOpen={false} className="fixed inset-0 w-full h-full overflow-hidden">
            <AppSidebar />
            <SidebarInset className="relative flex h-full w-full flex-col items-center overflow-hidden bg-background sm:bg-zinc-100 dark:sm:bg-zinc-950 p-0 m-0">
              <div className="relative flex h-full w-full max-w-md flex-col bg-background sm:border-x sm:border-border sm:shadow-lg overflow-hidden">
                <TalukaProvider>
                  <MobileHeader />
                  <main className="flex-1 w-full overflow-y-auto overscroll-contain pb-6 pt-1">
                    {children}
                  </main>
                </TalukaProvider>
                <MobileFooter />
              </div>
            </SidebarInset>
          </SidebarProvider>
        </TooltipProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
