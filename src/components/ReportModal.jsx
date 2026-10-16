import { useState } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../lib/axios';
import Card from './ui/Card';

const reportReasons = [
  {
    value: 'scam_fraud',
    label: 'Scam or fraud',
  },
  {
    value: 'misleading',
    label: 'Misleading or dishonest information',
  },
  {
    value: 'fake_business',
    label: 'Fake business/service',
  },
  {
    value: 'spam',
    label: 'Spam or irrelevant content',
  },
  {
    value: 'inappropriate',
    label: 'Inappropriate content',
  },
  {
    value: 'harassment',
    label: 'Harassment or abuse',
  },
  {
    value: 'other',
    label: 'Other',
  },
];

function ReportModal({ isOpen, onClose, targetPost }) {
  const [reason, setReason] = useState('');

  const [description, setDescription] = useState('');

  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!reason) {
      toast.error('Please select a reason');

      return;
    }

    try {
      setLoading(true);

      await api.post('/reports', {
        targetPost,

        reason,

        description,
      });

      toast.success('Report submitted successfully');

      setReason('');

      setDescription('');

      onClose();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 px-4">
      <Card className="relative w-full max-w-md rounded-2xl bg-white p-5">
        {/* Close */}

        <button
          onClick={onClose}

          className="absolute top-4 right-4"
        >
          <X size={22} />
        </button>

        <h2 className="mb-4 text-xl font-bold">Report this post</h2>

        <p className="mb-4 text-sm text-gray-500">Why are you reporting this post?</p>

        <div className="space-y-3">
          {reportReasons.map((item) => (
            <label
              key={item.value}

              className="flex cursor-pointer items-center gap-3"
            >
              <input
                type="radio"

                name="reportReason"

                value={item.value}

                checked={reason === item.value}

                onChange={(e) => setReason(e.target.value)}
              />

              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <textarea
          value={description}

          onChange={(e) => setDescription(e.target.value)}

          placeholder="
          Optional explanation
          "

          className="mt-5 min-h-24 w-full rounded-xl border p-3 outline-none"
        />

        <button
          onClick={handleSubmit}

          disabled={loading}

          className="mt-5 w-full rounded-xl bg-red-600 py-3 font-semibold text-white disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'Submit Report'}
        </button>
      </Card>
    </div>
  );
}

export default ReportModal;
