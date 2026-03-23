interface SvgProps {
  size?: number;
  color?: string;
  className?: string;
}

export function RegistrarIcon({ size = 19, color = "currentColor", className }: SvgProps) {
  const height = size * (24 / 19);
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 19 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M11.3438 6.42188V2.10938C11.3438 0.944391 10.3994 0 9.23438 0H0V24H18.4688V8.53125C18.4688 7.36627 17.5244 6.42188 16.3594 6.42188H11.3438ZM11.7891 20.4844H3.51562V19.0781H11.7891V20.4844ZM14.9531 17.6719H3.51562V16.2656H14.9531V17.6719ZM14.9531 14.8594H3.51562V13.4531H14.9531V14.8594ZM14.9531 12.0469H3.51562V10.6406H14.9531V12.0469Z"
        fill={color}
      />
      <path
        d="M15.6038 5.01558L12.75 2.44336V5.01558H15.6038Z"
        fill={color}
      />
    </svg>
  );
}
