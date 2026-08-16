import { X, Search } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../lib/axios"

function LocationPickerModal({
  open,
  onClose,
  onSelect,
}) {
  const [search, setSearch] = useState("");  
  const [locations, setLocations] = useState([]);

  const [loading, setLoading] = useState(false);

 useEffect(() => {

    if (search.trim() === "") {

        setLocations([]);

        return;

    }

    const timer = setTimeout(async () => {

        try {

            setLoading(true);

            const res = await api.get(

                `/locations/search?q=${encodeURIComponent(search)}`

            );

            setLocations(res.data.data);

        }

        catch (error) {

            console.log(error);

        }

        finally {

            setLoading(false);

        }

    }, 300);

    return () => clearTimeout(timer);

}, [search]);

  if (!open) return null;

  return (

    <div
      className="
        fixed
        inset-0
        z-[10000]

        bg-black/40
        backdrop-blur-sm

        flex
        items-end

        lg:items-center
        justify-center

        p-0
        lg:p-6
      "
      onClick={onClose}
    >

      <div
        onClick={(e)=>e.stopPropagation()}
        className="
          w-full

          h-[92vh]

          lg:h-auto
          lg:max-w-[650px]

          rounded-t-3xl
          lg:rounded-3xl

          bg-white
          dark:bg-black

          border
          border-gray-200
          dark:border-gray-800
        "
      >

        {/* Header */}

            <div
    className="
        flex-1
        flex
        flex-col
        p-6
    "
    >

    {/* Search Bar */}

    <div
        className="
        flex
        items-center
        gap-3

        rounded-xl

        border
        border-gray-200
        dark:border-gray-700

        bg-white
        dark:bg-neutral-900

        px-4
        py-3
        "
    >

        <Search
        size={18}
        className="
            text-gray-400
        "
        />

        <input
        value={search}
        onChange={(e) =>
            setSearch(e.target.value)
        }
        placeholder="Search city, state or country..."
        className="
            flex-1

            bg-transparent

            outline-none

            placeholder:text-gray-400
            dark:placeholder:text-gray-500
        "
        />

    </div>


    {/* Empty State */}

    <div
  className="
    mt-5
  "
>


{loading && (

<p className="text-center text-gray-500">

Searching...

</p>

)}


{!loading && locations.length === 0 && search && (

<p
className="
text-center
text-gray-500
dark:text-gray-400
mt-10
"
>

No location found

</p>

)}


<div className=" mt-2

    max-h-80

    overflow-y-auto

    rounded-2xl

    border
    border-gray-200
    dark:border-gray-800

    divide-y
    divide-gray-200
    dark:divide-gray-800">


{locations.map((location, index)=>(

<button

key={`${location.type}-${location.countryCode}-${location.stateCode || location.name}-${index}`}

onClick={() => {

  onSelect(location);

  onClose();

}}

className="
w-full

flex
items-center
gap-3

text-left

rounded-xl

px-4
py-3

hover:bg-gray-100
dark:hover:bg-neutral-900

transition
"

>


<div>

📍

</div>


<div>

<p className="font-medium">

{location.name}

</p>


{location.type === "state" && (

<p
className="
text-sm
text-gray-500
dark:text-gray-400
"
>

{location.countryName}

</p>

)}


</div>


</button>


))}


</div>


</div>

        </div>

      </div>

    </div>

  );

}

export default LocationPickerModal;