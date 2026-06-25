function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex">

      {/* LEFT SIDE - Desktop only */}
      <div className="hidden md:flex w-1/2 text-red-700 items-center justify-center">
        <h1 className="text-[300px] font-bold">
          Mac
        </h1>
      </div>

      {/* RIGHT SIDE - Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center px-6">
        {children}
      </div>

    </div>
  );
}

export default AuthLayout;