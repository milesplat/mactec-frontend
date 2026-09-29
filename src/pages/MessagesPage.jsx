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
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const typingTimeoutRef = useRef(null);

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
    const fetchConversations = async () => {
      try {
        const res = await api.get('/messages/conversations');
        const fetchedConversations = res.data.conversations || [];
        setConversations(fetchedConversations);

        if (selectedUserId) {
          const existingConversation = fetchedConversations.find((conversation) =>
            conversation.participants?.some((participant) => String(participant._id) === String(selectedUserId)),
          );
          if (existingConversation) {
            setSelectedConversation(existingConversation);
            setSelectedUser(getOtherParticipant(existingConversation, user?._id));
          }
        }
      } catch (error) {
        console.error('Failed to fetch conversations:', error);
        toast.error('Failed to load messages');
      } finally {
        setLoading(false);
      }
    };
    if (user?._id) fetchConversations();
  }, [selectedUserId, user?._id]);

  useEffect(() => {
    const fetchChatHistory = async () => {
      if (!selectedConversation?._id) {
        setMessages([]);
        return;
      }

      try {
        setMessagesLoading(true);
        const res = await api.get(`/messages/history/${selectedConversation._id}`);
        setMessages(res.data.messages || []);
        const otherUser = getOtherParticipant(selectedConversation, user?._id);
        if (otherUser) setSelectedUser(otherUser);

        if (otherUser?._id) {
          await api.put(`/messages/seen/${otherUser._id}`);
          setConversations((currentConversations) =>
            currentConversations.map((conversation) =>
              String(conversation._id) === String(selectedConversation._id)
                ? { ...conversation, unreadCount: 0 }
                : conversation,
            ),
          );
          const unreadRes = await api.get('/messages/unread-count');
          setUnreadMessageCount(unreadRes.data.unreadCount || 0);
        }
      } catch (error) {
        console.error('Failed to fetch chat history:', error);
        toast.error('Failed to load conversation');
      } finally {
        setMessagesLoading(false);
      }
    };
    fetchChatHistory();
  }, [selectedConversation]);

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
          const alreadyExists = currentMessages.some((item) => String(item._id) === String(message.messageId));
          if (alreadyExists) return currentMessages;
          return [
            ...currentMessages,
            {
              _id: message.messageId,
              sender: { _id: message.senderId },
              receiver: { _id: message.receiverId },
              text: message.text,
              media: message.media || [],
              conversation: message.conversationId,
              createdAt: message.createdAt || new Date(),
            },
          ];
        });

        api.put(`/messages/seen/${message.senderId}`).catch((error) =>
          console.error('Failed to mark message as seen:', error),
        );
      }

      setConversations((currentConversations) => {
        const conversationIndex = currentConversations.findIndex(
          (conversation) => String(conversation._id) === String(message.conversationId),
        );
        if (conversationIndex === -1) return currentConversations;

        const currentConversation = currentConversations[conversationIndex];
        const isCurrentConversation = selectedUserId && String(message.senderId) === String(selectedUserId);
        const updatedConversation = {
          ...currentConversation,
          lastMessage: {
            _id: message.messageId,
            text: message.text,
            media: message.media || [],
            createdAt: message.createdAt || new Date(),
          },
          updatedAt: message.createdAt || new Date(),
          unreadCount: isCurrentConversation ? 0 : (currentConversation.unreadCount || 0) + 1,
        };
        const newList = [...currentConversations];
        newList.splice(conversationIndex, 1);
        return [updatedConversation, ...newList];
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

  const handleSendMessage = async (event) => {
    event.preventDefault();
    const trimmedText = text.trim();

    if ((!trimmedText && !media.selectedMedia) || !selectedUserId || sending || media.mediaUploading) return;

    const temporaryId = `temp-${Date.now()}`;
    let uploadedMedia = [];

    try {
      setSending(true);

      if (media.selectedMedia) {
        const uploaded = await media.uploadSelectedMedia();
        if (uploaded) uploadedMedia = [uploaded];
      }

      const temporaryMessage = {
        _id: temporaryId,
        sender: { _id: user._id },
        receiver: { _id: selectedUserId },
        text: trimmedText,
        media: uploadedMedia,
        conversation: selectedConversation?._id || null,
        createdAt: new Date().toISOString(),
        isSending: true,
      };

      setMessages((currentMessages) => [...currentMessages, temporaryMessage]);
      setText('');

      const res = await api.post(`/messages/send/${selectedUserId}`, {
        text: trimmedText || undefined,
        media: uploadedMedia,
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
        currentMessages.map((message) => message._id === temporaryId ? confirmedMessage : message),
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
        setConversations((current) => [newConversation, ...current]);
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

      media.removeSelectedMedia();
    } catch (error) {
      setMessages((currentMessages) => currentMessages.filter((message) => message._id !== temporaryId));
      setText(trimmedText);
      toast.error(error.response?.data?.error || error.response?.data?.message || error.message || 'Failed to send message');
    } finally {
      setSending(false);
      media.setMediaUploading?.(false);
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
    <div className="flex h-screen min-h-0 bg-white text-black dark:bg-black dark:text-white">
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
              messagesContainerRef={messagesContainerRef}
              messagesEndRef={messagesEndRef}
              userId={user?._id}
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
