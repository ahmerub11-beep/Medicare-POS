function Button({
  children,
  variant = "primary",
  size,
  type = "button",
  className = "",
  style,
  disabled = false,
  ...props
}) {
  const sizeClass = size ? `btn-${size}` : "";

  return (
    <button
      type={type}
      className={`btn btn-${variant} ${sizeClass} ${className}`.trim()}
      style={style}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
