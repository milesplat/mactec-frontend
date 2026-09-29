import { ImagePlus, Send, X } from 'lucide-react';

function MessageComposer({
  text,
  selectedMedia,
  mediaPreview,
  mediaUploading,
  mediaUploadProgress,
  sending,
  mediaInputRef,
  onSubmit,
  onTyping,
  onMediaClick,
  onMediaChange,
  onRemoveMedia,
}) {
  return (
    <form onSubmit={onSubmit} className="shrink-0 border-t border-gray-200 bg-white p-2 dark:border-gray-800 dark:bg-black">
      {selectedMedia && mediaPreview && (
        <div className="mx-auto mb-2 flex w-full max-w-3xl items-center gap-2">
          <div className="relative h-16 w-16 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
            {selectedMedia.type === 'image' ? (
              <img src={mediaPreview} alt="Selected media" className="h-full w-full object-cover" />
            ) : (
              <video src={mediaPreview} className="h-full w-full object-cover" />
            )}
            <button type="button" onClick={onRemoveMedia} disabled={sending} className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white">
              <X size={12} />
            </button>
          </div>
          {mediaUploading && (
            <div className="flex-1">
              <p className="text-xs text-gray-500">Uploading media... {mediaUploadProgress}%</p>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                <div className="h-full bg-red-600 transition-all" style={{ width: `${mediaUploadProgress}%` }} />
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mx-auto flex w-full max-w-3xl items-center gap-2">
        <button type="button" onClick={onMediaClick} disabled={sending || mediaUploading} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-300 dark:hover:bg-gray-900">
          <ImagePlus size={21} />
        </button>
        <input ref={mediaInputRef} hidden type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/x-msvideo" onChange={onMediaChange} />
        <input type="text" value={text} onChange={onTyping} placeholder="Write a message..." className="min-w-0 flex-1 rounded-full border border-gray-300 bg-white px-4 py-3 outline-none focus:border-red-600 dark:border-gray-700 dark:bg-gray-900" />
        <button type="submit" disabled={sending || mediaUploading || (!text.trim() && !selectedMedia)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-600 text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50">
          <Send size={19} />
        </button>
      </div>
    </form>
  );
}

export default MessageComposer;
