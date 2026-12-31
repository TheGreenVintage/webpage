import Image from "next/image";

type Size = "micro" | "small" | "medium" | "large" | "fullwidth";

type PictureProps = {
  picture: {
    url: string;
    alternativeText?: string;
    caption?: string;
  };
  size: Size | undefined | null;
};

const properties = {
  micro: {
    rowClass: "col-lg-8 offset-lg-2 col-md-12",
    imageStyle: { width: "25%", borderRadius: 10 },
    width: 300,
    height: 200,
    sizes: "25vw",
  },
  small: {
    rowClass: "col-lg-8 offset-lg-2 col-md-12",
    imageStyle: { width: "50%", borderRadius: 10 },
    width: 600,
    height: 400,
    sizes: "(max-width: 991px) 50vw, 430px",
  },
  medium: {
    rowClass: "col-lg-8 offset-lg-2 col-md-12",
    imageStyle: { width: "75%", borderRadius: 10 },
    width: 800,
    height: 600,
    sizes: "(max-width: 991px) 75vw, 640px",
  },
  large: {
    rowClass: "col-lg-8 offset-lg-2 col-md-12",
    imageStyle: { width: "100%", borderRadius: 10 },
    width: 800,
    height: 600,
    sizes: "(max-width: 991px) 100vw, 854px",
  },
  fullwidth: {
    rowClass: "col-12",
    imageStyle: { width: "100%" },
    width: 3200,
    height: 1800,
    sizes: "(max-width: 1320px) 100vw, 1320px",
  },
} as const;

export default function Picture({ picture, size }: PictureProps) {
  const { url: imageUrl, alternativeText, caption } = picture;
  const { rowClass, imageStyle, width, height, sizes } =
    properties[size ?? "medium"];

  return (
    <div className="row">
      <div className={rowClass}>
        <figure style={{ textAlign: "center" }}>
          <Image
            className="img-fluid"
            src={imageUrl}
            alt={alternativeText || ""}
            style={imageStyle}
            sizes={sizes}
            width={width}
            height={height}
          />
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      </div>
    </div>
  );
}
