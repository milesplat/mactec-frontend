import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Swiper, SwiperSlide } from "swiper/react";
import { Keyboard } from "swiper/modules";

import "swiper/css";


function MediaViewer({
  isOpen,
  onClose,
  media = [],
  startIndex = 0,
}) {

  const videoRefs = useRef([]);


  useEffect(() => {

    if (isOpen) {
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.body.style.overflow = "auto";
    };

  }, [isOpen]);



  const pauseAllVideos = () => {

    videoRefs.current.forEach((video)=>{

      if(video){
        video.pause();
      }

    });

  };



  const handleSlideChange = (swiper)=>{

    pauseAllVideos();


    const currentVideo =
      videoRefs.current[swiper.activeIndex];


    if(currentVideo){

      currentVideo.currentTime = 0;

      currentVideo.play()
      .catch(()=>{});

    }

  };



  return (

    <AnimatePresence>

    {
      isOpen && (

      <motion.div

        initial={{
          opacity:0
        }}

        animate={{
          opacity:1
        }}

        exit={{
          opacity:0
        }}

        className="
          fixed
          inset-0
          z-[9999]
          bg-black/95
          flex
          items-center
          justify-center
        "

      >


        {/* Close */}

        <button

          onClick={onClose}

          className="
            absolute
            top-5
            right-5
            z-50
            h-12
            w-12
            rounded-full
            bg-white/20
            backdrop-blur
            flex
            items-center
            justify-center
            text-white
          "

        >

          <X size={28}/>

        </button>




        {/* Counter */}

        {
          media.length > 1 && (

          <div
            className="
              absolute
              bottom-6
              left-1/2
              -translate-x-1/2
              z-50
              text-white
              bg-black/40
              px-4
              py-2
              rounded-full
              text-sm
            "
          >

          {startIndex + 1} / {media.length}

          </div>

          )
        }




        <Swiper

          modules={[
            Keyboard
          ]}

          initialSlide={startIndex}

          keyboard={{
            enabled:true
          }}

          onSlideChange={handleSlideChange}

          className="
            w-full
            h-full
          "

        >


        {
          media.map((item,index)=>(

          <SwiperSlide

            key={index}

            className="
                !flex
                !items-center
                !justify-center
                !w-full
                !h-full
                "

          >

          <motion.div

            initial={{
              scale:0.85
            }}

            animate={{
              scale:1
            }}

            className="
              w-full
              h-full
              flex
              items-center
              justify-center
            "

          >


          {
            item.type === "image" ? (

              <img

                src={item.url}

                alt="media"

                 className="
                    w-full
                    h-full
                    object-contain
                    "
              />

            ) : (


              <video

                ref={(element)=>{

                  videoRefs.current[index]=element;

                }}

                src={item.url}

                controls

                autoPlay={
                  index === startIndex
                }

                playsInline

                className="
                    w-full
                    h-full
                    object-contain
                    "

              />

            )
          }



          </motion.div>


          </SwiperSlide>


          ))
        }


        </Swiper>



      </motion.div>

      )
    }


    </AnimatePresence>

  );

}


export default MediaViewer;