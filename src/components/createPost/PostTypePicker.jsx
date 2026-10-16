
import { ChevronDown, Check } from "lucide-react";

const POST_TYPES = [
  { value: "general", label: "General" },
  { value: "business", label: "Business" },
  { value: "service", label: "Service" },
  { value: "rental", label: "Rental" },
  { value: "event", label: "Event" },
];

export default function PostTypePicker({
  postType,
  setPostType,
  showPostTypes,
  setShowPostTypes,
  isSubmitting,
}) {
  return (
    <div className="mt-6">
      <p className="mb-2 text-sm font-medium">Post Type</p>

      <button
        type="button"
        onClick={() => setShowPostTypes((prev) => !prev)}
        disabled={isSubmitting}
        className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 transition dark:border-gray-700 dark:bg-neutral-900"
      >
        <span className="capitalize">
          {POST_TYPES.find((item) => item.value === postType)?.label}
        </span>

        <ChevronDown
          size={18}
          className={`transition-transform ${showPostTypes ? "rotate-180" : ""}`}
        />
      </button>

      {showPostTypes && (
        <div className="mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-neutral-900">
          {POST_TYPES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setPostType(item.value);
                setShowPostTypes(false);
              }}
              className="flex w-full items-center justify-between px-4 py-3 transition hover:bg-gray-100 dark:hover:bg-neutral-800"
            >
              <span>{item.label}</span>

              {postType === item.value && (
                <Check size={18} className="text-red-600" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
