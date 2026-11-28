import { useEffect, useRef } from 'react';
import { MessageSquare } from 'lucide-react';
import { useAuth } from '@hooks/useAuth';
import { useMessages } from '@hooks/useMessages';
import ChatHeader from './ChatHeader';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import MessageSkeleton from './MessageSkeleton';
import TypingIndicator from './TypingIndicator';
import ErrorBanner from '@components/common/ErrorBanner';

export default function ChatWindow({ conversation, onBack, showBack }) {
  const { user } = useAuth();
  const bottomRef = useRef(null);

  const participant = conversation.participant;
  const recipientId = participant?._id || conversation.recipientId;

  const {
    messages,
    isLoading,
    error,
    isSending,
    typingUsers,
    sendMessage,
    emitTyping,
    emitStopTyping,
    retry,
  } = useMessages(conversation._id, recipientId);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const isTyping = typingUsers.length > 0;

  return (
    <div className="flex flex-col h-full bg-background">
      <ChatHeader
        participant={participant}
        onBack={onBack}
        showBack={showBack}
      />

      {/* Message area */}
      <div className="flex-1 overflow-y-auto py-2">
        {error && (
          <div className="px-4 py-2">
            <ErrorBanner message={error} onDismiss={retry} />
          </div>
        )}

        {isLoading ? (
          <MessageSkeleton />
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full px-6 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-semibold text-text mb-1">
              Start a Conversation with {participant?.name?.split(' ')[0] ?? 'your match'}
            </h4>
            <p className="text-xs text-text-muted max-w-xs mb-5">
              Ask about room availability, schedule a campus visit, or discuss house rules.
            </p>

            <div className="flex flex-wrap gap-2 justify-center max-w-md">
              {[
                'Hi! Is this room still available?',
                'When can I schedule a flat visit?',
                'Are maintenance and Wi-Fi included in rent?',
                'What are the quiet study hours on weeknights?',
              ].map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => sendMessage(starter)}
                  disabled={isSending}
                  className="text-xs px-3 py-1.5 rounded-full border border-border bg-card hover:bg-primary/10 hover:border-primary/40 hover:text-primary transition-all text-text-muted cursor-pointer"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-1 pb-2">
            {messages.map((message, index) => (
              <MessageBubble
                key={message._id}
                message={message}
                isOwn={
                  (message.sender?._id || message.senderId?._id || message.senderId) === user?._id
                }
                showAvatar={
                  index === 0 ||
                  messages[index - 1]?.sender._id !== message.sender._id
                }
                prevMessage={index > 0 ? messages[index - 1] : null}
              />
            ))}
          </div>
        )}

        {isTyping && (
          <TypingIndicator name={participant?.name?.split(' ')[0] ?? 'Someone'} />
        )}

        <div ref={bottomRef} />
      </div>

      <MessageInput
        onSend={sendMessage}
        onTyping={emitTyping}
        onStopTyping={emitStopTyping}
        disabled={isSending}
      />
    </div>
  );
}
