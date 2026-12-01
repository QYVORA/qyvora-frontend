# Trigger rules

- Evergreen discovery cards render with the home page; there is no timer, scroll trigger, or repeat prompt.
- The landing page does not infer bootcamp enrolment. Registration status and eligibility remain on the existing programme/registration flow.
- QOSE status is read from `getQoseRegistrationState()` on the QOSE page. Do not advertise a deadline or seat count from stale copied campaign content.
- Beta labels and availability are read from product registries and destination pages. Beta must not be described as generally available.
- No announcement is shown to authenticated users based on guessed client state.
- There are no competing promotional overlays; `usePopupManager` remains reserved for actual decision dialogs.

