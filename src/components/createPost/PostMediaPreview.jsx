
import { X } from "lucide-react";

export default function PostMediaPreview({
  selectedMedia,
  removeMedia,
  isSubmitting,
}) {
  const renderMedia = (media, className) =>
    media.type === "image" ? (
      <img
        src={media.preview}
        className={className}
        alt=""
      />
    ) : (
      <video
        src={media.preview}
        controls
        className={className}
      />
    );

  const removeButton = (index, size = "h-8 w-8") => (
    <button
      type="button"
      onClick={() => removeMedia(index)}
      disabled={isSubmitting}
      className={`absolute top-2 right-2 flex ${size} items-center justify-center rounded-full bg-black/60 text-white`}
    >
      <X size={size === "h-9 w-9" ? 18 : 16} />
    </button>
  );

  if (selectedMedia.length === 1) {
    return (
      <div className="mt-5">
        <div className="relative overflow-hidden rounded-2xl">
          {renderMedia(
            selectedMedia[0],
            "max-h-[520px] w-full object-cover",
          )}

          <button
            type="button"
            onClick={() => removeMedia(0)}
            disabled={isSubmitting}
            className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    );
  }

  if (selectedMedia.length === 2) {
    return (
      <div className="mt-5 grid grid-cols-2 gap-2">
        {selectedMedia.map((media, index) => (
          <div
            key={index}
            className="relative overflow-hidden rounded-xl"
          >
            {renderMedia(media, "h-72 w-full object-cover")}
            {removeButton(index)}
          </div>
        ))}
      </div>
    );
  }

  if (selectedMedia.length === 3) {
    return (
      <div className="mt-5 flex h-[420px] gap-2">
        <div className="relative w-1/2">
          {renderMedia(
            selectedMedia[0],
            "h-full w-full rounded-xl object-cover",
          )}
          {removeButton(0)}
        </div>

        <div className="flex w-1/2 flex-col gap-2">
          {[1, 2].map((index) => (
            <div key={index} className="relative h-1/2">
              {renderMedia(
                selectedMedia[index],
                "h-full w-full rounded-xl object-cover",
              )}
              {removeButton(index)}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (selectedMedia.length >= 4) {
    return (
      <div className="mt-5 grid grid-cols-2 gap-2">
        {selectedMedia.map((media, index) => (
          <div key={index} className="relative">
            {renderMedia(media, "h-56 w-full rounded-xl object-cover")}
            {removeButton(index)}
          </div>
        ))}
      </div>
    );
  }

  return null;
}
