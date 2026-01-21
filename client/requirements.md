## Packages
recharts | For stats visualization (Radar, Bar, Line charts)
framer-motion | For smooth transitions and hall of fame animations
date-fns | For date formatting
clsx | For conditional class names
tailwind-merge | For merging tailwind classes
lucide-react | For iconography

## Notes
- Scorecard upload sends base64 image to /api/matches/:id/scorecard/upload
- Live scoring polls /api/matches?isLive=true every 30s
- Hall of Fame items are achievements with isHallOfFame=true
- Charts need responsive containers
