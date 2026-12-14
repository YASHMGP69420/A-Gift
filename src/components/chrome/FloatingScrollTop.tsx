import { ArrowUp } from 'lucide-react';
import SlingButton from '../react-bits/SlingButton';

export interface FloatingScrollTopProps {
  onScrollTop: () => void;
}

/**
 * Always-floating editorial Scroll-to-Top SlingButton anchored on the bottom-left,
 * using the React Bits reference white pad and spring-recoil physics.
 */
export function FloatingScrollTop({ onScrollTop }: FloatingScrollTopProps) {
  return (
    <div className="fixed bottom-8 left-7 md:bottom-11 md:left-12 z-40">
      <SlingButton
        onSend={onScrollTop}
        ariaLabel="Scroll to top"
        padColor="#f5f5f5"
        iconColor="#18181b"
        accentColor="#f5f5f5"
        wellColor="#27272a"
        bandColor="#52525b"
        size={56}
        strokeWidth={3}
        armAt={48}
        maxPull={160}
        launchSpeed={2600}
        recoil={0.2}
        flight={120}
        particles={14}
        spread={60}
        axis="any"
        tapSends
      >
        <ArrowUp className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
      </SlingButton>
    </div>
  );
}
