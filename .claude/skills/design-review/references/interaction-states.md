# Exercise states and transitions

For each changed journey, identify reachable states. For each relevant row below, record the starting state, user action or event, expected result and observed result. Test through the UI with safe accounts and fixtures. Skip impossible states and distinguish untested paths from passes.

| Situation | What to exercise |
| --- | --- |
| Data | Loading to empty, one, many and overflow. Distinguish no data from filtered-out results. Refresh stale data while one region is still pending. |
| Connectivity | Slow, offline, partial failure, reconnect and retry. Resolve an older request last and check it cannot overwrite newer results. |
| Access | Read-only, denied and session expiry mid-task. Check recovery and what happens to unsaved input. |
| Controls | Hover, keyboard focus, press, selection and disabled behavior with pointer, keyboard and touch where supported. |
| Submission | Invalid input, pending, repeat activation, failure, retry and success. Verify a single intended effect, retained input on failure and accurate confirmation. |
| Interruption | Close, cancel, navigate away, reopen, undo or roll back a failed optimistic change. Check focus and persisted state. |
| Content | Missing image, long localized text and RTL. Use [worst-case data](worst-case-data.md) at the data boundary. |

For hard-to-reach combinations, prefer existing stories, fixtures or intercepted responses. During authorised implementation only, a temporary development-only state switcher can select fixtures for complex components. Keep it out of production and remove temporary controls before handoff. Exercise the real transition separately: a forced success screen proves only how success looks.
