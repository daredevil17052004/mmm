'use client';

interface LoaderProps {
  text?: string;
  className?: string;
}

export default function Loader({ text = "Loading", className = "" }: LoaderProps) {
  // Convert text to individual letters for animation
  const textLetters = text.split('').map((letter, index) => (
    <span 
      key={index}
      className="loader-letter"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {letter}
    </span>
  ));

  return (
    <div className={`loader ${className}`}>
      <div className="loader-wrapper">
        {textLetters}
        <div className="loader-circle"></div>
      </div>
    </div>
  );
}

