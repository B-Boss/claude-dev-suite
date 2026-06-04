# Routing Examples

Use these examples to calibrate judgment.

| Request | Route | Reason |
| --- | --- | --- |
| "Fix this typo in the settings label." | S1 | One text change, low risk, obvious check. |
| "This button is disabled because of a wrong boolean condition." | S1 | Known local cause if one component owns the condition. |
| "Small bug: users can see another user's data." | S3 | Security/privacy risk overrides small wording. |
| "Fix flaky login test." | S3 | Flaky/timing/auth behavior needs systematic debugging. |
| "Add one validation rule to an existing form." | S2 | Behavior change, testable, usually contained. |
| "Refactor order drawer schema across table and detail views." | S3 | Shared behavior and ownership boundaries. |
| "Build a new dashboard for operations." | S4 | Product/UI shaping and architecture decisions. |
| "Why does this command fail?" | S0 or S3 | S0 if answering from pasted output; S3 if investigation is needed. |

Classification principle:

```text
Complexity = uncertainty + blast radius + risk + verification cost
```

Line count matters only after those factors.
