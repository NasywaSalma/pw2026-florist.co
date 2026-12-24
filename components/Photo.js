import Image from "next/image";

export default function Photo({ src, alt = "", ...props }) {
  return (
    <Image
      src={src}
      alt={alt}
      unoptimized={String(src).startsWith("data:")}
      {...props}
    />
  );
}
