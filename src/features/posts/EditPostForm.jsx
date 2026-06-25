import { useState } from 'react'
import Card from '../../components/ui/Card';
import toast from "react-hot-toast";
import api from "../../lib/axios";
import Button from '../../components/ui/Button';
import EditMediaGrid from "./EditMediaGrid";
import { useNavigate } from "react-router-dom";

function EditPostForm({ post }) {
  const [text, setText] = useState(post.text || "");
  const [location, setLocation] = useState(post.location || "");
  const [postType, setPostType] = useState( post.postType || "general");
  const [loading, setLoading] = useState(false);
  const [existingMedia, setExistingMedia] = useState( post.media || []);
  const [newFiles, setNewFiles] = useState([]);
  const [previewFiles, setPreviewFiles] = useState([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const [removedMedia, setRemovedMedia] = useState([]);
  const navigate = useNavigate();

 const handleFileUpload = async (e) => {
  setUploadingMedia(true);
  try {

    setNewFiles([]);
    setPreviewFiles([]);

    const files = Array.from(e.target.files);

    // instant preview
    const localPreviews = files.map((file) => ({
      url: URL.createObjectURL(file),
      type: file.type.startsWith("video")
        ? "video"
        : "image",
    }));

    setPreviewFiles(localPreviews);

    // ONE FormData
    const formData = new FormData();

    files.forEach((file) => {
      formData.append("media", file);
    });

    const res = await api.post(
      "/upload",
      formData
    );

    setNewFiles(res.data.uploadedMedia);

  } catch (error) {

    toast.error("Failed to upload media");

  }finally {
  setUploadingMedia(false);
}
};

  const handleUpdate = async () => {

        try {

            setLoading(true);

           const formData = new FormData();

            formData.append("text", text);
            formData.append("location", location);
            formData.append("postType", postType);

            removedMedia.forEach((publicId) => {
            formData.append("removedMedia", publicId);
            });

            console.log("newFiles", newFiles);
           formData.append(
  "newMedia",
  JSON.stringify(newFiles)
);



            await api.patch(
            `/posts/${post._id}`,
            formData
            );

            toast.success("Post updated successfully");
            setNewFiles([]);
setPreviewFiles([]);
            navigate(-1);

        } catch (error) {

            toast.error(
            error?.response?.data?.message ||
            "Failed to update post"
            );

        } finally {

            setLoading(false);

        }

    };

  return (
    <Card className="max-w-4xl mx-auto p-4">

        <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full min-h-40 resize-none border rounded-xl p-4 outline-none dark:bg-black"
        />

        <EditMediaGrid
            existingMedia={existingMedia}
            setExistingMedia={setExistingMedia}
            removedMedia={removedMedia}
            setRemovedMedia={setRemovedMedia}
            newFiles={newFiles}
            setNewFiles={setNewFiles}
            handleFileUpload={handleFileUpload}
            previewFiles={previewFiles}
setPreviewFiles={setPreviewFiles}
        />

   <div className="mt-6 space-y-5">

  {/* Location */}
    <div>

        <label className="block mb-2 font-medium">
          Location
        </label>

        <input
        type="text"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        className="w-full border rounded-xl p-4 outline-none dark:bg-black"
        />

    </div>

  {/* Category */}
    <div>

        <label className="block mb-2 font-medium">
          Category
        </label>

        <select
            value={postType}
            onChange={(e) => setPostType(e.target.value)}
            className="w-full border rounded-xl p-4 outline-none dark:bg-black"
        >

            <option value="general">General</option>

            <option value="business">Business</option>

            <option value="service">Service</option>

            <option value="event">Event</option>

            <option value="rental">Rental</option>

        </select>

    </div>

    </div>

    <Button
        onClick={handleUpdate}
        disabled={loading || uploadingMedia}
        className={`mt-8 w-full font-bold py-4 rounded-xl ${
                loading
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-red-600 text-white"
        }`}
    >
         {uploadingMedia
  ? "Uploading Media..."
  : loading
  ? "Saving..."
  : "Save Changes"}
    </Button>

    </Card>
  )
}

export default EditPostForm