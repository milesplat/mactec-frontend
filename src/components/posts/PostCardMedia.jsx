import { Volume2, VolumeX } from 'lucide-react';

function PostCardMedia({
  post,
  mediaCount,
  compactMedia,
  feedVideoRefs,
  openMediaViewer,
  isFeedMuted,
  toggleVideoMute,
}) {
  return (
    <>
      {mediaCount > 0 && (
        <div className="mt-4">
          {/* ONE IMAGE */}

          {mediaCount === 1 && (
            <div className="relative w-full">
              {post.media[0].type === 'image' ? (
                <img
                  src={post.media[0].url}

                  alt=""

                  onClick={(e) => {
                    e.stopPropagation();

                    openMediaViewer(0);
                  }}

                  className={`${compactMedia ? 'h-[300px] md:h-[360px]' : 'h-[560px] md:h-[660px]'} w-full cursor-pointer object-cover`}
                />
              ) : (
                <>
                  <video
                    ref={(element) => {
                      feedVideoRefs.current[0] = element;
                    }}

                    src={post.media[0].url}

                    muted={isFeedMuted}

                    playsInline

                    onClick={(e) => {
                      e.stopPropagation();

                      e.preventDefault();

                      openMediaViewer(0);
                    }}

                    className={`${compactMedia ? 'h-[300px] md:h-[360px]' : 'h-[560px] md:h-[660px]'} w-full cursor-pointer object-cover`}
                  />

                  <button
                    type="button"

                    onClick={(e) => {
                      e.stopPropagation();

                      toggleVideoMute();
                    }}

                    className="absolute right-3 bottom-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    {isFeedMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </button>
                </>
              )}
            </div>
          )}

          {/* TWO IMAGES */}

          {mediaCount === 2 && (
            <div className="grid grid-cols-2 gap-1">
              {post.media.map((media, index) => (
                <div key={index} className={`relative ${compactMedia ? 'h-[180px] md:h-[220px]' : 'h-[300px]'}`}>
                  {media.type === 'image' ? (
                    <img
                      src={media.url}

                      onClick={(e) => {
                        e.stopPropagation();

                        openMediaViewer(index);
                      }}

                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <video
                        ref={(element) => {
                          feedVideoRefs.current[index] = element;
                        }}

                        src={media.url}

                        muted={isFeedMuted}

                        playsInline

                        onClick={(e) => {
                          e.stopPropagation();

                          openMediaViewer(index);
                        }}

                        className="h-full w-full cursor-pointer object-cover"
                      />

                      <button
                        type="button"

                        onClick={(e) => {
                          e.stopPropagation();

                          toggleVideoMute();
                        }}

                        className="absolute right-2 bottom-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                      >
                        {isFeedMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* THREE IMAGES */}

          {mediaCount === 3 && (
            <div className={`mb-4 flex gap-1 ${compactMedia ? 'h-[220px] lg:h-[300px]' : 'h-[300px] lg:h-[500px]'}`}>
              {/* Left large image */}

              <div className="relative h-full w-1/2">
                {post.media[0].type === 'image' ? (
                  <img
                    src={post.media[0].url}

                    onClick={(e) => {
                      e.stopPropagation();

                      openMediaViewer(0);
                    }}

                    className="h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <video
                      ref={(element) => {
                        feedVideoRefs.current[0] = element;
                      }}

                      src={post.media[0].url}

                      muted={isFeedMuted}

                      playsInline

                      onClick={(e) => {
                        e.stopPropagation();

                        openMediaViewer(0);
                      }}

                      className="h-full w-full cursor-pointer object-cover"
                    />

                    <button
                      type="button"

                      onClick={(e) => {
                        e.stopPropagation();

                        toggleVideoMute();
                      }}

                      className="absolute right-2 bottom-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                    >
                      {isFeedMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    </button>
                  </>
                )}
              </div>

              {/* Right stacked images */}

              <div className="flex w-1/2 flex-col gap-1 overflow-hidden">
                {[1, 2].map((i) => (
                  <div key={i} className="relative h-1/2">
                    {post.media[i].type === 'image' ? (
                      <img
                        src={post.media[i].url}

                        onClick={(e) => {
                          e.stopPropagation();

                          openMediaViewer(i);
                        }}

                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <>
                        <video
                          ref={(element) => {
                            feedVideoRefs.current[i] = element;
                          }}

                          src={post.media[i].url}

                          muted={isFeedMuted}

                          playsInline

                          onClick={(e) => {
                            e.stopPropagation();

                            openMediaViewer(i);
                          }}

                          className="h-full w-full cursor-pointer object-cover"
                        />

                        <button
                          type="button"

                          onClick={(e) => {
                            e.stopPropagation();

                            toggleVideoMute();
                          }}

                          className="absolute right-2 bottom-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                        >
                          {isFeedMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FOUR OR MORE */}

          {mediaCount >= 4 && (
            <div className="grid grid-cols-2 gap-1">
              {post.media.slice(0, 4).map((media, index) => (
                <div key={index} className={`relative ${compactMedia ? 'h-40 md:h-52' : 'h-80'}`}>
                  {media.type === 'image' ? (
                    <img
                      src={media.url}

                      onClick={(e) => {
                        e.stopPropagation();

                        openMediaViewer(index);
                      }}

                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <video
                        ref={(element) => {
                          feedVideoRefs.current[index] = element;
                        }}

                        src={media.url}

                        muted={isFeedMuted}

                        playsInline

                        onClick={(e) => {
                          e.stopPropagation();

                          openMediaViewer(index);
                        }}

                        className="h-full w-full cursor-pointer object-cover"
                      />

                      <button
                        type="button"

                        onClick={(e) => {
                          e.stopPropagation();

                          toggleVideoMute();
                        }}

                        className="absolute right-2 bottom-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                      >
                        {isFeedMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                      </button>
                    </>
                  )}

                  {index === 3 && mediaCount > 4 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                      <span className="text-3xl font-bold text-white">+{mediaCount - 4}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default PostCardMedia;
