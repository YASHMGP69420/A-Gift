import { playTaperExtinguishChime } from '../../services/birthdayAudio';

/** Two hanging jhumkas. They chime only when tapped. */
export function JhumkaStrings({ stirred }: { stirred: boolean }) {
  return (
    <>
      {(['left', 'right'] as const).map((side, i) => (
        <div key={side} className={`wish-string wish-string-${side} ${stirred ? 'is-stirred' : ''}`}>
          <span aria-hidden="true" />
          <button type="button" aria-label={`Chime the ${side} jhumka`} onClick={() => playTaperExtinguishChime(i * 2)}>
            <svg viewBox="0 0 40 68" aria-hidden="true">
              <circle cx="20" cy="6" r="5" />
              <path d="M20 11v7" stroke="#D8C79B" strokeWidth="1.5" />
              <path d="M20 17c12 0 16 13 18 27H2c2-14 6-27 18-27z" />
              <path d="M8 36h24" stroke="#7a5b2e" strokeWidth="1.5" />
              {[5, 12.5, 20, 27.5, 35].map((x) => (
                <g key={x}>
                  <path d={`M${x} 44v7`} stroke="#D8C79B" />
                  <circle cx={x} cy="54" r="3.2" />
                </g>
              ))}
            </svg>
          </button>
        </div>
      ))}
    </>
  );
}
