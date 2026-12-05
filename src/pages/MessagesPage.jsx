import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';

import api from '../lib/axios';
import useAuthStore from '../store/useAuthStore';
import useMessageStore from '../store/useMessageStore';
import { useSocket } from '../context/SocketContext';

import ConversationList from '../components/messages/ConversationList';
import ChatHeader from '../components/messages/ChatHeader';
import MessageList from '../components/messages/MessageList';
import MessageComposer from '../components/messages/MessageComposer';
import useMessageMedia from '../hooks/messages/useMessageMedia';
import { displayName, getOtherParticipant } from '../utils/messages/messageHelpers';

const CONVERSATIONS_CACHE_PREFIX = 'messages_conversations_';
const CHAT_HISTORY_CACHE_PREFIX = 'messages_history_';

const getConversationsCacheKey = (userId) =>
  `${CONVERSATIONS_CACHE_PREFIX}${userId}`;

const getChatHistoryCacheKey = (conversationId) =>
  `${CHAT_HISTORY_CACHE_PREFIX}${conversationId}`;

const readCache = (key) => {
  try {
    const cached = localStorage.getItem(key);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error('Failed to read messages cache:', error);
    return null;
  }
};

const writeCache = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to write messages cache:', error);
  }
};

const getOptimizedCloudinaryUrl = (url, type) => {
  if (!url || !url.includes('res.cloudinary.com')) {
    return url;
  }

  const marker =
    type === 'video'
      ? '/video/upload/'
      : '/image/upload/';

  if (!url.includes(marker)) {
    return url;
  }

  return url.replace(
    marker,
    `${marker}c_limit,w_900/f_auto/q_auto/`,
  );
};

const preloadImage = (url) => {
  if (!url) return;

  const image = new Image();
  image.src = url;
};

const preloadVideo = (url) => {
  if (!url) return;

  const video = document.createElement('video');
  video.preload = 'auto';
  video.src = url;
  video.load();
};

const preloadMessageMedia = (messages = []) => {
  messages.forEach((message) => {
    message.media?.forEach((media) => {
      if (!media?.url) return;

      const mediaUrl = getOptimizedCloudinaryUrl(
        media.url,
        media.type,
      );

      if (media.type === 'video') {
        preloadVideo(mediaUrl);
      } else {
        preloadImage(mediaUrl);
      }
    });
  });
};

function MessagesPage() {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  const socket = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedUserId = searchParams.get('user');
  const setUnreadMessageCount = useMessageStore((state) => state.setUnreadCount);

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingUser, setTypingUser] = useState(false);
const [loading, setLoading] = useState(true);
const [messagesLoading, setMessagesLoading] = useState(false);
const [loadingOlderMessages, setLoadingOlderMessages] = useState(false);
const [hasMoreMessages, setHasMoreMessages] = useState(false);

