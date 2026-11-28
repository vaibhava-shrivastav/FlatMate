import Chat from '@components/chat/Chat';

export default function ChatPage() {
  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col h-[calc(100vh-4rem)] min-h-[660px]">
      <div className="flex-1 min-h-0 h-full">
        <Chat />
      </div>
    </main>
  );
}
