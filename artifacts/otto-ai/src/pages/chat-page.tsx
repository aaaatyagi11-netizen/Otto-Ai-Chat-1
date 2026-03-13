import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { AppSidebar } from "@/components/app-sidebar";
import { ChatMessage } from "@/components/chat-message";
import { ChatInput } from "@/components/chat-input";
import { 
  useGetOpenaiConversation, 
  useCreateOpenaiConversation,
  type OpenaiMessage 
} from "@workspace/api-client-react";
import { useChatStream } from "@/hooks/use-chat-stream";
import { motion } from "framer-motion";

interface ChatPageProps {
  id?: number;
}

export default function ChatPage({ id }: ChatPageProps) {
  const [, navigate] = useLocation();
  const { data: conversation, isLoading } = useGetOpenaiConversation(id || 0, {
    query: { enabled: !!id }
  });
  const createMutation = useCreateOpenaiConversation();
  
  const { streamMessage, stopStream, isStreaming, streamedContent } = useChatStream();
  const [localMessages, setLocalMessages] = useState<OpenaiMessage[]>([]);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // Clear local optimistic messages when the official data arrives or changes
  useEffect(() => {
    if (conversation?.messages) {
      setLocalMessages([]);
    }
  }, [conversation?.messages]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [conversation?.messages, localMessages, streamedContent]);

  const handleSend = async (content: string) => {
    let activeId = id;

    // Add optimistic user message immediately
    const optimisticMessage: OpenaiMessage = {
      id: Date.now(),
      conversationId: activeId || 0,
      role: "user",
      content,
      createdAt: new Date().toISOString()
    };
    
    setLocalMessages(prev => [...prev, optimisticMessage]);

    try {
      // 1. Create conversation if we don't have one
      if (!activeId) {
        const newConv = await createMutation.mutateAsync({ 
          data: { title: content.length > 40 ? content.slice(0, 40) + '...' : content } 
        });
        activeId = newConv.id;
        // Navigate silently without destroying state
        navigate(`/c/${activeId}`, { replace: true });
      }

      // 2. Start the stream
      await streamMessage(activeId, content);
      
    } catch (error) {
      console.error("Failed to send message:", error);
      // Remove optimistic message on error
      setLocalMessages(prev => prev.filter(m => m.id !== optimisticMessage.id));
    }
  };

  const displayMessages = [...(conversation?.messages || []), ...localMessages];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <AppSidebar />
      
      <main className="flex-1 flex flex-col relative h-full pt-14 md:pt-0">
        {/* Header (Desktop) */}
        {id && (
          <header className="hidden md:flex absolute top-0 w-full h-14 bg-background/80 backdrop-blur-md z-10 items-center justify-center border-b border-border/50">
            <h1 className="font-medium text-sm text-muted-foreground truncate max-w-md px-4">
              {conversation?.title || "Loading..."}
            </h1>
          </header>
        )}

        {/* Chat Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-hide px-4 md:px-8">
          <div className="max-w-3xl mx-auto w-full pb-32 pt-6 md:pt-20 min-h-full flex flex-col">
            
            {!id && localMessages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center opacity-0 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="w-20 h-20 mb-8 rounded-3xl bg-gradient-to-br from-primary to-purple-600 shadow-2xl shadow-primary/20 flex items-center justify-center p-1">
                  <img 
                    src={`${import.meta.env.BASE_URL}images/otto-logo.png`} 
                    alt="Otto AI" 
                    className="w-full h-full object-cover rounded-2xl"
                  />
                </div>
                <h2 className="text-3xl font-semibold text-foreground tracking-tight mb-2">
                  How can I help you today?
                </h2>
                <p className="text-muted-foreground">
                  I'm Otto, an advanced AI assistant. Start a conversation below.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-12 w-full max-w-2xl">
                  {["Help me write a professional email", "Explain quantum computing simply", "Write a Python script for web scraping", "Give me ideas for a weekend trip"].map(suggestion => (
                    <button
                      key={suggestion}
                      onClick={() => handleSend(suggestion)}
                      className="text-left p-4 rounded-2xl border border-border/50 bg-secondary/30 hover:bg-secondary transition-colors text-sm text-muted-foreground hover:text-foreground"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col flex-1">
                {isLoading && !localMessages.length ? (
                  <div className="flex items-center justify-center flex-1">
                    <span className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  </div>
                ) : (
                  <>
                    {displayMessages.map((msg, idx) => (
                      <ChatMessage 
                        key={msg.id || `local-${idx}`} 
                        role={msg.role as "user" | "assistant"} 
                        content={msg.content} 
                      />
                    ))}
                    
                    {isStreaming && (
                      <ChatMessage 
                        role="assistant" 
                        content={streamedContent} 
                        isStreaming={true} 
                      />
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 w-full bg-gradient-to-t from-background via-background to-transparent pt-6 pb-6 px-4 md:px-8">
          <ChatInput 
            onSend={handleSend} 
            isStreaming={isStreaming} 
            onStop={stopStream}
          />
        </div>
      </main>
    </div>
  );
}
