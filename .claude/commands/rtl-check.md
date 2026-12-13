Audit the UI files changed in the current diff (or $ARGUMENTS if given) for i18n and RTL:
- hard-coded strings (must be in src/messages/{ar,fr,en}.json, Arabic first)
- physical CSS (ml-, mr-, pl-, pr-, left-, right-, text-left/right) instead of logical (ms-, me-, ps-, pe-, start-, end-)
- direction-dependent icons not flipped
- number/amount formatting not using lib/format
- terms not matching the glossary in docs/09-content-i18n.md
Then run the relevant Playwright tests in ar and fr at 360px. Report findings with file:line and fixes.
