'use client';

import ChatMessageBubble from '@/components/chat/ChatMessageBubble';
import ChatBubbleIcon from '@/components/icons/ChatBubbleIcon';
import SendIcon from '@/components/icons/SendIcon';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  ExpandableChat,
  ExpandableChatBody,
  ExpandableChatFooter,
  ExpandableChatHeader,
} from '@/components/ui/expandable-chat';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { chatConfig } from '@/config/chat';
import { heroConfig } from '@/config/hero';
import { useChat } from '@/hooks/use-chat';
import { useHapticFeedback } from '@/hooks/use-haptic-feedback';
import React from 'react';

const ChatBubble: React.FC = () => {
  const { messages, draft, setDraft, isLoading, send, scrollRef } = useChat();
  const { triggerHaptic, isMobile } = useHapticFeedback();

  const handleSend = (text: string, haptic: 'light' | 'selection') => {
    if (isMobile()) {
      triggerHaptic(haptic);
    }
    void send(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(draft, 'light');
    }
  };

  return (
    <ExpandableChat
      className="sm:mt-4 sm:ml-4 sm:max-h-[95vh] sm:max-w-[calc(100vw-4rem)] md:max-w-xl"
      position="bottom-right"
      size="lg"
      icon={<ChatBubbleIcon className="h-6 w-6" />}
    >
      <ExpandableChatHeader>
        <div className="flex items-center space-x-3">
          <Avatar className="border-border h-8 w-8 border">
            <AvatarImage src="/assets/samim-avatar.jpg" alt="Assistant" />
            <AvatarFallback>AI</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-sm font-semibold">
              {heroConfig.name}&apos;s Portfolio Assistant
            </h3>
            <div className="text-muted-foreground text-xs">
              <div className="flex items-center gap-1">
                <div className="bg-live h-2 w-2 animate-pulse rounded-full"></div>
                Online
              </div>
            </div>
          </div>
        </div>
      </ExpandableChatHeader>

      <ExpandableChatBody>
        <ScrollArea ref={scrollRef} className="h-full p-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <ChatMessageBubble
                key={message.id}
                message={message}
                showTimestamp
                className="max-w-[min(100%,24rem)]"
              />
            ))}

            {messages.length === 1 && !isLoading && (
              <div className="space-y-2">
                <p className="text-muted-foreground px-3 text-xs">
                  Quick questions:
                </p>
                <div className="flex flex-wrap gap-2 px-3">
                  {chatConfig.suggestions.map((suggestion) => (
                    <Button
                      key={suggestion}
                      variant="outline"
                      size="sm"
                      onClick={() => handleSend(suggestion, 'selection')}
                      className="bg-background hover:bg-muted border-muted-foreground/20 h-8 px-3 text-xs"
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </ExpandableChatBody>

      <ExpandableChatFooter>
        <div className="flex space-x-2">
          <Input
            placeholder="Ask me about my work and experience..."
            name="question"
            autoComplete="off"
            aria-label="Your question"
            value={draft}
            maxLength={chatConfig.maxQuestionLength}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1"
          />
          <Button
            size="sm"
            onClick={() => handleSend(draft, 'light')}
            disabled={!draft.trim() || isLoading}
            aria-label="Send"
          >
            {isLoading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <SendIcon className="h-4 w-4" />
            )}
          </Button>
        </div>
      </ExpandableChatFooter>
    </ExpandableChat>
  );
};

export default ChatBubble;
