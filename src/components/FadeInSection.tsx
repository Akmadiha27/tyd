
import React, { useRef, useState, useEffect } from "react";

interface FadeInSectionProps {
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
}

const FadeInSection: React.FC<FadeInSectionProps> = ({
  children,
  className = "",
  as: Tag = "section",
  delay = 0,
  direction = 'up',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new window.IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const getAnimationClasses = () => {
    const base = "transition-all duration-1000 ease-out";
    if (isVisible) {
      return `${base} opacity-100 translate-x-0 translate-y-0`;
    }
    
    switch (direction) {
      case 'left':
        return `${base} opacity-0 -translate-x-16`;
      case 'right':
        return `${base} opacity-0 translate-x-16`;
      case 'down':
        return `${base} opacity-0 -translate-y-16`;
      case 'up':
      default:
        return `${base} opacity-0 translate-y-16`;
    }
  };

  return (
    <Tag
      ref={ref}
      className={`${getAnimationClasses()} ${className}`}
      style={{
        transitionDelay: `${delay}s`,
      }}
    >
      {children}
    </Tag>
  );
};

export default FadeInSection;

