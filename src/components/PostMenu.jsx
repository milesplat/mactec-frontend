import { MoreVertical } from 'lucide-react';
import { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import ReportModal from "./ReportModal";

function PostMenu({ isOwner, onDelete, postId, post }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  return (
    <div
     className='relative'>
        {open && (
          <div className='fixed inset-0 z-40'
           onClick={() => setOpen(false)}
          />
        )}
        {/* Three dots */}
        <button
         onClick={(e) => { e.stopPropagation(); setOpen(!open)}}
         className='p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800'
        >
            <MoreVertical size={20}/>
        </button>

        {/* Dropdown */}
        {open && (
            <div className='absolute right-0 mt-2 w-40 bg-white dark:bg-black border border-gray-200
            dark:border-slate-700 rounded-lg shadow-lg z-50'>
                {isOwner ? (
                    <>
                     <button 
                       onClick={(e) => { e.stopPropagation();
                       setOpen(false);
                       navigate(`/edit-post/${postId}`, {
                              state: { post }
                            });
                       }}
                      className='w-full text-left px-4 py-3 hover:bg-gray-100
                     dark:hover:bg-gray-900'>
                        Edit Post
                     </button>

                     <button
                      onClick={(e) => { e.stopPropagation(); onDelete()}}
                      className='w-full text-left px-4 py-3 hover:bg-gray-100
                     dark:hover:bg-gray-900'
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
                     className='w-full text-left px-4 py-3 hover:bg-gray-100
                     dark:hover:bg-gray-900'
                    >
                        Report Post
                    </button>
                )}
            </div>
        )}

        <ReportModal
            isOpen={reportModalOpen}
            onClose={() => setReportModalOpen(false)}
            targetPost={postId}
        />
    </div>
  )
}

export default PostMenu