# Conditional payload checks

The [coverage report](payload-validation-coverage.md) counts conditions recognized in the pinned schema. The [generated evidence](../generated/payload-validation-coverage.json) records applicable field paths.

Direct requirements bind an attribute to an explicit sibling value. Extended rules combine supported conditions, including parent and array context. Reciprocal alternatives check that at least one supported collection is present. Reviewed exceptions cover semantics that cannot be determined from the schema alone.

Raw JSON and Simplified share these checks. Partial updates may depend on values already stored in Mist. The node reports applicable warnings when the submitted fields cannot establish the saved state. Mist remains responsible for authorization and final validation.
