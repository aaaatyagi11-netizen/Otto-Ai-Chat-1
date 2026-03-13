import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
}

export const ChatMessage = React.memo(({ role, content, isStreaming }: ChatMessageProps) => {
  const isUser = role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex w-full mb-8 group",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div className={cn(
        "flex max-w-[85%] md:max-w-[75%]",
        isUser ? "flex-row-reverse" : "flex-row"
      )}>
        
        {/* Avatar */}
        <div className={cn(
          "flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full",
          isUser ? "ml-4 bg-secondary text-secondary-foreground" : "mr-4 bg-gradient-to-br from-primary to-purple-600 shadow-lg shadow-primary/20",
          "mt-1"
        )}>
          {isUser ? <User className="w-4 h-4" /> : <Bot className="w-5 h-5 text-white" />}
        </div>

        {/* Bubble */}
        <div className={cn(
          "relative flex flex-col",
          isUser 
            ? "bg-secondary text-secondary-foreground rounded-2xl rounded-tr-sm px-5 py-3.5"
            : "text-foreground w-full py-1"
        )}>
          {isUser ? (
            <div className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">
              {content}
            </div>
          ) : (
            <div className="prose prose-invert max-w-none w-full">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
              </ReactMarkdown>
              {isStreaming && (
                <span className="inline-block w-2 h-4 ml-1 align-middle bg-primary animate-pulse" />
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
});

ChatMessage.displayName = "ChatMessage";
