import { X } from 'lucide-react';

function PostDeleteConfirmation({ showDeleteConfirm, isDeleting, setShowDeleteConfirm, confirmDelete }) {
  if (!showDeleteConfirm) return null;
  return (

        <div

          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"

          onClick={() => {

            if (!isDeleting) {

              setShowDeleteConfirm(false);

            }

          }}

        >

          <div

            onClick={(e) => e.stopPropagation()}

            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl dark:bg-neutral-900"

          >

            <div className="mb-4 flex items-center justify-between">

              <h2 className="text-lg font-semibold">Delete post?</h2>

              <button

                type="button"

                onClick={() => setShowDeleteConfirm(false)}

                disabled={isDeleting}

                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-neutral-800"

              >

                <X size={20} />

              </button>

            </div>

            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">

              Are you sure you want to delete this post? This action cannot be undone.

            </p>

            <div className="flex gap-3">

              <button

                type="button"

                onClick={() => setShowDeleteConfirm(false)}

                disabled={isDeleting}

                className="flex-1 rounded-xl border border-gray-300 px-4 py-3 font-medium hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-neutral-800"

              >

                Cancel

              </button>

              <button

                type="button"

                onClick={confirmDelete}

                disabled={isDeleting}

                className="flex-1 rounded-xl bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"

              >

                {isDeleting ? 'Deleting...' : 'Delete'}

              </button>

            </div>

          </div>

        </div>

  );
}

export default PostDeleteConfirmation;
