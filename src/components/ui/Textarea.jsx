function Textarea({
  placeholder = "",
  value,
  onChange,
  name,
  rows = 4,
}) {
  return (
    <textarea
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      name={name}
      rows={rows}
      className="
        w-full
        rounded-md
        border
        px-3
        py-2
        outline-none

        bg-white dark:bg-black
        text-black dark:text-white

        border-gray-200 dark:border-gray-800

        focus:ring-2
        focus:ring-red-500
      "
    />
  );
}

export default Textarea;