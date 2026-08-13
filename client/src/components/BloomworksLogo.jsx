// `showText` a ete retire : le composant ne rend qu'une image, la prop n'a
// jamais eu d'effet et laissait croire a un mode d'affichage alternatif.
export default function BloomworksLogo({ size = 32, className = '' }) {
  return (
    <img
      src="/bloomworks-logo.png"
      alt="Bloomworks"
      className={`block ${className}`}
      style={{
        height: size,
        width: 'auto',
        maxHeight: '100%',
        objectFit: 'contain',
      }}
    />
  );
}