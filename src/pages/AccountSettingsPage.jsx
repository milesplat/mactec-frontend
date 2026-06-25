import { useNavigate } from "react-router-dom";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button"

function AccountSettingsPage() {

  const navigate = useNavigate();

  return (
    <Card className="max-w-3xl mx-auto px-4 py-6">

      <h1 className="text-3xl font-medium mb-8">
        Account Settings
      </h1>

      <div className="space-y-4">

        <Button
            onClick={() => navigate("/change-name")}
            className="w-full rounded-xl shadow p-4 text-left hover:bg-gray-50"
        >
            Change Name
        </Button>

        <Button
            onClick={() => navigate("/change-email")}
            className="w-full rounded-xl shadow p-4 text-left hover:bg-gray-50"
        >
            Change Email
        </Button>

        <Button
            onClick={() => navigate("/change-password")}
            className="w-full rounded-xl shadow p-4 text-left hover:bg-gray-50"
        >
            Change Password
        </Button>

    </div>

    </Card>
  );
}

export default AccountSettingsPage;