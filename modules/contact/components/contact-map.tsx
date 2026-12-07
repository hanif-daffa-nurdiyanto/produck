const ContactMap = ({ url, className = "" }: { url: string; className?: string }) => (
  <iframe title="Lokasi kami di Google Maps" src={url} loading="lazy" allowFullScreen
    referrerPolicy="strict-origin-when-cross-origin" className={`h-72 w-full border-0 ${className}`} />
);

export { ContactMap };
