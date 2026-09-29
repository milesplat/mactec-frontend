import { ArrowLeft, MoreVertical } from 'lucide-react';
import Avatar from '../Avatar';

function ChatHeader({ selectedUser, selectedUserName, typingUser, onBack }) {
  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-800">
      <button type="button" onClick={onBack} className="rounded-full p-2 hover:bg-gray-100 md:hidden dark:hover:bg-gray-800">
        <ArrowLeft size={22} />
      </button>
      <Avatar src={selectedUser.profilePicture} alt={selectedUserName} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{selectedUserName}</p>
        {typingUser && <p className="text-xs text-red-600">typing...</p>}
      </div>
      <button type="button" className="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
        <MoreVertical size={21} />
      </button>
    </header>
  );
}

export default ChatHeader;
