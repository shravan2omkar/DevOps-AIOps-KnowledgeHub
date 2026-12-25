# Evidence and Scenario Standard

## Scenario classification

| Label | Meaning | Permitted claim |
|---|---|---|
| REAL | Authorized actual incident evidence | "Observed in an incident" |
| RECONSTRUCTED | Built from supplied facts and clearly identified gaps | "Reconstructed scenario based on supplied facts" |
| SYNTHETIC | Deliberately designed training data | "Training scenario" |
| KNOWN_FACT | Stable technical knowledge | "Known behavior" |
| UNVERIFIED | Not yet confirmed | "Requires validation" |

## Evidence quality

Every evidence item should record:

- Source
- Collection time
- Scope
- Collection method
- Relevant time range
- Redaction performed
- Author or collector
- Whether it is direct or indirect evidence

## Prohibition

Do not:

- Claim screenshots prove root cause unless the screenshot directly supports it
- Translate a hypothesis into a confirmed finding
- Attribute a human error without process and organizational context
- Publish customer or credential data
- Mix real evidence and synthetic examples without labels

## GOAT closure rule

An incident or troubleshooting record may close only when:

1. Impact scope is documented.
2. Evidence supports the finding.
3. The immediate fix is validated.
4. Permanent prevention has an owner and due date, or it is explicitly deferred with risk acceptance.
5. Residual risk is stated.
