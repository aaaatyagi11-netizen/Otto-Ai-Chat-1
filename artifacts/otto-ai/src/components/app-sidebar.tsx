import { Link, useLocation } from "wouter";
import { Plus, MessageSquare, Trash2, Menu, X } from "lucide-react";
import { 
  useListOpenaiConversations, 
  useDeleteOpenaiConversation 
} from "@workspace/api-client-react";
import { format, isToday, isYesterday } from "date-fns";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export function AppSidebar() {
  const [location] = useLocation();
  const { data: conversations, isLoading } = useListOpenaiConversations();
  const deleteMutation = useDeleteOpenaiConversation();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this chat?")) {
      await deleteMutation.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: ["/api/openai/conversations"] });
      if (location === `/c/${id}`) {
        window.location.href = "/";
      }
    }
  };

  const groupConversations = () => {
    if (!conversations) return [];
    
    // Sort by newest first
    const sorted = [...conversations].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const today: typeof conversations = [];
    const yesterday: typeof conversations = [];
    const older: typeof conversations = [];

    sorted.forEach(conv => {
      const date = new Date(conv.createdAt);
      if (isToday(date)) today.push(conv);
      else if (isYesterday(date)) yesterday.push(conv);
      else older.push(conv);
    });

    return [
      { label: "Today", items: today },
      { label: "Yesterday", items: yesterday },
      { label: "Previous 7 Days", items: older },
    ].filter(group => group.items.length > 0);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-sidebar border-r border-border w-64 flex-shrink-0 relative z-20">
      <div className="p-3">
        <Link href="/" onClick={() => setIsOpen(false)} className="flex items-center gap-2 px-3 py-3 rounded-xl bg-transparent hover:bg-accent text-foreground transition-colors group border border-transparent hover:border-border/50">
          <div className="bg-gradient-to-br from-primary to-purple-600 rounded-md p-1">
            <Plus className="w-4 h-4 text-white" />
          </div>
          <span className="font-medium text-sm">New Chat</span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4 scrollbar-hide">
        {isLoading ? (
          <div className="space-y-3 px-2 mt-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-5 bg-accent rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-6 mt-2">
            {groupConversations().map(group => (
              <div key={group.label}>
                <h3 className="text-xs font-semibold text-muted-foreground px-2 mb-2 tracking-wider uppercase">
                  {group.label}
                </h3>
                <div className="space-y-0.5">
                  {group.items.map(conv => {
                    const isActive = location === `/c/${conv.id}`;
                    return (
                      <Link 
                        key={conv.id} 
                        href={`/c/${conv.id}`}
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "flex items-center justify-between w-full px-2 py-2 rounded-lg text-sm transition-all group",
                          isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                        )}
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <MessageSquare className="w-4 h-4 flex-shrink-0 opacity-50" />
                          <span className="truncate">{conv.title || "New Conversation"}</span>
                        </div>
                        <button
                          onClick={(e) => handleDelete(e, conv.id)}
                          className={cn(
                            "opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-all rounded-md hover:bg-background/50",
                            isActive && "opacity-100"
                          )}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-border/50">
        <div className="flex items-center gap-3">
          <img 
            src={`${import.meta.env.BASE_URL}images/otto-logo.png`} 
            alt="Otto AI" 
            className="w-8 h-8 rounded-lg"
          />
          <div className="flex flex-col">
            <span className="font-semibold text-sm leading-tight text-foreground">Otto AI</span>
            <span className="text-xs text-muted-foreground">Pro Edition</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header & Toggle */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-background/80 backdrop-blur-md border-b border-border z-30 flex items-center px-4">
        <button onClick={() => setIsOpen(!isOpen)} className="p-2 -ml-2 text-foreground">
          <Menu className="w-5 h-5" />
        </button>
        <span className="font-semibold ml-2">Otto AI</span>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-screen sticky top-0">
        {sidebarContent}
      </div>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setIsOpen(false)}>
          <div className="absolute inset-y-0 left-0" onClick={e => e.stopPropagation()}>
            {sidebarContent}
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-3 -right-12 p-2 bg-accent rounded-full text-foreground shadow-xl"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
