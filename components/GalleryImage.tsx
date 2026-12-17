import Image, { type ImageProps } from "next/image";

export default function GalleryImage(props: ImageProps & { src: string }) {
  return (
    <a
      className="photo-open"
      href={props.src}
      aria-label={`Enlarge: ${props.alt}`}
    >
      <Image {...props} alt={props.alt} />
    </a>
  );
}
