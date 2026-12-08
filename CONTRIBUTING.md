# Contributing a data broker

1. Start from a `broker-*.yaml` file. Copy it to a new lowercase name, then set `id` to that basename without the `broker-` prefix. Files use JSON syntax, which is a valid subset of YAML 1.2 and can be parsed without dependencies.
2. Give the official source for every route: use a broker-owned privacy page, regulator page, or an identity provider explicitly linked by one of those sources. Say what you actually verified and give the date. Do not submit a real request as a test.
3. Distinguish deletion, sale/sharing opt-out, public listing suppression and registry lookup. Name the geography, eligibility or manual verification the source actually describes. Do not infer a right from an opt-out button or make unsupported assurances.
4. Run `python -m erase verify-registry` and `python build_catalog.py`. Test the updated card in the local app. Do not put personal request examples, account details, or screenshots of public listings in commits.
5. In your pull request, link the official source and note what remains unverified (for example, identity verification beyond the landing page or accessibility in a different region).
