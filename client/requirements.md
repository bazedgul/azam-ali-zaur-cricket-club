## Packages
recharts | For displaying player statistics charts
framer-motion | For smooth page transitions and card animations
date-fns | For formatting match dates and DOBs
clsx | For conditional class names
tailwind-merge | For merging tailwind classes

## Notes
- Images will be handled via Unsplash URLs for the prototype.
- Admin routes are protected using the existing `useAuth` hook.
- The scorecard editor communicates with `/api/matches/:matchId/performances`.
- Authentication uses Replit Auth (Login button redirects to /api/login).