const loadingTimerRef = useRef(null);
const messagesLoadingTimerRef = useRef(null);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const retryMediaRef = useRef(new Map());

  const prefetchConversationHistory = async (conversation) => {
  if (!conversation?._id) return;

  const conversationId = conversation._id;
  const cacheKey = getChatHistoryCacheKey(conversationId);

  // Don't request history again if we already have it cached.
  const existingCache = readCache(cacheKey);

  if (Array.isArray(existingCache) && existingCache.length > 0) {
    // The messages are already cached, so prepare their media.
    preloadMessageMedia(existingCache);
    return;
  }

  try {
    const res = await api.get(
      `/messages/history/${conversationId}?limit=30`,
    );

    const messages = res.data.messages || [];

    if (messages.length === 0) return;

    writeCache(cacheKey, messages);

    // Start loading message media before the user opens the chat.
    preloadMessageMedia(messages);
  } catch (error) {
    // Prefetching is background work.
    // Don't disturb the user's UI if it fails.
    console.error(
      `Failed to prefetch conversation ${conversationId}:`,
      error,
    );
  }
};

  useEffect(() => {
  return () => {
    clearTimeout(loadingTimerRef.current);
    clearTimeout(messagesLoadingTimerRef.current);
  };
}, []);

  const media = useMessageMedia();

  const selectedUserName = useMemo(() => displayName(selectedUser), [selectedUser]);

  useEffect(() => {
    if (!selectedUserId) return;
    const profileUser = location.state?.user;
    if (profileUser && String(profileUser._id) === String(selectedUserId)) {
      setSelectedUser(profileUser);
    }
  }, [selectedUserId, location.state]);

 useEffect(() => {
  if (!user?._id) {
    return;
  }

  let cancelled = false;

  const fetchConversations = async () => {
    const cacheKey = getConversationsCacheKey(user._id);
    const cachedConversations = readCache(cacheKey);

    // Show cached conversations immediately.
    if (Array.isArray(cachedConversations)) {
      setConversations(cachedConversations);
      setLoading(false);

      if (selectedUserId) {
        const cachedConversation = cachedConversations.find((conversation) =>
          conversation.participants?.some(
            (participant) =>
              String(participant._id) === String(selectedUserId),
          ),
        );

        if (cachedConversation) {
          setSelectedConversation(cachedConversation);

          const otherUser = getOtherParticipant(
            cachedConversation,
            user._id,
          );

          if (otherUser) {
            setSelectedUser(otherUser);
          }
        }
      }
    } else {
      // Don't show a loading state immediately.
      // Give fast requests time to finish first.
      clearTimeout(loadingTimerRef.current);

      loadingTimerRef.current = setTimeout(() => {
        if (!cancelled) {
          setLoading(true);
        }
      }, 180);
    }

    try {
      const res = await api.get('/messages/conversations');

      if (cancelled) return;

      const fetchedConversations = res.data.conversations || [];

      // Save fresh conversations.
      writeCache(cacheKey, fetchedConversations);

      // Fresh data replaces cached data silently.
      setConversations(fetchedConversations);
      setLoading(false);

      // Prefetch chat histories in the background.
// The user does not wait for these requests.
fetchedConversations.forEach((conversation) => {
  prefetchConversationHistory(conversation);
});

      if (selectedUserId) {
        const existingConversation = fetchedConversations.find(
          (conversation) =>
            conversation.participants?.some(
              (participant) =>
                String(participant._id) === String(selectedUserId),
            ),
        );

        if (existingConversation) {
          setSelectedConversation(existingConversation);

          const otherUser = getOtherParticipant(
            existingConversation,
            user._id,
          );

          if (otherUser) {
            setSelectedUser(otherUser);
          }
        }
      }
    } catch (error) {
      if (cancelled) return;

      console.error('Failed to fetch conversations:', error);

      // If we already have cached data, don't show an error
      // that makes the page feel broken.
      if (!Array.isArray(cachedConversations)) {
        toast.error('Failed to load messages');
      }

      setLoading(false);
    } finally {
      clearTimeout(loadingTimerRef.current);

      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  fetchConversations();

  return () => {
    cancelled = true;
    clearTimeout(loadingTimerRef.current);
  };
}, [selectedUserId, user?._id]);

  useEffect(() => {
  if (!selectedConversation?._id) {
    setMessages([]);
    setMessagesLoading(false);
    setHasMoreMessages(false);
    return;
  }

  let cancelled = false;

  const fetchChatHistory = async () => {
    const conversationId = selectedConversation._id;
    const cacheKey = getChatHistoryCacheKey(conversationId);
    const cachedMessages = readCache(cacheKey);

    if (Array.isArray(cachedMessages) && cachedMessages.length > 0) {
      setMessages(cachedMessages);
      setMessagesLoading(false);


  // Start loading cached message media immediately.
  preloadMessageMedia(cachedMessages);


      // Cached history is immediately available.
      // We still refresh the latest messages in the background.
    } else {
      clearTimeout(messagesLoadingTimerRef.current);

      messagesLoadingTimerRef.current = setTimeout(() => {
        if (!cancelled) {
          setMessagesLoading(true);
        }
      }, 180);
    }

    try {
      const res = await api.get(
        `/messages/history/${conversationId}?limit=30`,
      );

      if (cancelled) return;

      const freshMessages = res.data.messages || [];

      const cachedHistory = Array.isArray(cachedMessages)
  ? cachedMessages
  : [];

const messageMap = new Map();

cachedHistory.forEach((message) => {
  messageMap.set(String(message._id), message);
});

freshMessages.forEach((message) => {
  messageMap.set(String(message._id), message);
});

const mergedMessages = Array.from(messageMap.values()).sort(
  (a, b) =>
    new Date(a.createdAt) - new Date(b.createdAt),
);

writeCache(cacheKey, mergedMessages);

setMessages(mergedMessages);

preloadMessageMedia(mergedMessages);

      setHasMoreMessages(Boolean(res.data.hasMore));
      setMessagesLoading(false);

      const otherUser = getOtherParticipant(
        selectedConversation,
        user?._id,
      );

      if (otherUser) {
        setSelectedUser(otherUser);
      }

      if (otherUser?._id) {
        api
          .put(`/messages/seen/${otherUser._id}`)
          .catch((error) =>
            console.error(
              "Failed to mark message as seen:",
              error,
            ),
          );

        setConversations((currentConversations) => {
          const updated = currentConversations.map(
            (conversation) =>
              String(conversation._id) ===
              String(conversationId)
                ? {
                    ...conversation,
                    unreadCount: 0,
                  }
                : conversation,
          );

          writeCache(
            getConversationsCacheKey(user._id),
            updated,
          );

          return updated;
        });

        api
          .get("/messages/unread-count")
          .then((unreadRes) => {
            setUnreadMessageCount(
              unreadRes.data.unreadCount || 0,
            );
          })
          .catch((error) =>
            console.error(
              "Failed to fetch unread message count:",
              error,
            ),
          );
      }
    } catch (error) {
      if (cancelled) return;

      console.error(
        "Failed to fetch chat history:",
        error,
      );

      if (!Array.isArray(cachedMessages)) {
        toast.error("Failed to load conversation");
      }

      setMessagesLoading(false);
    } finally {
      clearTimeout(messagesLoadingTimerRef.current);

      if (!cancelled) {
        setMessagesLoading(false);
      }
    }
  };

  fetchChatHistory();

  return () => {
    cancelled = true;
    clearTimeout(messagesLoadingTimerRef.current);
  };
}, [
  selectedConversation,
  user?._id,
  setUnreadMessageCount,
]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container || messagesLoading || messages.length === 0) return;
    container.scrollTop = container.scrollHeight;
  }, [messages, messagesLoading, selectedConversation]);

  useEffect(() => {
    if (!socket || !user?._id) return;

    const handleReceiveMessage = (message) => {
      if (String(message.receiverId) !== String(user._id)) return;

      if (selectedUserId && String(message.senderId) === String(selectedUserId)) {
        setMessages((currentMessages) => {
  const alreadyExists = currentMessages.some(
    (item) =>
      String(item._id) === String(message.messageId),
  );

  if (alreadyExists) return currentMessages;

  const newMessage = {
    _id: message.messageId,
    sender: { _id: message.senderId },
    receiver: { _id: message.receiverId },
    text: message.text,
    media: message.media || [],
    conversation: message.conversationId,
    createdAt: message.createdAt || new Date(),
  };

  const updatedMessages = [
    ...currentMessages,
    newMessage,
  ];

  writeCache(
    getChatHistoryCacheKey(message.conversationId),
    updatedMessages,
  );

  return updatedMessages;
});
        api.put(`/messages/seen/${message.senderId}`).catch((error) =>
          console.error('Failed to mark message as seen:', error),
        );
      }

     setConversations((currentConversations) => {
  const conversationIndex = currentConversations.findIndex(
    (conversation) =>
      String(conversation._id) === String(message.conversationId),
  );

  if (conversationIndex === -1) return currentConversations;

  const currentConversation =
    currentConversations[conversationIndex];

  const isCurrentConversation =
    selectedUserId &&
    String(message.senderId) === String(selectedUserId);

  const updatedConversation = {
    ...currentConversation,
    lastMessage: {
      _id: message.messageId,
      text: message.text,
      media: message.media || [],
      createdAt: message.createdAt || new Date(),
    },
    updatedAt: message.createdAt || new Date(),
    unreadCount: isCurrentConversation
      ? 0
      : (currentConversation.unreadCount || 0) + 1,
  };

  const newList = [...currentConversations];

  newList.splice(conversationIndex, 1);

  const updatedList = [
    updatedConversation,
    ...newList,
  ];

  writeCache(
    getConversationsCacheKey(user._id),
    updatedList,
  );

  return updatedList;
});
    };

    const handleUserTyping = (data) => {
      if (selectedUserId && String(data.senderId) === String(selectedUserId)) setTypingUser(true);
    };

    const handleUserStoppedTyping = (data) => {
      if (selectedUserId && String(data.senderId) === String(selectedUserId)) setTypingUser(false);
    };

    socket.on('receiveMessage', handleReceiveMessage);
    socket.on('userTyping', handleUserTyping);
    socket.on('userStoppedTyping', handleUserStoppedTyping);

    return () => {
      socket.off('receiveMessage', handleReceiveMessage);
      socket.off('userTyping', handleUserTyping);
      socket.off('userStoppedTyping', handleUserStoppedTyping);
    };
  }, [socket, user?._id, selectedUserId]);

  const handleLoadOlderMessages = async () => {
  if (
    loadingOlderMessages ||
    !hasMoreMessages ||
    !selectedConversation?._id ||
    messages.length === 0
  ) {
    return;
  }

  const container = messagesContainerRef.current;

  if (!container) return;

  const conversationId = selectedConversation._id;
  const oldestMessage = messages[0];

  if (!oldestMessage?.createdAt || !oldestMessage?._id) {
    return;
  }

  const previousScrollHeight = container.scrollHeight;

  try {
    setLoadingOlderMessages(true);

    const params = new URLSearchParams({
      limit: "30",
      beforeCreatedAt: oldestMessage.createdAt,
      beforeId: oldestMessage._id,
    });

    const res = await api.get(
      `/messages/history/${conversationId}?${params.toString()}`,
    );

    const olderMessages = res.data.messages || [];

    if (olderMessages.length === 0) {
      setHasMoreMessages(false);
      return;
    }

    setMessages((currentMessages) => {
      const existingIds = new Set(
        currentMessages.map((message) => String(message._id)),
      );

      const uniqueOlderMessages = olderMessages.filter(
        (message) =>
          !existingIds.has(String(message._id)),
      );

      const updatedMessages = [
        ...uniqueOlderMessages,
        ...currentMessages,
      ];

      writeCache(
        getChatHistoryCacheKey(conversationId),
        updatedMessages,
      );

      return updatedMessages;
    });

    setHasMoreMessages(Boolean(res.data.hasMore));

    // Preserve the user's scroll position after older
    // messages are inserted above the current messages.
    requestAnimationFrame(() => {
      const newScrollHeight = container.scrollHeight;

      container.scrollTop =
        newScrollHeight - previousScrollHeight;
    });
  } catch (error) {
    console.error(
      "Failed to load older messages:",
      error,
    );
  } finally {
    setLoadingOlderMessages(false);
  }
};

