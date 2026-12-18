import CssTape from "./CssTape";

export default function InkTrace() {
  return (
    <CssTape className="ink-trace">
      <svg viewBox="0 -12 1000 24" preserveAspectRatio="none" width="100%" height="24"
        fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true" focusable="false">
        <path vectorEffect="non-scaling-stroke" opacity=".38"
          d="M-12 1Q36 -3 93 1T232 0L295 1 306 -1H357Q403 3 481 0T629 -1L682 2 697 0Q776 -3 829 1T1012 0
          M93 1l17 -2 6 -4 13 -1 5 -4m-18 5 8 1M295 1l11 3 19 1 9 5m147 -10 14 -3 5 -4 16 -1
          M682 2l9 3 12 1 4 4 11 1M829 1l18 -3 10 -5 13 1 6 -4m-19 3 9 -1" />
        <path className="ink-filament" d="M-16 3C14 6 30 -8 57 -5S93 7 122 1Q156 -5 185 -2L199 -2 204 -5H224L230 -1
          C251 9 265 7 284 2S311 -5 331 -3C359 1 364 10 391 7S428 -7 444 -6
          C458 -6 459 3 448 2S451 -6 470 -4S504 7 529 2Q578 -7 610 -2T665 3
          L679 3 683 0H712C741 0 751 -10 777 -7S808 8 839 4S882 -9 906 -4Q949 7 967 1T1016 -3" />
        <path className="ink-filament ink-filament-fine" d="M-16 -4C13 -9 29 6 49 4S90 -4 116 -3S167 8 194 3
          C219 0 238 -9 261 -5S292 7 326 3L345 3 349 5H372C401 5 413 -8 438 -3S478 8 502 5
          Q536 -1 559 -3C581 -5 587 4 576 4S578 -5 599 -5Q633 -4 657 3T715 -1
          C746 -7 766 7 791 5S830 -7 861 -2L891 2 898 0H925Q953 -6 979 1T1016 4" />
      </svg>
    </CssTape>
  );
}
