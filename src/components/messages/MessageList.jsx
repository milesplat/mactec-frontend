function MessageList({ messages, messagesLoading, messagesContainerRef, messagesEndRef, userId }) {
  return (
    <div ref={messagesContainerRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-4">
      {messagesLoading ? (
        <div className="flex h-full items-center justify-center text-gray-500">Loading messages...</div>
      ) : messages.length === 0 ? (
        <div className="flex h-full items-center justify-center text-center text-gray-500">
          <div>
            <p className="font-medium">No messages yet</p>
            <p className="text-sm">Send a message to start the conversation.</p>
          </div>
        </div>
      ) : (
        <div className="mx-auto flex max-w-3xl flex-col gap-2">
          {messages.map((message) => {
            const isMine = String(message.sender?._id || message.sender) === String(userId);
            return (
              <div key={message._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded px-1 ${isMine ? 'rounded-br-md bg-red-600 text-white' : 'rounded-bl-md bg-gray-100 text-black dark:bg-gray-800 dark:text-white'}`}>
                  {message.text && <p className="break-words whitespace-pre-wrap">{message.text}</p>}
                  {message.media?.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {message.media.map((media, index) => (
                        <div key={`${message._id}-media-${index}`}>
                          {media.type === 'video' ? (
                            <video src={media.url} controls className="max-h-80 max-w-full object-cover" />
                          ) : (
                            <img src={media.url} alt="Message attachment" className="max-h-80 max-w-full object-cover" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  <p className={`mt-1 text-[10px] ${isMine ? 'text-red-100' : 'text-gray-500'}`}>
                    {message.createdAt ? new Date(message.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      )}
    </div>
  );
}

export default MessageList;