const handleRetryMedia = async (messageId) => {
  const retryData = retryMediaRef.current.get(messageId);

  if (!retryData) {
    toast.error('The original media is no longer available. Please select it again.');
    return;
  }

  try {
    setMessages((currentMessages) =>
      currentMessages.map((message) =>
        message._id === messageId
          ? {
              ...message,
              isSending: true,
              isLocal: true,
              uploadFailed: false,
              uploadError: null,
            }
          : message,
      ),
    );

    const uploaded = await media.uploadMediaFile(
      retryData.file,
      retryData.type,
    );

    if (!uploaded) {
      throw new Error('Media upload failed.');
    }

    // First replace the local preview with the real
    // Cloudinary URL.
    setMessages((currentMessages) =>
      currentMessages.map((message) =>
        message._id === messageId
          ? {
              ...message,
              media: [uploaded],
              uploadProgress: 100,
            }
          : message,
      ),
    );

    // Now create the real database message.
    const message = messages.find(
      (item) => item._id === messageId,
    );

    if (!message) {
      throw new Error('Pending message could not be found.');
    }

    const res = await api.post(
      `/messages/send/${selectedUserId}`,
      {
        text: message.text || undefined,
        media: [uploaded],
      },
    );

    const newMessage = res.data.newMessage;

    const confirmedMessage = {
      ...newMessage,
      sender: {
        _id: user._id,
        firstName: user.firstName,
        otherName: user.otherName,
        lastName: user.lastName,
        profilePicture: user.profilePicture,
      },
    };

    setMessages((currentMessages) =>
      currentMessages.map((item) =>
        item._id === messageId
          ? confirmedMessage
          : item,
      ),
    );

    retryMediaRef.current.delete(messageId);

    if (socket) {
      socket.emit('sendMessage', {
        messageId: newMessage._id,
        senderId: user._id,
        receiverId: selectedUserId,
        conversationId: newMessage.conversation,
        text: newMessage.text,
        media: newMessage.media || [],
        createdAt: newMessage.createdAt,
      });
    }

    toast.success('Media sent');
  } catch (error) {
    console.error('Retry media upload/send error:', error);

    setMessages((currentMessages) =>
      currentMessages.map((message) =>
        message._id === messageId
          ? {
              ...message,
              isSending: false,
              isLocal: true,
              uploadFailed: true,
              uploadError:
                error.message || 'Upload failed',
            }
          : message,
      ),
    );

    toast.error(
      error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        'Retry failed',
    );
  }
};

  const handleSendMessage = async (event) => {
  event.preventDefault();

  const trimmedText = text.trim();

  if (
    (!trimmedText && !media.selectedMedia) ||
    !selectedUserId ||
    sending
  ) {
    return;
  }

  const temporaryId = `temp-${Date.now()}`;

  // Capture the selected media before clearing the composer.
  const selectedMedia = media.selectedMedia;
  const selectedMediaPreview = media.mediaPreview;

  if (selectedMedia?.file) {
  retryMediaRef.current.set(temporaryId, {
    file: selectedMedia.file,
    type: selectedMedia.type,
  });
  }

  const temporaryMessage = {
    _id: temporaryId,
    sender: { _id: user._id },
    receiver: { _id: selectedUserId },
    text: trimmedText,
    media: selectedMedia
      ? [
          {
            url: selectedMediaPreview,
            type: selectedMedia.type,
            isLocal: true,
          },
        ]
      : [],
    conversation: selectedConversation?._id || null,
    createdAt: new Date().toISOString(),
    isSending: true,
    uploadProgress: selectedMedia ? 0 : 100,
  };

  // Show the message immediately.
  setMessages((currentMessages) => [
    ...currentMessages,
    temporaryMessage,
  ]);

  setText('');

  // Clear the composer immediately, but KEEP the object URL alive.
  if (selectedMedia) {
    media.removeSelectedMedia(false);
  }

  // Text-only messages can continue normally.
  if (!selectedMedia) {
    try {
      setSending(true);

      const res = await api.post(`/messages/send/${selectedUserId}`, {
        text: trimmedText || undefined,
        media: [],
      });

      const newMessage = res.data.newMessage;

      const confirmedMessage = {
        ...newMessage,
        sender: {
          _id: user._id,
          firstName: user.firstName,
          otherName: user.otherName,
          lastName: user.lastName,
          profilePicture: user.profilePicture,
        },
      };

      setMessages((currentMessages) =>
        currentMessages.map((message) =>
          message._id === temporaryId
            ? confirmedMessage
            : message,
        ),
      );

      retryMediaRef.current.delete(temporaryId);

      if (!selectedConversation && newMessage?.conversation) {
        const newConversation = {
          _id: newMessage.conversation,
          participants: [user, selectedUser],
          lastMessage: confirmedMessage,
          updatedAt: newMessage.createdAt || new Date(),
          unreadCount: 0,
        };

        setSelectedConversation(newConversation);
        setConversations((current) => [
          newConversation,
          ...current,
        ]);
      }

      if (socket) {
        socket.emit('sendMessage', {
          messageId: newMessage._id,
          senderId: user._id,
          receiverId: selectedUserId,
          conversationId: newMessage.conversation,
          text: newMessage.text,
          media: newMessage.media || [],
          createdAt: newMessage.createdAt,
        });

        socket.emit('stopTyping', {
          senderId: user._id,
          receiverId: selectedUserId,
        });
      }
    } catch (error) {
      setMessages((currentMessages) =>
        currentMessages.filter(
          (message) => message._id !== temporaryId,
        ),
      );

      setText(trimmedText);

      toast.error(
        error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          'Failed to send message',
      );
    } finally {
      setSending(false);
    }

    return;
  }

  // ---------------------------------------------------------
  // MEDIA MESSAGE
  // ---------------------------------------------------------

  try {
    // Start Cloudinary upload in the background.
    const uploaded = await media.uploadSelectedMedia();

    if (!uploaded) {
      throw new Error('Media upload failed.');
    }

    // Update the pending message with the uploaded Cloudinary URL.
    setMessages((currentMessages) =>
      currentMessages.map((message) =>
        message._id === temporaryId
          ? {
              ...message,
              media: [uploaded],
              uploadProgress: 100,
            }
          : message,
      ),
    );

    // Now send the actual message to our backend.
    const res = await api.post(`/messages/send/${selectedUserId}`, {
      text: trimmedText || undefined,
      media: [uploaded],
    });

    const newMessage = res.data.newMessage;

    const confirmedMessage = {
      ...newMessage,
      sender: {
        _id: user._id,
        firstName: user.firstName,
        otherName: user.otherName,
        lastName: user.lastName,
        profilePicture: user.profilePicture,
      },
    };

    // Replace the pending message with the real database message.
    setMessages((currentMessages) =>
      currentMessages.map((message) =>
        message._id === temporaryId
          ? confirmedMessage
          : message,
      ),
    );

    if (!selectedConversation && newMessage?.conversation) {
      const newConversation = {
        _id: newMessage.conversation,
        participants: [user, selectedUser],
        lastMessage: confirmedMessage,
        updatedAt: newMessage.createdAt || new Date(),
        unreadCount: 0,
      };

      setSelectedConversation(newConversation);

      setConversations((current) => [
        newConversation,
        ...current,
      ]);
    }

    if (socket) {
      socket.emit('sendMessage', {
        messageId: newMessage._id,
        senderId: user._id,
        receiverId: selectedUserId,
        conversationId: newMessage.conversation,
        text: newMessage.text,
        media: newMessage.media || [],
        createdAt: newMessage.createdAt,
      });

      socket.emit('stopTyping', {
        senderId: user._id,
        receiverId: selectedUserId,
      });
    }

    // The upload is finished, so now it is safe to revoke
    // the temporary local preview URL.
    if (selectedMediaPreview) {
      URL.revokeObjectURL(selectedMediaPreview);
    }

    media.setMediaUploading?.(false);
  } catch (error) {
  console.error('Media message upload/send error:', error);

  setMessages((currentMessages) =>
    currentMessages.map((message) =>
      message._id === temporaryId
        ? {
            ...message,
            isSending: false,
            isLocal: true,
            uploadFailed: true,
            uploadError:
              error.message || 'Upload failed',
          }
        : message,
    ),
  );

  setText(trimmedText);

  // IMPORTANT:
  // Do NOT revoke selectedMediaPreview here.
  // The failed message is still using that local preview.

  toast.error(
    error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'Failed to send media message',
  );
}
 
};

  const handleTyping = (event) => {
    const value = event.target.value;
    setText(value);
    if (!socket || !selectedUserId) return;

    socket.emit('typing', { senderId: user._id, receiverId: selectedUserId });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stopTyping', { senderId: user._id, receiverId: selectedUserId });
    }, 1000);
  };

  const handleBackToConversations = () => {
    setSearchParams({});
    setSelectedConversation(null);
    setSelectedUser(null);
    setMessages([]);
  };

  const handleSelectConversation = (conversation, otherUser) => {
    prefetchConversationHistory(conversation);
    setSelectedConversation(conversation);
    setSelectedUser(otherUser);
    setSearchParams({ user: otherUser._id });
    setConversations((currentConversations) =>
      currentConversations.map((item) =>
        String(item._id) === String(conversation._id) ? { ...item, unreadCount: 0 } : item,
      ),
    );
  };

  const handleStartConversation = () => {
    setSearchParams({ user: selectedUser._id });
  };

  return (
    <div className="flex h-[100dvh] min-h-0 overflow-hidden bg-white text-black dark:bg-black dark:text-white">
      <ConversationList
        conversations={conversations}
        selectedConversation={selectedConversation}
        selectedUser={selectedUser}
        loading={loading}
        userId={user?._id}
        getOtherParticipant={getOtherParticipant}
        onSelectConversation={handleSelectConversation}
        onStartConversation={handleStartConversation}
      />

      <section className={`min-h-0 min-w-0 flex-1 flex-col overflow-hidden ${selectedUser ? 'flex' : 'hidden md:flex'}`}>
        {!selectedUser ? (
          <div className="flex flex-1 items-center justify-center text-gray-500">Select a conversation to start messaging.</div>
        ) : (
          <>
            <ChatHeader selectedUser={selectedUser} selectedUserName={selectedUserName} typingUser={typingUser} onBack={handleBackToConversations} />
            <MessageList
              messages={messages}
  messagesLoading={messagesLoading}
  loadingOlderMessages={loadingOlderMessages}
  messagesContainerRef={messagesContainerRef}
  messagesEndRef={messagesEndRef}
  userId={user?._id}
  onLoadOlder={handleLoadOlderMessages}
   mediaUploadProgress={media.mediaUploadProgress}
   onRetryMedia={handleRetryMedia}
            />
            <MessageComposer
              text={text}
              selectedMedia={media.selectedMedia}
              mediaPreview={media.mediaPreview}
              mediaUploading={media.mediaUploading}
              mediaUploadProgress={media.mediaUploadProgress}
              sending={sending}
              mediaInputRef={media.mediaInputRef}
              onSubmit={handleSendMessage}
              onTyping={handleTyping}
              onMediaClick={media.handleMediaClick}
              onMediaChange={media.handleMediaChange}
              onRemoveMedia={media.removeSelectedMedia}
            />
          </>
        )}
      </section>
    </div>
  );
}

export default MessagesPage;
