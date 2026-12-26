interface BlueprintSvgProps {
  slug: string;
}

export function BlueprintSvg({ slug }: BlueprintSvgProps) {
  switch (slug) {
    case 'ak-74':
      return (
        <svg viewBox="0 0 280 96" className="w-full h-24" role="img" aria-label="AK-74 texnik sxemasi">
          <g stroke="#60A5FA" strokeWidth="1.8" fill="rgba(59,130,246,0.12)">
            <rect x="65" y="34" width="108" height="18" rx="3" />
            <line x1="173" y1="40" x2="256" y2="40" stroke="#E8C56E" strokeWidth="3" />
            <line x1="173" y1="45" x2="215" y2="45" stroke="#65A377" strokeWidth="1.5" />
            <rect x="242" y="34.5" width="19" height="11" rx="2" fill="rgba(232,197,110,0.22)" />
            <path d="M65 36 L22 44 L20 63 L65 50 Z" fill="rgba(74,124,89,0.28)" />
            <path d="M108 52 L119 82 L135 79 L124 52 Z" fill="rgba(212,168,67,0.24)" />
            <path d="M84 52 L79 74 L90 75 L96 52 Z" />
            <line x1="210" y1="29" x2="210" y2="40" stroke="#E8C56E" />
            <line x1="175" y1="29" x2="210" y2="29" stroke="#65A377" />
            <circle cx="152" cy="43" r="2.2" fill="#E8C56E" stroke="none" />
          </g>
          <text x="12" y="90" fill="#94A3B8" fontSize="9" fontFamily="'IBM Plex Mono', monospace">
            5,45×39 mm · 30 patron · ~900 m/s
          </text>
        </svg>
      );
    case 'pkm':
      return (
        <svg viewBox="0 0 280 96" className="w-full h-24" role="img" aria-label="PKM texnik sxemasi">
          <g stroke="#65A377" strokeWidth="1.8" fill="rgba(74,124,89,0.16)">
            <rect x="74" y="34" width="106" height="20" rx="3" />
            <line x1="180" y1="41" x2="262" y2="41" stroke="#E8C56E" strokeWidth="3.2" />
            <line x1="180" y1="47" x2="225" y2="47" stroke="#60A5FA" strokeWidth="1.5" />
            <path d="M74 36 L22 48 L22 66 L74 52 Z" />
            <rect x="116" y="54" width="40" height="22" rx="3" fill="rgba(212,168,67,0.22)" />
            <line x1="226" y1="44" x2="208" y2="80" stroke="#60A5FA" />
            <line x1="226" y1="44" x2="244" y2="80" stroke="#60A5FA" />
            <line x1="94" y1="54" x2="88" y2="74" />
          </g>
          <text x="12" y="90" fill="#94A3B8" fontSize="9" fontFamily="'IBM Plex Mono', monospace">
            7,62×54R · 7,5 kg (oʻqsiz) · 1500 m
          </text>
        </svg>
      );
    case 'svd':
      return (
        <svg viewBox="0 0 280 96" className="w-full h-24" role="img" aria-label="SVD texnik sxemasi">
          <g stroke="#E8C56E" strokeWidth="1.8" fill="rgba(212,168,67,0.12)">
            <rect x="70" y="40" width="96" height="14" rx="2" />
            <line x1="166" y1="46" x2="266" y2="46" strokeWidth="2.6" />
            <rect x="92" y="19" width="54" height="13" rx="4" fill="rgba(96,165,250,0.22)" stroke="#60A5FA" />
            <line x1="106" y1="32" x2="106" y2="40" />
            <line x1="132" y1="32" x2="132" y2="40" />
            <path d="M70 42 L18 52 L18 68 L70 54 Z" fill="rgba(74,124,89,0.22)" />
            <rect x="118" y="54" width="18" height="22" rx="2" />
            <line x1="254" y1="38" x2="254" y2="46" stroke="#65A377" />
          </g>
          <text x="12" y="90" fill="#94A3B8" fontSize="9" fontFamily="'IBM Plex Mono', monospace">
            7,62×54R · PSO-1 (4×) · 1300 m
          </text>
        </svg>
      );
    case 'granatalar':
      return (
        <svg viewBox="0 0 280 96" className="w-full h-24" role="img" aria-label="Granatalar texnik sxemasi">
          <g>
            <ellipse cx="62" cy="50" rx="18" ry="21" fill="rgba(74,124,89,0.28)" stroke="#65A377" strokeWidth="1.8" />
            <rect x="57" y="18" width="10" height="12" fill="#E8C56E" rx="1" />
            <text x="45" y="88" fill="#A7F3D0" fontSize="9" fontFamily="'IBM Plex Mono', monospace">
              RGD-5
            </text>
          </g>
          <g>
            <ellipse
              cx="140"
              cy="50"
              rx="17"
              ry="22"
              fill="rgba(239,68,68,0.18)"
              stroke="#FCA5A5"
              strokeWidth="1.8"
              strokeDasharray="4 3"
            />
            <rect x="135" y="17" width="10" height="12" fill="#E8C56E" rx="1" />
            <text x="131" y="88" fill="#FCA5A5" fontSize="9" fontFamily="'IBM Plex Mono', monospace">
              F-1
            </text>
          </g>
          <g>
            <rect x="204" y="32" width="32" height="38" rx="4" fill="rgba(96,165,250,0.22)" stroke="#60A5FA" strokeWidth="1.8" />
            <rect x="215" y="20" width="10" height="12" fill="#E8C56E" rx="1" />
            <text x="204" y="88" fill="#BFDBFE" fontSize="9" fontFamily="'IBM Plex Mono', monospace">
              RG-42
            </text>
          </g>
        </svg>
      );
    case 'okop':
      return (
        <svg viewBox="0 0 280 96" className="w-full h-24" role="img" aria-label="Okop profili sxemasi">
          <line x1="8" y1="28" x2="272" y2="28" stroke="#65A377" strokeWidth="2" />
          <rect x="20" y="28" width="60" height="15" fill="rgba(212,168,67,0.22)" stroke="#E8C56E" />
          <text x="18" y="60" fill="#E8C56E" fontSize="9" fontFamily="'IBM Plex Mono', monospace">
            Yotib: 30 sm
          </text>
          <rect x="110" y="28" width="60" height="29" fill="rgba(96,165,250,0.22)" stroke="#60A5FA" />
          <text x="102" y="74" fill="#BFDBFE" fontSize="9" fontFamily="'IBM Plex Mono', monospace">
            Tizzalab: 60 sm
          </text>
          <rect x="200" y="28" width="60" height="47" fill="rgba(74,124,89,0.26)" stroke="#65A377" />
          <text x="192" y="90" fill="#A7F3D0" fontSize="9" fontFamily="'IBM Plex Mono', monospace">
            Tik turib: 110 sm
          </text>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 280 96" className="w-full h-24" role="img" aria-label="Tarix va Konstitutsiya sxemasi">
          <path
            d="M140 12 L159 32 L187 32 L166 50 L175 74 L140 59 L105 74 L114 50 L93 32 L121 32 Z"
            fill="rgba(212,168,67,0.20)"
            stroke="#E8C56E"
            strokeWidth="1.8"
          />
          <text x="20" y="90" fill="#E8C56E" fontSize="9" fontFamily="'IBM Plex Mono', monospace">
            1391 Kunduzcha · 1395 Terek · 1402 Anqara
          </text>
        </svg>
      );
  }
}
