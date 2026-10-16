import { MoreVertical } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReportModal from './ReportModal';

function PostMenu({ isOwner, onDelete, postId, post }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  return (
    <div className="relative">
      {open && <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />}
      {/* Three dots */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
        className="rounded-full p-1 hover:bg-gray-100 dark:hover:bg-gray-800"
      >
        <MoreVertical size={20} />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-40 rounded-lg border border-gray-200 bg-white shadow-lg dark:border-slate-700 dark:bg-black">
          {isOwner ? (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  navigate(`/edit-post/${postId}`, {
                    state: { post },
                  });
                }}
                className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-900"
              >
                Edit Post
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-900"
              >
                Delete Post
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                setOpen(false);
                setReportModalOpen(true);
              }}
              className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-900"
            >
              Report Post
            </button>
          )}
        </div>
      )}

      <ReportModal isOpen={reportModalOpen} onClose={() => setReportModalOpen(false)} targetPost={postId} />
    </div>
  );
}

export default PostMenu;
