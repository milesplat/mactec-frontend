import { useState } from "react";
import Card from "../../components/ui/Card";

function PostComposer() {
  const [postType, setPostType] = useState("general");

  const postTypes = [
    "general",
    "business",
    "rentals",
    "services",
    "events",
  ];

  return (
    <Card className="bg-white border-b p-4 space-y-3">

      {/* TEXT INPUT */}
      <textarea
        className="w-full border rounded-md p-2"
        placeholder="What's on your mind?"
      />

      {/* POST TYPES (ADD-ON ONLY) */}
      <div className="flex flex-wrap gap-2 text-sm">

        {postTypes.map((type) => (
          <button
            key={type}
            onClick={() => setPostType(type)}
            className={`px-3 py-1 rounded-full border ${
              postType === type
                ? "bg-red-600 text-white border-red-600"
                : "text-gray-600"
            }`}
          >
            {type}
          </button>
        ))}

      </div>

      {/* POST BUTTON */}
      <button className="w-full bg-red-600 text-white py-2 rounded-md">
        Post
      </button>

    </Card>
  );
}

export default PostComposer;