const ProfileSkeleton = () => {

    return (

      <div className="mx-auto w-full max-w-5xl min-w-0 animate-pulse overflow-x-hidden">

        {/* Mobile header */}

        <div className="flex h-12 items-center px-4 md:hidden">

          <div className="h-9 w-9 rounded-full bg-gray-200 dark:bg-neutral-800" />

        </div>



        {/* Profile header */}

        <div className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-black">

          <div className="px-4 pt-5 pb-5">

            <div className="h-28 w-28 rounded-full bg-gray-200 md:h-32 md:w-32 dark:bg-neutral-800" />



            <div className="mt-4 flex justify-end">

              <div className="h-10 w-32 rounded-full bg-gray-200 dark:bg-neutral-800" />

            </div>



            <div className="mt-3 h-7 w-48 rounded bg-gray-200 dark:bg-neutral-800" />



            <div className="mt-2 h-4 w-24 rounded bg-gray-200 dark:bg-neutral-800" />



            <div className="mt-4 h-4 w-3/4 rounded bg-gray-200 dark:bg-neutral-800" />



            <div className="mt-4 h-4 w-40 rounded bg-gray-200 dark:bg-neutral-800" />



            <div className="mt-5 h-5 w-56 rounded bg-gray-200 dark:bg-neutral-800" />

          </div>

        </div>



        {/* Posts header */}

        <div className="border-b border-gray-200 px-4 py-4 dark:border-gray-800">

          <div className="h-6 w-20 rounded bg-gray-200 dark:bg-neutral-800" />

        </div>



        {/* Posts skeleton */}

        {[1, 2].map((item) => (

          <div key={item} className="border-b border-gray-200 px-4 py-4 dark:border-gray-800">

            <div className="mb-3 flex items-center gap-3">

              <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-neutral-800" />



              <div className="flex-1">

                <div className="mb-2 h-3 w-32 rounded bg-gray-200 dark:bg-neutral-800" />

                <div className="h-2 w-20 rounded bg-gray-200 dark:bg-neutral-800" />

              </div>

            </div>



            <div className="mb-3 h-3 w-3/4 rounded bg-gray-200 dark:bg-neutral-800" />



            <div className="h-64 w-full rounded-xl bg-gray-200 dark:bg-neutral-800" />

          </div>

        ))}

      </div>

    );

  };

export default ProfileSkeleton;
