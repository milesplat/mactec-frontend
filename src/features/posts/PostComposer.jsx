import { useRef } from "react";
import { ImagePlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Avatar from "../../components/Avatar"
import useAuthStore from "../../store/useAuthStore";
import usePostComposerStore from "../../store/usePostComposerStore";

function PostComposer({
  onOpenComposer,
  onFilesSelected,
}) {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const fileInputRef = useRef(null);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    onFilesSelected(files);

    e.target.value = "";
  };

  return (
    <div
      className="
        border-b
        border-gray-200
        dark:border-gray-800
        bg-white
        dark:bg-black
        p-2
        mt-5
      "
    >
      <div className="flex items-center gap-4">
        <Avatar
          src={user?.profilePicture}
          alt={`${user?.firstName || ''} ${user?.lastName || ''}`.trim()}
          className="h-11 w-11 mb-5 cursor-pointer"
          onClick={() =>
            navigate(`/profile/${user._id || user.id}`)
          }
        />

        <button
          onClick={onOpenComposer}
          className="
            flex-1
            mb-5
            rounded-full
            bg-gray-100
             dark:bg-gray-800
            px-5
            py-3
            text-left
            text-gray-700
            text-lg
            dark:text-gray-400
            hover:bg-gray-50
            dark:hover:bg-neutral-900
            transition
          "
        >
          What do you want to share?
        </button>

        <button
          onClick={handleImageClick}
          className="
            h-11
            mb-5
            w-11
            rounded-full
            flex
            items-center
            justify-center
            bg-red-600
            text-white
            hover:bg-red-700
            transition
          "
        >
          <ImagePlus size={20} />
        </button>

        <input
          ref={fileInputRef}
          hidden
          multiple
          type="file"
          accept="image/*,video/*"
          onChange={handleFiles}
        />
      </div>
    </div>
  );
}

export default PostComposer;