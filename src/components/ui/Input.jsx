function Input({
  type = "text",
  placeholder = "",
  value,
  onChange,
  name,
}) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      name={name}
      className="
        w-full
        border
        border-gray-200
        rounded-md
        px-3
        py-2
        outline-none
        focus:ring-2
        focus:ring-red-500
      "
    />
  );
}

export default Input;