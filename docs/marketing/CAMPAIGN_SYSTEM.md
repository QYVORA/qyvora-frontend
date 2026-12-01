# Campaign system

The initial discovery layer is a static, source-controlled set of evergreen route cards. It does not claim to be a remotely managed campaign system. Existing time-sensitive QOSE registration content remains owned by `bootcampData.ts` and its programme page.

Campaign fields required for a future managed campaign: stable id, name, associated offering, objective, presentation type, priority, audience, page, start/end, eligibility conditions, destination, primary/secondary action, frequency, dismissal policy, and active state. Content must be separate from rendering. A backend/admin source is needed before business users can safely change campaign timing or audience.

No local-storage campaign dismissal or frequency counter is added for the evergreen directory because the cards are ordinary page navigation, not advertisements. Never use a `VITE_` value for a credential. Avoid introducing a second persistence or overlay manager.

