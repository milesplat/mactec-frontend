const getOptimizedCloudinaryUrl = (url, type) => {
  if (!url || !url.includes('res.cloudinary.com')) {
    return url;
  }

  const marker = type === 'video' ? '/video/upload/' : '/image/upload/';

  if (!url.includes(marker)) {
    return url;
  }

  return url.replace(
    marker,
    `${marker}c_limit,w_900/f_auto/q_auto/`
  );
};

function MessageList({
  messages,
  messagesLoading,
  loadingOlderMessages,
  messagesContainerRef,
  messagesEndRef,
  userId,
  onLoadOlder,
  mediaUploadProgress,
  onRetryMedia,
}) {
  return (
    <div
      ref={messagesContainerRef}
      onScroll={(event) => {
        if (event.currentTarget.scrollTop <= 80) {
          onLoadOlder?.();
        }
      }}
      className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-4"
    >
      {messagesLoading ? (
        <div className="flex h-full items-center justify-center text-gray-500">
          Loading messages...
        </div>
      ) : messages.length === 0 ? (
        <div className="flex h-full items-center justify-center text-center text-gray-500">
          <div>
            <p className="font-medium">No messages yet</p>
            <p className="text-sm">Send a message to start the conversation.</p>
          </div>
        </div>
      ) : (
        <>
          {loadingOlderMessages && (
            <div className="mb-3 text-center text-xs text-gray-500">
              Loading older messages...
            </div>
          )}

          <div className="mx-auto flex max-w-3xl flex-col gap-2">
            {messages.map((message) => {
              const isMine =
                String(message.sender?._id || message.sender) ===
                String(userId);

             const isUploading =
  message.isSending &&
  message.media?.length > 0 &&
  !message.uploadFailed;

const uploadFailed = message.uploadFailed === true;

              return (
                <div
                  key={message._id}
                  className={`flex ${
                    isMine ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded px-1 ${
                      isMine
                        ? 'rounded-br-md bg-red-600 text-white'
                        : 'rounded-bl-md bg-gray-100 text-black dark:bg-gray-800 dark:text-white'
                    }`}
                  >
                    {message.text && (
                      <p className="break-words whitespace-pre-wrap">
                        {message.text}
                      </p>
                    )}

                    {message.media?.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {message.media.map((media, index) => {
                          const mediaUrl = getOptimizedCloudinaryUrl(
                            media.url,
                            media.type,
                          );

                          return (
                            <div
                              key={`${message._id}-media-${index}`}
                              className="relative overflow-hidden rounded-lg"
                            >
                              {media.type === 'video' ? (
                                <video
                                  src={mediaUrl}
                                    controls={!isUploading && !uploadFailed}
                                  preload={isUploading ? 'metadata' : 'auto'}
                                  className="max-h-80 max-w-full object-cover"
                                />
                              ) : (
                                <img
                                  src={mediaUrl}
                                  alt="Message attachment"
                                  loading="eager"
                                  decoding="async"
                                  className="max-h-80 max-w-full object-cover"
                                />
                              )}

                              {isUploading && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                  <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-black/60">
                                    <svg
                                      className="absolute h-12 w-12 -rotate-90"
                                      viewBox="0 0 48 48"
                                    >
                                      <circle
                                        cx="24"
                                        cy="24"
                                        r="20"
                                        fill="none"
                                        stroke="rgba(255,255,255,0.35)"
                                        strokeWidth="3"
                                      />

                                      <circle
                                        cx="24"
                                        cy="24"
                                        r="20"
                                        fill="none"
                                        stroke="white"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        strokeDasharray={2 * Math.PI * 20}
                                        strokeDashoffset={
                                          2 *
                                          Math.PI *
                                          20 *
                                          (1 -
                                            (mediaUploadProgress || 0) / 100)
                                        }
                                      />
                                    </svg>

                                    <span className="relative text-[10px] font-semibold text-white">
                                      {mediaUploadProgress || 0}%
                                    </span>
                                  </div>
                                </div>
                              )}

                             
{uploadFailed && (
  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
    <div className="flex flex-col items-center gap-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-lg font-bold text-white">
        !
      </div>

      <span className="rounded-full bg-black/70 px-3 py-1 text-xs text-white">
        Upload failed
      </span>

      <button
        type="button"
        onClick={() => onRetryMedia?.(message._id)}
        className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-gray-100"
      >
        Retry
      </button>
    </div>
  </div>
)}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <p
                      className={`mt-1 text-[10px] ${
                        isMine ? 'text-red-100' : 'text-gray-500'
                      }`}
                    >
                      {message.createdAt
                        ? new Date(message.createdAt).toLocaleTimeString([], {
                            hour: 'numeric',
                            minute: '2-digit',
                          })
                        : ''}
                    </p>
                  </div>
                </div>
              );
            })}

            <div ref={messagesEndRef} />
          </div>
        </>
      )}
    </div>
  );
}

export default MessageList;