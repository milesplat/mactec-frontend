function Card({ children, className = "" }) {
  return (
    <div
      className={`
        overflow-hidden
        p-4

        bg-white dark:bg-black
        text-black dark:text-white
        border-gray-200 dark:border-gray-800

        ${className}
      `}
    >
      {children}
    </div>
  );
}

export default Card;