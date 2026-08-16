import { useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";

import api from "../lib/axios";
import Card from "./ui/Card";


const reportReasons = [
  {
    value: "scam_fraud",
    label: "Scam or fraud",
  },
  {
    value: "misleading",
    label: "Misleading or dishonest information",
  },
  {
    value: "fake_business",
    label: "Fake business/service",
  },
  {
    value: "spam",
    label: "Spam or irrelevant content",
  },
  {
    value: "inappropriate",
    label: "Inappropriate content",
  },
  {
    value: "harassment",
    label: "Harassment or abuse",
  },
  {
    value: "other",
    label: "Other",
  },
];


function ReportModal({
  isOpen,
  onClose,
  targetPost,
}) {


  const [reason, setReason] = useState("");

  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(false);



  if (!isOpen) return null;



  const handleSubmit = async () => {


    if (!reason) {

      toast.error("Please select a reason");

      return;

    }


    try {

      setLoading(true);


      await api.post("/reports", {

        targetPost,

        reason,

        description,

      });


      toast.success(
        "Report submitted successfully"
      );


      setReason("");

      setDescription("");

      onClose();


    } catch (error) {


      toast.error(
        error?.response?.data?.message ||
        "Failed to submit report"
      );


    } finally {

      setLoading(false);

    }

  };



  return (

    <div
      className="
        fixed
        inset-0
        z-[9999]
        bg-black/50
        flex
        items-center
        justify-center
        px-4
      "
    >


      <Card
        className="
        bg-white
          w-full
          max-w-md
          rounded-2xl
          p-5
          relative
        "
      >


        {/* Close */}

        <button

          onClick={onClose}

          className="
            absolute
            right-4
            top-4
          "

        >

          <X size={22}/>

        </button>



        <h2
          className="
            text-xl
            font-bold
            mb-4
          "
        >

          Report this post

        </h2>



        <p className="text-sm text-gray-500 mb-4">

          Why are you reporting this post?

        </p>




        <div className="space-y-3">


        {
          reportReasons.map((item)=>(

            <label

              key={item.value}

              className="
                flex
                items-center
                gap-3
                cursor-pointer
              "

            >

              <input

                type="radio"

                name="reportReason"

                value={item.value}

                checked={
                  reason === item.value
                }

                onChange={(e)=>
                  setReason(e.target.value)
                }

              />


              <span>

                {item.label}

              </span>


            </label>


          ))
        }


        </div>




        <textarea

          value={description}

          onChange={(e)=>
            setDescription(e.target.value)
          }

          placeholder="
          Optional explanation
          "

          className="
            mt-5
            w-full
            border
            rounded-xl
            p-3
            min-h-24
            outline-none
          "

        />




        <button

          onClick={handleSubmit}

          disabled={loading}

          className="
            mt-5
            w-full
            bg-red-600
            text-white
            py-3
            rounded-xl
            font-semibold
            disabled:opacity-50
          "

        >

          {
            loading
            ? "Submitting..."
            : "Submit Report"
          }


        </button>



      </Card>


    </div>

  );

}


export default ReportModal;