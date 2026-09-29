import Avatar from '../Avatar';
import { displayName } from '../../utils/messages/messageHelpers';

function ConversationList({
  conversations,
  selectedConversation,
  selectedUser,
  loading,
  userId,
  getOtherParticipant,
  onSelectConversation,
  onStartConversation,
}) {
  return (
    <section
      className={`flex h-full w-full min-w-0 flex-col border-r border-gray-200 md:w-90 lg:w-105 dark:border-gray-800 ${
        selectedUser ? 'hidden md:flex' : 'flex'
      }`}
    >
      <div className="border-b border-gray-200 px-4 py-4 dark:border-gray-800">
        <h1 className="text-xl font-bold">Messages</h1>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-6 text-center text-gray-500">Loading conversations...</div>
        ) : conversations.length === 0 && selectedUser ? (
          <button
            type="button"
            onClick={onStartConversation}
            className="flex w-full items-center gap-3 border-b border-gray-100 px-4 py-4 text-left hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900"
          >
            <Avatar src={selectedUser.profilePicture} alt={displayName(selectedUser)} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{displayName(selectedUser)}</p>
              <p className="text-sm text-gray-500">Start a conversation</p>
            </div>
          </button>
        ) : conversations.length === 0 ? (
          <div className="p-6 text-center text-gray-500">No conversations yet.</div>
        ) : (
          conversations.map((conversation) => {
            const otherUser = getOtherParticipant(conversation, userId);
            if (!otherUser) return null;

            return (
              <button
                type="button"
                key={conversation._id}
                onClick={() => onSelectConversation(conversation, otherUser)}
                className={`flex w-full items-center gap-3 border-b border-gray-100 px-4 py-4 text-left transition hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900 ${
                  selectedConversation?._id === conversation._id ? 'bg-gray-100 dark:bg-gray-900' : ''
                }`}
              >
                <Avatar src={otherUser.profilePicture} alt={displayName(otherUser)} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{displayName(otherUser)}</p>
                  <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                    {conversation.lastMessage?.text || 'Media message'}
                  </p>
                </div>
                {conversation.unreadCount > 0 && (
                  <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-semibold text-white">
                    {conversation.unreadCount}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}

export default ConversationList;
