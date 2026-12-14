import SlingButton from '../react-bits/SlingButton';

export interface FloatingScrollTopProps {
  onScrollTop: () => void;
}

/**
 * Always-floating Scroll-to-Top SlingButton anchored on the bottom-left,
 * matching the React Bits reference component and physics.
 */
export function FloatingScrollTop({ onScrollTop }: FloatingScrollTopProps) {
  return (
    <div className="fixed bottom-16 left-7 md:bottom-20 md:left-12 z-40">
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
      />
    </div>
  );
}
