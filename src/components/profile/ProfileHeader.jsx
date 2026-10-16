import { MapPin, Settings, UserPlus, UserCheck, MessageCircle } from 'lucide-react';
import Avatar from '../Avatar';

function ProfileHeader({ profile, fullName, setShowProfilePicture, isOwnProfile, navigate, handleMessage, handleFollow, followLoading, isFollowing, id, followersCount, followingCount, locationLabel }) {
  return (
    <div className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-black">

            <div className="px-4 pt-5 pb-5">

              {/* Profile picture */}



              <div>

                <Avatar

                  src={profile.profilePicture}

                  alt={fullName}

                  size="xl"

                  onClick={() => {

                    if (profile.profilePicture) {

                      setShowProfilePicture(true);

                    }

                  }}

                  className="h-28 w-28 border-4 border-white md:h-32 md:w-32 dark:border-black"

                />

              </div>



              {/* Action button */}



              <div className="mt-3 flex flex-wrap justify-end gap-2">

                {isOwnProfile ? (

                  <button

                    onClick={() => navigate('/edit-profile')}

                    className="flex items-center gap-2 rounded-full border border-gray-300 px-5 py-2 font-semibold hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"

                  >

                    <Settings size={17} />

                    Edit Profile

                  </button>

                ) : (

                  <>

                    <button

                      onClick={handleMessage}

                      className="mr-2 flex items-center gap-2 rounded-full border border-gray-300 px-5 py-2 font-semibold hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"

                    >

                      <MessageCircle size={17} />

                      Message

                    </button>



                    <button

                      onClick={handleFollow}

                      disabled={followLoading}

                      className="flex items-center gap-2 rounded-full bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"

                    >

                      {isFollowing ? (

                        <>

                          <UserCheck size={17} />

                          Following

                        </>

                      ) : (

                        <>

                          <UserPlus size={17} />

                          Follow

                        </>

                      )}

                    </button>

                  </>

                )}

              </div>



              {/* Name */}



              <div className="mt-2">

                <h1 className="text-2xl font-bold">{fullName}</h1>



                {profile.role && <p className="mt-1 text-sm text-gray-500">{profile.role}</p>}

              </div>



              {/* Bio */}



              {profile.bio && <p className="mt-4 leading-relaxed break-words whitespace-pre-wrap">{profile.bio}</p>}



              {/* Location */}



              {locationLabel && (

                <div className="mt-4 flex items-center gap-1 text-sm text-gray-500">

                  <MapPin size={17} />



                  {locationLabel}

                </div>

              )}



              {/* Followers / Following */}



              <div className="mt-5 flex gap-6">

                <button onClick={() => navigate(`/profile/${id}/followers`)} className="text-left">

                  <span className="font-bold">{followersCount}</span> <span className="text-gray-500">Followers</span>

                </button>



                <button onClick={() => navigate(`/profile/${id}/following`)} className="text-left">

                  <span className="font-bold">{followingCount}</span> <span className="text-gray-500">Following</span>

                </button>

              </div>

            </div>

          </div>
  );
}

export default ProfileHeader;
