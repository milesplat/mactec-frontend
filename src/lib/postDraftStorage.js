
const DB_NAME = "mactec-post-drafts";
const DB_VERSION = 1;
const STORE_NAME = "drafts";

function openDraftDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Browser draft storage is unavailable."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, {
          keyPath: "id",
        });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(
        request.error ||
          new Error("Could not open post draft storage.")
      );
    };

    request.onblocked = () => {
      reject(
        new Error("Post draft storage is blocked by another tab.")
      );
    };
  });
}

/**
 * Save or update a draft.
 *
 * Expected shape:
 * {
 *   id: "unique-draft-id",
 *   text: "Post text",
 *   postType: "general",
 *   location: { name: "...", countryCode: "...", stateCode: "..." },
 *   media: [{ id: "...", type: "image", file: File }]
 * }
 *
 * Keep the actual File objects in media so they can be
 * recovered after a page refresh.
 */
export async function savePostDraft(draft) {
  if (!draft?.id) {
    throw new Error("A unique draft ID is required.");
  }

  const database = await openDraftDatabase();

  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(
        STORE_NAME,
        "readwrite"
      );

      transaction.objectStore(STORE_NAME).put({
        ...draft,
        updatedAt: Date.now(),
      });

      transaction.oncomplete = () => resolve();

      transaction.onerror = () => {
        reject(
          transaction.error ||
            new Error("Could not save the post draft.")
        );
      };

      transaction.onabort = () => {
        reject(
          transaction.error ||
            new Error("Saving the post draft was interrupted.")
        );
      };
    });
  } finally {
    database.close();
  }
}

/**
 * Retrieve a draft by its ID.
 */
export async function getPostDraft(draftId) {
  const database = await openDraftDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(
        STORE_NAME,
        "readonly"
      );

      const request = transaction
        .objectStore(STORE_NAME)
        .get(draftId);

      request.onsuccess = () => {
        resolve(request.result || null);
      };

      request.onerror = () => {
        reject(
          request.error ||
            new Error("Could not retrieve the post draft.")
        );
      };
    });
  } finally {
    database.close();
  }
}

/**
 * Retrieve the most recently updated draft.
 */
export async function getLatestPostDraft() {
  const database = await openDraftDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(
        STORE_NAME,
        "readonly"
      );

      const request = transaction
        .objectStore(STORE_NAME)
        .getAll();

      request.onsuccess = () => {
        const drafts = request.result || [];

        drafts.sort(
          (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)
        );

        resolve(drafts[0] || null);
      };

      request.onerror = () => {
        reject(
          request.error ||
            new Error("Could not retrieve saved drafts.")
        );
      };
    });
  } finally {
    database.close();
  }
}

/**
 * Delete a draft after the post is successfully published
 * or when the user explicitly discards it.
 */
export async function deletePostDraft(draftId) {
  if (!draftId) return;

  const database = await openDraftDatabase();

  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(
        STORE_NAME,
        "readwrite"
      );

      transaction.objectStore(STORE_NAME).delete(draftId);

      transaction.oncomplete = () => resolve();

      transaction.onerror = () => {
        reject(
          transaction.error ||
            new Error("Could not delete the post draft.")
        );
      };

      transaction.onabort = () => {
        reject(
          transaction.error ||
            new Error("Deleting the post draft was interrupted.")
        );
      };
    });
  } finally {
    database.close();
  }
}
