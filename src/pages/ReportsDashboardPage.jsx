
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import adminApi from "../api/adminApi";

const reasonLabels = {
  scam_fraud: "Scam / Fraud",
  misleading: "Misleading",
  fake_business: "Fake Business",
  spam: "Spam",
  inappropriate: "Inappropriate Content",
  harassment: "Harassment",
  other: "Other",
};

const getFullName = (user) => {
  if (!user) return "Unknown user";

  return [user.firstName, user.otherName, user.lastName]
    .filter(Boolean)
    .join(" ");
};

export default function ReportsDashboardPage() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const logout = useCallback(() => {
    localStorage.removeItem("mactecAdminToken");
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await adminApi.get("/reports");
      setReports(data.reports || []);
    } catch (err) {
      if ([401, 403].includes(err.response?.status)) {
        logout();
        return;
      }

      setError(
        err.response?.data?.message || "Failed to load reported posts.",
      );
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (!localStorage.getItem("mactecAdminToken")) {
      logout();
      return;
    }

    loadReports();
  }, [loadReports, logout]);

  const deletePost = async (postId) => {
    if (!postId) {
      window.alert("This report has no available post to delete.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this post? This action cannot be undone.",
    );

    if (!confirmed) return;

    setDeletingId(postId);
    setError("");

    try {
     await adminApi.delete(`/reports/post/${postId}`);

      setReports((currentReports) =>
        currentReports.filter(
          (report) => report.targetPost?._id !== postId,
        ),
      );
    } catch (err) {
      if ([401, 403].includes(err.response?.status)) {
        logout();
        return;
      }

      setError(
        err.response?.data?.message || "Failed to delete the post.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-4 py-4 sm:px-8">
        <h1 className="text-xl font-bold sm:text-2xl">
          Reported Posts
        </h1>

        <button
          onClick={logout}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-100"
        >
          Log out
        </button>
      </header>

      <section className="mx-auto max-w-4xl space-y-4 px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            {reports.length} report{reports.length === 1 ? "" : "s"}
          </p>

          <button
            onClick={loadReports}
            disabled={loading}
            className="rounded-lg border bg-white px-3 py-2 text-sm hover:bg-gray-100 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {error && (
          <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-10 text-center text-gray-500">
            Loading reports...
          </p>
        ) : reports.length === 0 ? (
          <div className="rounded-xl border bg-white px-4 py-12 text-center">
            <h2 className="font-semibold">No reported posts</h2>
            <p className="mt-2 text-sm text-gray-500">
              New reports will appear here.
            </p>
          </div>
        ) : (
          reports.map((report) => {
            const post = report.targetPost;
            const postId = post?._id;
            const author = post?.user;

            return (
              <article
                key={report._id}
                className="overflow-hidden rounded-xl border bg-white shadow-sm"
              >
                <div className="space-y-1 border-b px-4 py-3">
                  <p className="text-sm font-semibold text-red-700">
                    Reason: {reasonLabels[report.reason] || report.reason}
                  </p>

                  <p className="text-sm text-gray-600">
                    Reported by: {getFullName(report.reporter)}
                  </p>

                  {report.description && (
                    <p className="text-sm text-gray-700">
                      Details: {report.description}
                    </p>
                  )}

                  <p className="text-xs text-gray-400">
                    {report.createdAt
                      ? new Date(report.createdAt).toLocaleString()
                      : ""}
                  </p>
                </div>

                <div className="p-4">
                  {!post ? (
                    <p className="text-sm text-gray-500">
                      The reported post is no longer available.
                    </p>
                  ) : (
                    <>
                      <p className="mb-2 text-sm text-gray-500">
                        Post by {getFullName(author)}
                      </p>

                      {post.text && (
                        <p className="mb-3 whitespace-pre-wrap break-words">
                          {post.text}
                        </p>
                      )}

                      {post.media?.length > 0 && (
                        <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {post.media.map((media, index) =>
                            media.type === "video" ? (
                              <video
                                key={media.publicId || media.url || index}
                                src={media.url}
                                controls
                                className="max-h-80 w-full rounded-lg bg-black"
                              />
                            ) : (
                              <img
                                key={media.publicId || media.url || index}
                                src={media.url}
                                alt="Reported post media"
                                loading="lazy"
                                className="max-h-80 w-full rounded-lg object-contain"
                              />
                            ),
                          )}
                        </div>
                      )}

                      <p className="mb-4 text-xs text-gray-500">
                        {post.location?.name || "Location unavailable"}
                      </p>

                      <button
                        onClick={() => deletePost(postId)}
                        disabled={deletingId === postId}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {deletingId === postId ? "Deleting..." : "Delete Post"}
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })
        )}
      </section>
    </main>
  );
}
