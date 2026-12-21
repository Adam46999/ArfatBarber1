import { useEffect, useRef, useState } from "react";
import { ImagePlus, Images, Play } from "lucide-react";

export default function BarberStoryButton({
  stories = [],
  loadImage,
  onClick
}) {
  const latest = stories[stories.length - 1] || null;
  const active = Boolean(latest);
  const video = latest?.mediaType === "video";

  const [thumbnail, setThumbnail] = useState(null);
  const loader = useRef(loadImage);
  loader.current = loadImage;

  const generation = latest?.generation || latest?.id;

  useEffect(() => {
    if (!latest || video || typeof loader.current !== "function") {
      return;
    }

    let valid = true;

    Promise.resolve()
      .then(() => valid ? loader.current(latest) : null)
      .then(url => {
        if (
          valid &&
          typeof url === "string" &&
          /^(data:image\/|blob:)/.test(url)
        ) {
          setThumbnail({ generation, url });
        }
      })
      .catch(() => {});

    return () => {
      valid = false;
    };
  }, [generation, video]);

  const image = active && !video &&
    thumbnail?.generation === generation
      ? thumbnail.url
      : null;

  return (
    <button
      type="button"
      className="barber-story-button"
      data-active={active ? "true" : "false"}
      aria-label={active ? "إدارة الستوري" : "إضافة ستوري"}
      title={active ? "إدارة الستوري" : "إضافة ستوري"}
      onClick={onClick}
      data-no-page-swipe
    >
      <span className="barber-story-button-media" aria-hidden="true">
        {image ? (
          <img
            src={image}
            alt=""
            draggable={false}
            onError={() => {
              setThumbnail(current =>
                current?.generation === generation
                  ? null : current
              );
            }}
          />
        ) : video ? (
          <Play size={19} fill="currentColor" strokeWidth={1.8}/>
        ) : active ? (
          <Images size={20} strokeWidth={1.8}/>
        ) : (
          <ImagePlus size={21} strokeWidth={1.9}/>
        )}
      </span>
    </button>
  );
}