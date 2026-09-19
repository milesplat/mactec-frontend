import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/axios';
import useAuthStore from '../store/useAuthStore';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

function ChangeNamePage() {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const setUser = useAuthStore((state) => state.setUser);

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [otherName, setOtherName] = useState(user?.otherName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!firstName.trim() || !lastName.trim()) {
      return toast.error('First name and last name are required');
    }

    try {
      setLoading(true);

      const res = await api.put('/auth/change-name', {
        firstName,
        otherName,
        lastName,
      });

      setUser(res.data.user);

      toast.success('Name updated successfully');

      navigate('/account-settings');
    } catch (error) {
      console.log(error);

      toast.error(error?.response?.data?.message || 'Failed to update name');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-8 text-3xl font-bold">Change Name</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          type="text"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          placeholder="First Name"
          className="w-full rounded-xl bg-white p-4 shadow outline-none"
        />

        <Input
          type="text"
          value={otherName}
          onChange={(e) => setOtherName(e.target.value)}
          placeholder="Other Name (Optional)"
          className="w-full rounded-xl bg-white p-4 shadow outline-none"
        />

        <Input
          type="text"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          placeholder="Last Name"
          className="w-full rounded-xl bg-white p-4 shadow outline-none"
        />

        <Button
          disabled={loading}
          className="flex w-full justify-center rounded-3xl bg-red-600 p-4 font-bold text-white"
        >
          {loading ? (
            <div className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
          ) : (
            'Save'
          )}
        </Button>
      </form>
    </Card>
  );
}

export default ChangeNamePage;
