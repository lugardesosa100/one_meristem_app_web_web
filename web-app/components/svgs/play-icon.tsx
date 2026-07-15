interface SvgProps {
  size?: number;
  color?: string;
  className?: string;
}

export function PlayIcon({ size = 8, color = "#16A34A", className }: SvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 8 8"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M1.33398 4.00013V2.81346C1.33398 1.34013 2.37732 0.736794 3.65398 1.47346L4.68398 2.06679L5.71398 2.66013C6.99065 3.39679 6.99065 4.60346 5.71398 5.34013L4.68398 5.93346L3.65398 6.52679C2.37732 7.26346 1.33398 6.66013 1.33398 5.18679V4.00013Z"
        stroke={color}
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
