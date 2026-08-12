export default function BloomworksLogo({ size = 32, showText = true, className = '' }) {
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