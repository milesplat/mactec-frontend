function EditMediaGrid({
  existingMedia,
  setExistingMedia,
  removedMedia,
  setRemovedMedia,
  newFiles,
  setNewFiles,
  previewFiles,
  setPreviewFiles,
  handleFileUpload,
}) {
  return (
    <div className="mt-6">
      <h3 className="mb-4 font-semibold">Current Media</h3>

      <div className="grid grid-cols-2 gap-3">
        {existingMedia.map((media) => (
          <div key={media._id} className="relative">
            {media.type === 'image' ? (
              <img src={media.url} alt="" className="h-52 w-full rounded-xl object-cover" />
            ) : (
              <video src={media.url} controls className="h-52 w-full rounded-xl object-cover" />
            )}

            <button
              onClick={() => {
                setRemovedMedia([...removedMedia, media.publicId]);

                setExistingMedia(existingMedia.filter((item) => item._id !== media._id));
              }}
              className="absolute top-2 right-2 h-8 w-8 rounded-full bg-red-600 text-white"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <input type="file" multiple accept="image/*,video/*" className="mt-4" onChange={handleFileUpload} />

      {previewFiles.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-4 font-semibold">New Media</h3>

          <div className="grid grid-cols-2 gap-3">
            {previewFiles.map((media, index) => (
              <div key={index} className="relative">
                {media.type === 'image' ? (
                  <img src={media.url} alt="" className="h-52 w-full rounded-xl object-cover" />
                ) : (
                  <video src={media.url} controls className="h-52 w-full rounded-xl object-cover" />
                )}

                <button
                  onClick={() => setPreviewFiles(previewFiles.filter((_, i) => i !== index))}
                  className="absolute top-2 right-2 h-8 w-8 rounded-full bg-red-600 text-white"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default EditMediaGrid;
