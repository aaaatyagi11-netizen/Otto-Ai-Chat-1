import React, { useState, useRef, useEffect } from "react";
import { ArrowUp, Square } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSend: (message: string) => void;
  isStreaming: boolean;
  onStop?: () => void;
}

export function ChatInput({ onSend, isStreaming, onStop }: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (trimmed && !isStreaming) {
      onSend(trimmed);
      setInput("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto relative group">
      <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-purple-600/20 rounded-3xl blur opacity-0 group-focus-within:opacity-100 transition duration-500" />
      <div className="relative flex items-end w-full bg-secondary/80 backdrop-blur-xl border border-border/50 rounded-2xl overflow-hidden shadow-xl focus-within:border-border transition-colors">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message Otto AI..."
          className="w-full max-h-[200px] py-4 pl-5 pr-12 bg-transparent border-0 resize-none focus:ring-0 text-foreground placeholder:text-muted-foreground scrollbar-hide text-[15px] leading-relaxed"
          rows={1}
          autoFocus
        />
        
        <div className="absolute right-2 bottom-2.5">
          {isStreaming ? (
            <button
              onClick={onStop}
              className="p-2 rounded-xl bg-foreground text-background hover:opacity-80 transition-opacity flex items-center justify-center h-8 w-8"
              title="Stop generating"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!input.trim()}
              className="p-2 rounded-xl bg-primary text-primary-foreground disabled:opacity-30 disabled:bg-muted disabled:text-muted-foreground hover:bg-primary/90 transition-all flex items-center justify-center h-8 w-8 disabled:cursor-not-allowed"
            >
              <ArrowUp className="w-4 h-4 stroke-[3px]" />
            </button>
          )}
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground mt-3 font-medium tracking-wide">
        Otto AI can make mistakes. Consider verifying important information.
      </p>
    </div>
  );
}
