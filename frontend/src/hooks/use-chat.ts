'use client';

import { chatConfig } from '@/config/chat';
import { useAnalytics } from '@/hooks/use-analytics';
import { ChatError, streamChatResponse } from '@/lib/chat-client';
import type { ChatTurn } from '@/types/chat';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface ChatMessage {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  /** Missing on the welcome message, which is rendered at build time. */
  time?: string;
  isStreaming?: boolean;
}

const HISTORY_TURNS = 10;
/** How close to the bottom still counts as following the conversation. */
const FOLLOW_DISTANCE = 120;

const clock = () =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 0, text: chatConfig.welcome, sender: 'bot' },
  ]);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const history = useRef<ChatTurn[]>([]);
  const request = useRef<AbortController | null>(null);
  const { trackEvent } = useAnalytics();

  // Leaving the page stops the answer, so nobody pays for unread text.
  useEffect(() => () => request.current?.abort(), []);

  const scrollToEnd = useCallback((force: boolean) => {
    // Wait for React to paint the new text before measuring.
    requestAnimationFrame(() => {
      const root = scrollRef.current;
      const box =
        root?.querySelector('[data-radix-scroll-area-viewport]') ?? root;
      if (!box) return;
      const distance = box.scrollHeight - box.scrollTop - box.clientHeight;
      if (force || distance < FOLLOW_DISTANCE) box.scrollTop = box.scrollHeight;
    });
  }, []);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || request.current) return;

    trackEvent({
      name: 'chat_message_sent',
      data: { length: question.length },
    });

    const answerId = nextId.current + 1;
    const time = clock();
    setMessages((previous) => [
      ...previous,
      { id: answerId - 1, text: question, sender: 'user', time },
      { id: answerId, text: '', sender: 'bot', time, isStreaming: true },
    ]);
    nextId.current += 2;
    setDraft('');
    setIsLoading(true);
    scrollToEnd(true);

    const update = (change: Partial<ChatMessage>) =>
      setMessages((previous) =>
        previous.map((message) =>
          message.id === answerId ? { ...message, ...change } : message,
        ),
      );

    const controller = new AbortController();
    request.current = controller;
    try {
      const answer = await streamChatResponse({
        question,
        history: history.current,
        signal: controller.signal,
        onText: (partial) => {
          update({ text: partial });
          scrollToEnd(false);
        },
      });
      history.current = [...history.current, { question, answer }].slice(
        -HISTORY_TURNS,
      );
      update({ isStreaming: false });
    } catch (error) {
      if (controller.signal.aborted) return;
      if (!(error instanceof ChatError)) console.error('Chat failed:', error);
      update({
        text: error instanceof ChatError ? error.message : chatConfig.failure,
        isStreaming: false,
      });
      scrollToEnd(false);
    } finally {
      request.current = null;
      setIsLoading(false);
    }
  };

  return { messages, draft, setDraft, isLoading, send, scrollRef };
}
