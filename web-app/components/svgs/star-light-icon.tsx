interface SvgProps {
  size?: number;
  color?: string;
  className?: string;
}

export function StarLightIcon({ size = 80, color = "white", className }: SvgProps) {
  const height = size * (74 / 80);
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 80 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M40 0C40 0 42.207 19.0548 50.8036 27.0066C59.4003 34.9585 80 37 80 37C80 37 59.4003 39.0415 50.8036 46.9934C42.207 54.9452 40 74 40 74C40 74 37.793 54.9452 29.1964 46.9934C20.5997 39.0415 0 37 0 37C0 37 20.5997 34.9585 29.1964 27.0066C37.793 19.0548 40 0 40 0Z"
        fill={color}
        fillOpacity={0.25}
      />
    </svg>
  );
}
