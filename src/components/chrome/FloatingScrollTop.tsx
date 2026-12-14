import { ArrowUp } from 'lucide-react';
import SlingButton from '../react-bits/SlingButton';

export interface FloatingScrollTopProps {
  onScrollTop: () => void;
}

/**
 * Always-floating editorial Scroll-to-Top SlingButton anchored on the bottom-left,
 * styled to blend with the site's dark glass HUD and active dress-palette accent.
 */
export function FloatingScrollTop({ onScrollTop }: FloatingScrollTopProps) {
  return (
    <div className="fixed bottom-5 left-5 md:bottom-7 md:left-7 z-40">
      <SlingButton
        onSend={onScrollTop}
        ariaLabel="Scroll to top"
        padColor="rgba(16, 16, 20, 0.78)"
        iconColor="#eceae4"
        accentColor="var(--accent-primary)"
        wellColor="rgba(255, 255, 255, 0.07)"
        bandColor="rgba(255, 255, 255, 0.3)"
        size={48}
        strokeWidth={2.5}
        armAt={40}
        maxPull={130}
        launchSpeed={2400}
        recoil={0.22}
        flight={105}
        particles={14}
        spread={64}
        axis="any"
        tapSends
      >
        <ArrowUp className="h-4 w-4" aria-hidden="true" />
      </SlingButton>
    </div>
  );
}
