import Card from "./ui/Card";

function RightSidebar() {
  return (
    <div className="space-y-4 flex flex-col items-center">

      <div className="w-full max-w-sm">
        <Card>
          Suggested Users
        </Card>
      </div>

      <div className="w-full max-w-sm">
        <Card>
          Trending Topics
        </Card>
      </div>

      <div className="w-full max-w-sm">
        <Card>
          Popular Services
        </Card>
      </div>

    </div>
  );
}

export default RightSidebar;