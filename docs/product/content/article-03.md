# Draft: Offline fallback should get less precise, not more confident

Primary keyword: Not measured. Candidate query: offline carbon footprint calculator.

Provider outages create a design choice. A weak application hides the outage and returns the same polished precision. A safer application changes both the data source and the language.

Footprint has a deterministic fallback keyed to a short list of everyday items and broad product categories. The same query returns the same proxy. The confidence drops. The source label changes to Static median. A warning explains that the number is not product-specific.

That behavior matters because resilience is not just uptime. It is the ability to degrade without lying.

The fallback also keeps the interface teachable during local development and temporary network loss. It should not become the permanent dataset. Before launch, each proxy needs a documented boundary, source, freshness policy, and correction path.

Proof required before publication: reviewed fallback methodology, offline browser test, and a comparison showing how proxy labels prevent false precision.

CTA: Use the fallback pattern in other model-backed utilities where silence is better than invented certainty.
