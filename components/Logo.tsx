type Props = {
  width?: number; // pixel width
  height?: number; // pixel height
  className?: string; // optional class from the parent
};

/** NIO mark. fill="currentColor" means it copies the parent's text colour. */
export default function Logo({ width = 28, height = 24, className }: Props) {
  return (
    <svg className={className} viewBox="0 0 40 34" width={width} height={height} fill="currentColor" aria-hidden="true">
      {/* the arch */}
      <path d="M3 22C3 11 11 3 20 3s17 8 17 19h-6.5C30.5 14.5 25.8 9.5 20 9.5S9.5 14.5 9.5 22H3Z" />
      {/* the slash */}
      <path d="M6 27.5 34 15.5l1.6 4.6L9 31.5l-3-4Z" />
    </svg>
  );
}
