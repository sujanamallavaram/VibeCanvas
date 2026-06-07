import ImageWidget from './ImageWidget';

export default function ImageLayer({ images, viewport, onMove }) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {images.map((img) => (
        <div key={img.id} className="pointer-events-auto">
          <ImageWidget image={img} viewport={viewport} onMove={onMove} />
        </div>
      ))}
    </div>
  );
}
