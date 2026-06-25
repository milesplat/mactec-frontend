function Button({
    children,
    type = "button",
    onClick,
    disabled = false,
    className = "",
}) {
  return (
    <button
     type={type}
     onClick={onClick}
     disabled={disabled}
     className={`px-4 py-4 rounded-3xl font-medium transition bg-red-600 text-white hover:bg-red-700
        disabled:opacity-50 disabled:cursor-not-allowed ${className}
        `}
    >
        {children}
    </button>
  )
}

export default Button