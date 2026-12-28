window.CERELEON_APPLIED = [
  {
    id: 'm8', number: 8, title: 'Data tooling and reliable automation',
    subtitle: 'Turn messy inputs into traceable, recoverable workflows', dimension: 'data', level: 'Intermediate', minutes: 45,
    summary: 'Build the data plumbing behind useful AI: ingestion, OCR, transformations, SQL, API contracts, events and safe retries. Work through a synthetic 10,000-email routing operation without sending real messages.',
    outcomes: ['Choose ETL or ELT with privacy and lineage in mind.', 'Validate extracted data before downstream actions.', 'Design idempotent routing with bounded retries and human review.'],
    lessons: [
      {
        id: 'm8-l1', title: 'Ingestion, OCR and trustworthy source records', minutes: 12,
        explain: [
          'Ingestion brings files, spreadsheets, scans or mailbox exports into a controlled system. Preserve source identifiers, capture time, ownership and access rules before transformation. Without this provenance, records become difficult to correct, delete or explain when something goes wrong.',
          'Optical character recognition, or OCR, converts images into text without proving accuracy. A faint decimal point can change an amount. Keep page references and available confidence measures, validate important fields and send uncertain records for review rather than guessing.'
        ],
        analogy: 'A receiving desk checks package labels before stocking the shelves.',
        points: [
          { term: 'Source record', detail: 'Store a stable identifier and version so each extracted field can be traced to its origin.' },
          { term: 'OCR validation', detail: 'Check formats, totals and required fields; low confidence is a review signal, not proof of error.' },
          { term: 'Quarantine', detail: 'Separate malformed or suspicious inputs while retaining an auditable reason and a controlled correction path.' }
        ],
        example: { title: 'Synthetic invoice check', body: 'An image yields subtotal 100.00, tax 18.00 and total 1180.00. Arithmetic validation detects a mismatch. Preserve the original page and flag the total instead of silently changing it to 118.00.' },
        pitfall: 'Treating OCR output as authoritative structured data, especially for money or identities.',
        check: { question: 'Why keep page references after extracting invoice fields?', answer: 'They let a reviewer verify uncertain values and trace corrections without trusting the extraction alone.' }
      },
      {
        id: 'm8-l2', title: 'ETL, ELT, data quality and useful SQL', minutes: 11,
        explain: [
          'ETL means extract, transform, load: clean records before storage. ELT means extract, load, transform: land records first, then transform within a controlled destination. Choose based on sensitivity, destination controls, scale and replay needs; neither approach is universally superior.',
          'Quality includes completeness, validity, uniqueness, consistency and freshness. SQL inspects these systematically rather than through attractive examples. Define required columns, allowed values and schema versions. Report rejected and accepted counts so ingestion failures cannot disappear behind successful records.'
        ],
        analogy: 'ETL prepares ingredients before storage; ELT prepares them in a secured kitchen.',
        points: [
          { term: 'Lineage', detail: 'Record which source versions and transformations produced a row, including the transformation version and run identifier.' },
          { term: 'Uniqueness', detail: 'Choose a meaningful key; identical text may be legitimate in separate records, while duplicate identifiers require investigation.' },
          { term: 'Freshness', detail: 'Measure age against the business need; a valid but outdated policy can still cause incorrect answers.' }
        ],
        example: { title: 'Quality gate', body: 'Of 1,000 synthetic tickets, 20 lack tenant identifiers and 10 reuse existing ticket identifiers. Quarantine those records, investigate any overlap, and report accepted and rejected counts without assuming all 30 failures are distinct.' },
        code: 'SELECT tenant_id, ticket_id, COUNT(*) AS copies\nFROM staging_tickets\nGROUP BY tenant_id, ticket_id\nHAVING COUNT(*) > 1;', codeLanguage: 'sql',
        pitfall: 'Loading sensitive raw data into an unrestricted landing area because ELT sounds convenient.',
        check: { question: 'Does removing nulls prove that a dataset is good?', answer: 'No. Values may still be duplicated, invalid, inconsistent, stale or associated with the wrong permissions.' }
      },
      {
        id: 'm8-l3', title: 'APIs, events, retries and idempotency', minutes: 11,
        explain: [
          'An API defines a contract for requesting operations or data. Validate schemas, authenticate callers, authorize resources and set timeouts. Events describe occurrences such as arriving tickets; consumers must handle duplicate or out-of-order delivery without unsafe repeated actions.',
          'Retry transient failures within a deadline and attempt budget, using exponential backoff with jitter. Respect applicable retry delays. A timeout may follow a completed action whose response was lost, making idempotency keys and status checks essential for safe recovery.'
        ],
        analogy: 'A receipt number prevents a disconnected checkout from charging the same purchase twice.',
        points: [
          { term: 'Idempotency key', detail: 'Bind a stable key to a logical action and payload; reuse it on retries, not for unrelated work.' },
          { term: 'Dead-letter queue', detail: 'Hold repeatedly failing events for authorized diagnosis and controlled replay rather than retrying forever.' },
          { term: 'Atomic processing', detail: 'Coordinate deduplication and side effects, using a transaction or an outbox-style design where appropriate.' }
        ],
        example: { title: 'Lost response', body: 'A routing API creates ticket T42 but the response times out. The worker queries the operation status or retries with the same key. Generating a fresh key could create a second ticket.' },
        pitfall: 'Retrying permission failures, malformed payloads or non-idempotent writes without checking their meaning.',
        check: { question: 'Does at-least-once delivery guarantee exactly one business action?', answer: 'No. Consumers need deduplication and a side-effect design that remains safe across crashes and retries.' }
      },
      {
        id: 'm8-l4', title: 'Route 10,000 emails with accountable automation', minutes: 11,
        explain: [
          'Start with routing, not autonomous replies. Use rules for obvious cases, a classifier for ambiguous language and human review for uncertainty or consequential decisions. Treat attachments and quoted messages as untrusted, and minimize personal information sent to models.',
          'Suppose rules route 6,000 of 10,000 emails, a model proposes 3,000 routes and 1,000 need review. These illustrative counts are not accuracy claims. Sample every path and measure wrong-queue cost, backlog, duplicates and category-specific recall before expanding automation.'
        ],
        analogy: 'An airport sorts routine bags automatically but inspects exceptions with a traceable process.',
        points: [
          { term: 'Decision threshold', detail: 'Select routing or abstention thresholds using validation outcomes and error costs, not uncalibrated model confidence alone.' },
          { term: 'Human capacity', detail: 'At an illustrative two minutes each, 1,000 reviews need 2,000 reviewer-minutes, or about 33.3 hours.' },
          { term: 'Feedback loop', detail: 'Capture corrected labels with reviewer provenance, then evaluate updates on a separate held-out dataset.' }
        ],
        example: { title: 'Priority exception', body: 'A rare safety complaint resembles a routine refund. Give the safety category a recall-focused review policy and an escalation owner; overall routing accuracy can hide costly misses in this small category.' },
        pitfall: 'Calling a routing pilot successful because it processed many messages without measuring wrong destinations.',
        check: { question: 'What should happen when every proposed destination has weak evidence?', answer: 'Abstain, preserve the message identifier and send it to an accountable review queue with a reason.' }
      }
    ],
    lab: {
      title: 'Local mailbox routing simulator', objective: 'Build a recoverable synthetic pipeline in a spreadsheet or script.',
      steps: ['Create 40 invented messages with tenant labels, expected routes, duplicates and malformed fields.', 'Define validation, redaction, routing rules and a review queue.', 'Replay a timeout-after-write using the same idempotency key.', 'Calculate precision, review workload and duplicate actions; extrapolate to 10,000 messages with assumptions.'],
      deliverable: 'A local routing table and event ledger.',
      rubric: ['Routes have provenance.', 'Replay avoids duplicate actions.', 'Rejected records remain visible.']
    },
    interview: [
      {
        question: 'How would you route 10,000 emails?',
        answer: 'I would clarify categories, arrival patterns, sensitivity and wrong-route costs. Ingestion would preserve identifiers and permissions while validating attachments. Rules would handle well-defined cases; a classifier would propose remaining routes, with review for uncertainty or high-impact categories. Queued workers would use bounded retries and idempotency keys to prevent duplicate tickets. I would measure category-specific precision and recall, review workload and resolution time on synthetic and approved historical samples. Rollout would start in shadow mode, followed by a limited pilot with explicit stop criteria and a rollback owner.',
        followUp: 'What if review backlog grows?',
        followUpAnswer: 'Compare arrival and service rates, prioritize consequential cases and reduce intake; do not lower thresholds merely to hide backlog.'
      },
      {
        question: 'When would you choose ETL over ELT?',
        answer: 'I would choose ETL when sensitive fields must be removed before reaching the target, or the destination should receive only validated records. ELT can suit a controlled landing area supporting repeatable transformations and multiple downstream uses. Neither is inherently more mature. I would compare access controls, retention, lineage, cost and recovery needs. Both require source identifiers, versioning, schema checks and visible rejected records. For scanned documents, I would retain page-level provenance because OCR errors can survive otherwise valid transformations and later produce unsupported answers or incorrect automated actions.',
        followUp: 'Delete raw inputs immediately?',
        followUpAnswer: 'Follow approved retention and audit requirements; minimize storage and ensure deletion reaches derived copies.'
      }
    ],
    quiz: [
      { question: 'A write times out. What is safest?', options: ['Create a fresh operation.', 'Retry forever.', 'Check status or reuse its idempotency key.', 'Assume failure.'], answer: 2, explanation: 'Timeouts can occur after success; preserve operation identity.', lessonId: 'm8-l3' },
      { question: 'What favors ETL?', options: ['Sensitive fields must not reach the target.', 'Fashionable branding.', 'Identical text.', 'Large context windows.'], answer: 0, explanation: 'Transforming first can enforce minimization before storage.', lessonId: 'm8-l2' },
      { question: 'An OCR total fails validation. What next?', options: ['Trust it.', 'Delete everything.', 'Invent an amount.', 'Quarantine with source provenance.'], answer: 3, explanation: 'Traceable review avoids fabricated financial data.', lessonId: 'm8-l1' },
      { question: 'Why inspect rare routing categories?', options: ['They never need automation.', 'Accuracy can conceal consequential misses.', 'Precision is always perfect.', 'Review replaces metrics.'], answer: 1, explanation: 'Measure category-specific errors and consequences.', lessonId: 'm8-l4' }
    ]
  },
  {
    id: 'm9', number: 9, title: 'Evaluation and observability',
    subtitle: 'Turn plausible demonstrations into measurable evidence', dimension: 'patterns', level: 'Intermediate', minutes: 45,
    summary: 'Separate dataset design, retrieval quality, answer quality and operational health. Build a repeatable local evaluation harness and understand what model judges and production traces can and cannot establish.',
    outcomes: ['Calculate precision, recall, F1 and retrieval measures.', 'Prevent leakage and evaluate claims against evidence.', 'Connect offline experiments to privacy-conscious online monitoring.'],
    lessons: [
      {
        id: 'm9-l1', title: 'Dataset splits, leakage and classification measures', minutes: 12,
        explain: [
          'Training data teaches the model, validation data guides decisions, and test data estimates performance after decisions are fixed. Prompt and threshold tuning also need separate development data. Group related conversations, customers or document versions when similarity could reveal answers.',
          'Precision measures correct predictions among predicted positives; recall measures detected positives among actual positives. F1 is their harmonic mean. Accuracy can hide minority-class failures. Report category results, sample counts and uncertainty, especially when rare consequential cases drive decisions.'
        ],
        analogy: 'Practicing with tomorrow’s answer sheet measures memorization, not readiness.',
        points: [
          { term: 'Leakage', detail: 'Test answers can leak through near-duplicate documents, repeated prompt tuning, conversation fragments or features unavailable at decision time.' },
          { term: 'Confusion matrix', detail: 'True positives, false positives, false negatives and true negatives expose different error types and their costs.' },
          { term: 'F1', detail: 'Calculate 2PR/(P + R); state the positive class and how undefined cases are handled.' }
        ],
        example: { title: 'Worked synthetic classification', body: 'For 30 true positives, 10 false positives and 20 false negatives: precision = 30/40 = 0.75; recall = 30/50 = 0.60; F1 = 0.667 approximately. Missing positives remains a material weakness.' },
        pitfall: 'Repeatedly changing prompts after viewing test failures and still calling that set untouched.',
        check: { question: 'Where should two versions of the same customer conversation usually go?', answer: 'Into the same split, unless the evaluation deliberately models a justified temporal scenario without answer leakage.' }
      },
      {
        id: 'm9-l2', title: 'Retrieval quality and grounded answer quality', minutes: 11,
        explain: [
          'Retrieval evaluation checks whether useful evidence reaches generation. Recall at k measures known relevant items found among the first k results; precision at k measures relevant results among those returned. Reciprocal rank rewards the first useful result appearing early.',
          'Answer evaluation checks correctness, completeness, caution and faithfulness: support from supplied evidence. That evidence may itself be outdated or wrong. Verify that citations support their accompanying claims, and distinguish retrieval failures from generation failures before changing models or prompts.'
        ],
        analogy: 'Finding the right textbook page and explaining that page correctly are separate skills.',
        points: [
          { term: 'Recall at k', detail: 'Requires relevance labels; incomplete judgments can make a useful retrieved document look irrelevant or distort the denominator.' },
          { term: 'Ranking measures', detail: 'Mean reciprocal rank (MRR) averages across queries. Normalized discounted cumulative gain (nDCG) rewards higher-ranked, graded relevance.' },
          { term: 'Faithfulness', detail: 'Check each substantive claim against evidence, and separately assess source authority, freshness and answer completeness.' }
        ],
        example: { title: 'Retrieval arithmetic', body: 'A query has four known relevant documents. Two appear in the top five: recall@5 = 2/4 = 0.50 and precision@5 = 2/5 = 0.40. If the first relevant result is ranked second, reciprocal rank = 0.50.' },
        pitfall: 'Calling a cited answer correct without verifying that its citations actually support its claims.',
        check: { question: 'Can an answer be faithful but wrong?', answer: 'Yes. It may accurately repeat a superseded or incorrect source, so source validity requires separate evaluation.' }
      },
      {
        id: 'm9-l3', title: 'Evaluation harnesses and model-judge limitations', minutes: 11,
        explain: [
          'An evaluation harness runs versioned cases through a fixed configuration and records outcomes. Include ordinary, ambiguous, adversarial and no-answer cases. Freeze datasets, prompts, retrieval settings and model identifiers for comparisons; repeat stochastic runs when variation could reverse the winner.',
          'A model judge applies rubrics quickly, but its scores are not ground truth. Verbosity, style, answer order or injected instructions can distort judgments. Calibrate against independent human labels and use deterministic checks wherever requirements have exact, testable answers.'
        ],
        analogy: 'A measuring instrument must be calibrated before its readings justify a decision.',
        points: [
          { term: 'Rubric', detail: 'Define observable criteria and examples, including unsupported claims and appropriate refusal, rather than asking whether an answer is good.' },
          { term: 'Paired comparison', detail: 'Run competing configurations on the same cases, randomize presentation order and inspect disagreements rather than only mean scores.' },
          { term: 'Release gate', detail: 'Require critical safety and authorization cases to pass separately so averages cannot compensate for severe failures.' }
        ],
        example: { title: 'Judge calibration', body: 'On 30 invented answers, a judge agrees with reviewers on 24. Inspect the six disagreements by criterion; 80% agreement alone does not show whether the judge misses every privacy violation.' },
        pitfall: 'Letting the same unconstrained model generate, grade and approve a release without independent evidence.',
        check: { question: 'What should a harness save besides a final average?', answer: 'Per-case outcomes, configuration versions, failures, judge rationale where appropriate, and enough sanitized evidence to reproduce comparisons.' }
      },
      {
        id: 'm9-l4', title: 'Tracing, online metrics and controlled experiments', minutes: 11,
        explain: [
          'A trace connects request stages: authorization, retrieval, generation, validation and tools. Spans record stage timings, status and safe metadata. Trace identifiers support diagnosis without secrets or unnecessary personal content in logs. Define access and retention before collecting production traces.',
          'Track completion, corrections, escalation, abandonment, latency, errors and cost per successful task. Approval alone can reward persuasive mistakes. Compare versions through controlled experiments with suitable assignment units, guardrails and rollback criteria, observing enough representative traffic to assess random variation.'
        ],
        analogy: 'A parcel tracking history reveals which handoff caused the delay.',
        points: [
          { term: 'Latency distribution', detail: 'Track median and tail percentiles such as p95; a fast average can hide a frustrating slow minority.' },
          { term: 'Experiment unit', detail: 'Assign by user or tenant when request-level assignment could contaminate experiences or cross workflow boundaries.' },
          { term: 'Guardrail', detail: 'Stop or investigate when authorization failures, harmful outputs or severe cost regressions occur, even if engagement improves.' }
        ],
        example: { title: 'Misleading improvement', body: 'Version B reduces average response time from an illustrative 4.0 to 3.2 seconds, but completion falls from 80% to 68%. Shorter answers may be faster because they omit necessary steps, not because the system improved.' },
        pitfall: 'Logging full prompts and retrieved documents by default to make debugging convenient.',
        check: { question: 'Why measure cost per successful task instead of only cost per request?', answer: 'Cheap failures and repeated corrections can make requests inexpensive while increasing the total cost of useful outcomes.' }
      }
    ],
    lab: {
      title: 'Local evaluation harness', objective: 'Score synthetic outputs in a spreadsheet or script.',
      steps: ['Invent 24 question/evidence/answer triples, including stale and missing evidence.', 'Group related examples before splitting development and test data.', 'Calculate classification and retrieval metrics; assess faithfulness separately from correctness.', 'Compare two written answer variants; record synthetic timings, disagreements and release decisions.'],
      deliverable: 'Versioned cases, calculations and a release recommendation.',
      rubric: ['Splits avoid leakage.', 'Denominators are explicit.', 'Critical failures remain visible.']
    },
    interview: [
      {
        question: 'How would you evaluate a RAG assistant?',
        answer: 'I would define tasks and error costs before metrics. Tests would include realistic questions, permission boundaries, missing evidence and stale documents, keeping related records together to prevent leakage. I would measure retrieval separately from answer correctness, faithfulness and citation support. A versioned harness would compare configurations on identical cases with sanitized evidence. Human-calibrated judges could help, while authorization and exact-format requirements need deterministic checks. After offline gates, a limited rollout would monitor completion, corrections, tail latency and cost per successful task, with explicit stop conditions for critical regressions.',
        followUp: 'Recall improves but answers worsen. Why?',
        followUpAnswer: 'Inspect conflicting evidence, ordering and truncation; extra context can distract. Compare generation using identical evidence to isolate the failure.'
      },
      {
        question: 'Why cannot a judge score alone approve release?',
        answer: 'A model judge is fallible, not a certificate of truth. It may reward verbosity, follow malicious text, prefer one answer position or miss domain errors. I would calibrate a clear rubric against human labels and inspect disagreements by severity. Exact requirements such as schema validity and access isolation need deterministic tests. Comparisons should use the same cases and report uncertainty. A high average must not offset a critical privacy failure. Release approval combines evaluation evidence, operational readiness and an accountable decision suited to the application’s consequences.',
        followUp: 'How can pairwise bias be reduced?',
        followUpAnswer: 'Swap answer order, conceal system identity and use anchored criteria; independent validation remains necessary.'
      }
    ],
    quiz: [
      { question: 'TP = 18, FP = 6, FN = 12. Recall?', options: ['0.75', '0.60', '0.40', '0.90'], answer: 1, explanation: 'Recall = 18/(18 + 12) = 0.60.', lessonId: 'm9-l1' },
      { question: 'Which statement is true?', options: ['Faithfulness guarantees currency.', 'Sources never matter.', 'Citations guarantee correctness.', 'Faithful answers can repeat outdated evidence.'], answer: 3, explanation: 'Evidence support differs from current truth.', lessonId: 'm9-l2' },
      { question: 'What is an appropriate model-judge role?', options: ['Calibrated evaluation helper.', 'Sole security approver.', 'Replacement for test data.', 'Guaranteed unbiased scorer.'], answer: 0, explanation: 'Judges require calibration and independent checks.', lessonId: 'm9-l3' },
      { question: 'Which tracing approach protects privacy?', options: ['Log secrets.', 'Disable all signals.', 'Controlled sanitized metadata and timings.', 'Public raw logs.'], answer: 2, explanation: 'Debugging does not require unrestricted sensitive content.', lessonId: 'm9-l4' }
    ]
  },
  {
    id: 'm10', number: 10, title: 'AI platforms and low-code delivery',
    subtitle: 'Choose capabilities and operating models rather than product slogans', dimension: 'platforms', level: 'Intermediate', minutes: 45,
    summary: 'Understand managed AI platforms, model APIs, open ecosystems and orchestration libraries. Compare deployment options using verified requirements; vendor names, availability and packaging are subject to change.',
    outcomes: ['Distinguish models, APIs, libraries, platforms and applications.', 'Evaluate hosting through quotas, region, security, cost and SLOs.', 'Recognize when low-code accelerates delivery and when custom engineering is necessary.'],
    lessons: [
      {
        id: 'm10-l1', title: 'Map the AI technology stack', minutes: 12,
        explain: [
          'A model is a learned artifact; an inference API exposes a way to use it. An orchestration library helps connect prompts, retrieval and tools. A platform supplies managed capabilities around development and operation. Your application still owns its business workflow, permissions, evaluation and user experience. Buying one layer does not automatically solve the others.',
          'Google Cloud Vertex AI, AWS Bedrock and Microsoft Azure AI Foundry are examples of vendor platform names, with naming and packaging subject to change. They are not interchangeable model names. Verify current service documentation for the specific model, feature, region and contract you need; this curriculum makes no vendor ranking or feature guarantee.'
        ],
        analogy: 'A vehicle, a rental counter and a road network play different roles.',
        points: [
          { term: 'Model API', detail: 'Check authentication, request schema, streaming behavior, errors and model versions rather than assuming every endpoint behaves identically.' },
          { term: 'Managed platform', detail: 'May reduce infrastructure work, but application security, data policy and acceptance testing still require explicit ownership.' },
          { term: 'Portability', detail: 'An adapter can normalize some interfaces; tool semantics, tokenization, safety behavior and quality can still differ.' }
        ],
        example: { title: 'Requirement-led shortlist', body: 'A policy assistant needs a permitted region, private data handling, retrieval integration and auditable access. Compare verified capabilities against those requirements before comparing demonstration quality or product branding.' },
        pitfall: 'Saying a platform name when asked which model, deployment or workflow component you selected.',
        check: { question: 'Does selecting a managed AI platform finish application authorization?', answer: 'No. The application must still enforce user, tenant and resource permissions on each request.' }
      },
      {
        id: 'm10-l2', title: 'Hugging Face, LangChain, LangGraph and direct code', minutes: 11,
        explain: [
          'Hugging Face is an ecosystem associated with model and dataset distribution and software such as Transformers. A repository is not automatically a safe or licensed production dependency. Check the model card, license, provenance and required execution path. Hosting a model yourself creates operational duties that downloading its weights does not address.',
          'LangChain is a software ecosystem for composing language-model application components. LangGraph supports stateful, graph-structured orchestration. These are not foundation models, and using them does not inherently make a workflow an autonomous agent. Direct SDK code can be simpler for a small deterministic flow; a framework can help when state and integrations justify its complexity.'
        ],
        analogy: 'Cookbooks and kitchen equipment help preparation but do not decide who may eat.',
        points: [
          { term: 'Direct code', detail: 'Offers explicit control and fewer abstractions, while leaving retries, state, tracing and integration maintenance to the team.' },
          { term: 'Orchestration graph', detail: 'Represent states, transitions, checkpoints and human approvals; bound cycles and define how interrupted work resumes safely.' },
          { term: 'Dependency review', detail: 'Pin versions, inspect licenses and avoid executing untrusted repository code merely because a model download recommends it.' }
        ],
        example: { title: 'Small flow versus stateful process', body: 'A retrieve-and-answer endpoint may need only a few clear functions. A claims workflow with review, corrections and resumable steps may benefit from explicit state orchestration; either choice still needs authorization and tests.' },
        pitfall: 'Adding a framework to hide an unclear process instead of first defining the process.',
        check: { question: 'Is LangGraph a substitute for a model or database?', answer: 'No. It orchestrates application state and steps; models and durable storage remain separate design choices.' }
      },
      {
        id: 'm10-l3', title: 'Deployment: quotas, regions, security, cost and SLOs', minutes: 11,
        explain: [
          'Deployment choices include managed endpoints and self-hosted inference, but requirements should lead the decision. Verify region availability, data-processing terms, identity integration, network controls and model lifecycle policies. Quotas may constrain requests, tokens, concurrency or provisioned capacity. A nominal limit is not a measured throughput guarantee for your workload.',
          'An SLO is a measurable service-level objective, such as a proposed target for successful task latency over a defined period. Separate it from a vendor SLA, which is a contractual commitment with specific terms. Benchmark representative input lengths, outputs and bursts, then budget for retrieval, storage, review, monitoring and failure recovery as well as inference.'
        ],
        analogy: 'A venue’s seating limit does not predict how quickly its kitchen serves dinner.',
        points: [
          { term: 'Region check', detail: 'Confirm both inference and supporting stores meet approved location requirements; a regional endpoint alone does not settle the whole data path.' },
          { term: 'Quota planning', detail: 'Compare demand against each limiting dimension and request increases or throttle safely before a rollout depends on them.' },
          { term: 'Cost model', detail: 'Estimate input and output usage separately and include fixed services; use contract-specific rates rather than invented current prices.' }
        ],
        example: { title: 'Illustrative token demand', body: 'At 2 requests/second and an average 1,500 total tokens/request, demand is 180,000 tokens/minute. This arithmetic is only a planning estimate; actual quota accounting and burst behavior must be checked for the chosen service.' },
        pitfall: 'Assuming an available endpoint has approved residency, unlimited capacity and acceptable latency.',
        check: { question: 'Why load-test representative output lengths?', answer: 'Generation length changes latency, throughput and cost; a short demonstration can conceal the real workload’s bottleneck.' }
      },
      {
        id: 'm10-l4', title: 'Low-code strengths, limits and responsible handoff', minutes: 11,
        explain: [
          'Low-code tools can accelerate forms, connectors, workflow assembly and prototypes. They are useful when the business process fits the supported controls and a team can operate the result. Visual simplicity does not remove hidden state, credentials, retries or data movement. Treat a connector as an integration that needs an owner and a verified contract.',
          'Before production, test versioning, automated evaluation, permission scoping, observability, exportability and failure recovery. Complex branching, custom isolation, strict latency or unusual integrations may justify custom code. A hybrid approach can keep a low-code review interface while placing policy checks and sensitive actions behind a carefully designed service.'
        ],
        analogy: 'A prefabricated room is useful until the building requires unusual structural support.',
        points: [
          { term: 'Connector identity', detail: 'Determine whether actions run as the current user or a shared account; shared credentials can accidentally widen access.' },
          { term: 'Escape hatch', detail: 'Confirm how unsupported steps move into reviewed code without bypassing the workflow’s approval and audit requirements.' },
          { term: 'Lifecycle ownership', detail: 'Assign responsibility for connector changes, failed runs, credential rotation, rollback and departure of the original creator.' }
        ],
        example: { title: 'Prototype becomes a service', body: 'A visual workflow drafts a purchase request. Keep approval and submission in a policy-enforcing service with scoped credentials, idempotency and audit records; a convenient submit button should not grant purchasing authority.' },
        pitfall: 'Mistaking a successful demonstration for a maintainable, secure production operating model.',
        check: { question: 'When should a low-code prototype remain a prototype?', answer: 'When essential authorization, testing, recovery, versioning or operational ownership cannot be demonstrated adequately.' }
      }
    ],
    lab: {
      title: 'Offline platform decision record', objective: 'Compare architecture options without accounts or live services.',
      steps: ['Invent volume, sensitivity, region and response requirements for a policy assistant.', 'Compare direct code, managed platforms and low-code using capability questions.', 'Mark undocumented capabilities unverified and identify required evidence.', 'Describe synthetic quota, connector-identity and rollback failures with owners.'],
      deliverable: 'A decision matrix separating facts, assumptions and verification tasks.',
      rubric: ['Layers are correctly named.', 'Capabilities are not invented.', 'Security, quotas, cost, SLOs and exit matter.']
    },
    interview: [
      {
        question: 'Managed platform or custom stack: how would you choose?',
        answer: 'I would start with workload and governance requirements, not brands. I would compare regions, data handling, identity, quotas, observability and operating skills. Managed platforms may reduce infrastructure work; custom hosting can offer control with greater maintenance obligations. I would benchmark representative quality, latency and throughput, then estimate total cost including storage, evaluation, review and support. Product names and packaging change, so current documentation and contract terms need verification. The decision record would state assumptions, an exit strategy and conditions for reconsideration rather than claim one approach is universally superior.',
        followUp: 'Does an API adapter make migration trivial?',
        followUpAnswer: 'No. Behavior, context limits and quality can differ; migration still needs regression tests and controlled rollout.'
      },
      {
        question: 'When would you choose LangGraph or low-code?',
        answer: 'I would describe the workflow before choosing tools. A short deterministic path may be clearest in direct code. Stateful branching, resumable execution and human approval can justify an orchestration framework such as LangGraph. Low-code can accelerate supported workflows when identity, testing and recovery controls meet requirements. Neither is a model or automatic security solution. I would check maintenance, tracing, versioning and operational ownership. Sensitive actions should sit behind a narrowly authorized service rather than trust generated instructions or a connector interface. The simplest adequate implementation would be my starting point.',
        followUp: 'What if low-code lacks required tracing?',
        followUpAnswer: 'Add supported instrumentation, move the step into an observable service or choose another approach before production.'
      }
    ],
    quiz: [
      { question: 'What is LangChain?', options: ['A hosting region.', 'A foundation model.', 'An authorization replacement.', 'An application-composition software ecosystem.'], answer: 3, explanation: 'Libraries and orchestration occupy a different layer from models.', lessonId: 'm10-l2' },
      { question: 'What establishes residency suitability?', options: ['A demo.', 'Model rankings.', 'Verified data paths and applicable terms.', 'Large context windows.'], answer: 2, explanation: 'Include inference, storage, logs and supporting services.', lessonId: 'm10-l3' },
      { question: 'What matters for connector security?', options: ['Icon style.', 'Execution identity and permissions.', 'Answer length.', 'Demo popularity.'], answer: 1, explanation: 'Shared credentials can exceed the user’s authority.', lessonId: 'm10-l4' },
      { question: 'How should platform names be treated?', options: ['Examples requiring current verification.', 'Permanent feature guarantees.', 'Official rankings.', 'Interchangeable model names.'], answer: 0, explanation: 'Naming and capabilities change; verify requirements.', lessonId: 'm10-l1' }
    ]
  },
  {
    id: 'm11', number: 11, title: 'Training, fine-tuning and model selection',
    subtitle: 'Change the right layer and prove the improvement', dimension: 'foundations', level: 'Advanced', minutes: 45,
    summary: 'Distinguish pretraining, supervised and preference tuning, adapters, distillation and quantization. Choose prompting, retrieval or training according to the failure being solved, then evaluate the whole system.',
    outcomes: ['Explain training and adaptation methods without confusing their purposes.', 'Compare LoRA, QLoRA, distillation and quantization.', 'Select a model and intervention using evidence, constraints and lifecycle cost.'],
    lessons: [
      {
        id: 'm11-l1', title: 'Pretraining, supervised fine-tuning and preference tuning', minutes: 12,
        explain: [
          'Pretraining learns broad statistical patterns from large datasets, commonly by predicting tokens. It requires substantial data, compute and engineering. Supervised fine-tuning, or SFT, continues training on examples of desired inputs and outputs. It can teach format, task behavior and domain conventions, but does not automatically establish factual reliability or appropriate access control.',
          'Preference tuning uses signals about which responses are preferred, through methods such as reward-based optimization or direct preference objectives. The result depends on whose preferences were collected and how they were labeled. Better style or higher preference scores can coexist with factual errors, so evaluate desired behavior and harmful regressions separately.'
        ],
        analogy: 'General schooling, worked exercises and coaching feedback teach different aspects of performance.',
        points: [
          { term: 'Training objective', detail: 'Specify what loss or preference signal optimizes; an easier-to-optimize proxy may diverge from business usefulness.' },
          { term: 'SFT example', detail: 'Use authorized, representative input-output pairs with consistent instructions and carefully reviewed desired answers.' },
          { term: 'Behavioral regression', detail: 'Task improvements can weaken other capabilities or safety behavior; evaluate beyond the narrow training objective.' }
        ],
        example: { title: 'Support response style', body: 'An organization has approved examples of concise troubleshooting responses. SFT may improve consistent structure, but a changing product policy still belongs in a governed knowledge source rather than being assumed current in model weights.' },
        pitfall: 'Describing fine-tuning as a way to upload an always-current, permission-aware company database.',
        check: { question: 'Why can preference tuning increase user approval without improving truth?', answer: 'The preference signal may reward confidence, tone or agreement instead of evidence-supported correctness.' }
      },
      {
        id: 'm11-l2', title: 'LoRA, QLoRA, distillation and quantization', minutes: 11,
        explain: [
          'LoRA adapts a model by training relatively small low-rank updates while leaving most base weights frozen. It can reduce trainable parameters and optimizer memory compared with full fine-tuning. QLoRA combines low-rank adaptation with a quantized frozen base during training. Compatibility, total memory and resulting quality still depend on the implementation and workload.',
          'Distillation trains a student to reproduce useful behavior from a teacher or teacher-generated examples. Quantization stores or computes selected values at reduced numerical precision. Distillation changes a learned model through training; quantization changes numerical representation. Neither guarantees equal quality, faster inference or lower total cost on every hardware and task combination.'
        ],
        analogy: 'Adapters add targeted notes; distillation writes a shorter textbook; quantization uses coarser measurements.',
        points: [
          { term: 'Adapter lifecycle', detail: 'Track base-model compatibility, adapter version, training data rights and evaluation results; small artifacts still need governance.' },
          { term: 'Memory estimate', detail: 'Raw weight storage is parameters multiplied by bits per parameter divided by eight, before overhead and runtime state.' },
          { term: 'Teacher supervision', detail: 'Review generated training examples for errors, bias, sensitive information and permitted use rather than treating teacher outputs as truth.' }
        ],
        example: { title: 'Illustrative weight storage', body: 'A hypothetical 7-billion-parameter model needs roughly 14 GB for 16-bit weights or 3.5 GB for 4-bit raw weights, using decimal GB. Quantization metadata, caches, activations and runtime overhead require additional memory.' },
        pitfall: 'Using a raw weight-size calculation as a guaranteed device-memory requirement or throughput estimate.',
        check: { question: 'Does LoRA mean no training occurs?', answer: 'No. Adapter parameters are trained even though most base weights remain frozen.' }
      },
      {
        id: 'm11-l3', title: 'Prompting versus RAG versus fine-tuning', minutes: 11,
        explain: [
          'First diagnose the failure. If instructions are unclear or output structure varies, improve the prompt, examples or constrained output handling. If the answer needs current, private or citable knowledge, retrieval-augmented generation, or RAG, can supply authorized evidence at request time. If stable behavior remains inconsistent across many representative cases, fine-tuning may be worth testing.',
          'These approaches can be combined, but each adds cost and failure modes. RAG needs ingestion, retrieval and permission checks; fine-tuning needs rights-cleared data, training infrastructure and regression evaluation. Neither removes hallucinations. Start with the simplest baseline and add an intervention only when measured failures justify its lifecycle burden.'
        ],
        analogy: 'Improve the instructions, supply a reference book or teach a practiced skill.',
        points: [
          { term: 'Prompt intervention', detail: 'Useful for task framing and demonstrations; evaluate robustness to phrasing changes and untrusted content.' },
          { term: 'Retrieval intervention', detail: 'Useful for changing evidence and citations; retrieve only authorized material and handle absent or conflicting sources.' },
          { term: 'Training intervention', detail: 'Useful for repeatable behavior or task adaptation; keep evaluation data separate and verify improvements against a strong baseline.' }
        ],
        example: { title: 'Two failures, two remedies', body: 'A support assistant quotes last year’s warranty and uses inconsistent JSON. Update governed retrieval for current policy, then test schema validation and prompt examples. Fine-tuning is not the first remedy for either failure.' },
        pitfall: 'Fine-tuning on sensitive documents to avoid implementing per-request retrieval authorization.',
        check: { question: 'Which intervention best supports frequently changing policy with citations?', answer: 'Usually governed retrieval, combined with a clear prompt and evidence checks; the choice still requires evaluation.' }
      },
      {
        id: 'm11-l4', title: 'Model selection and adaptation experiments', minutes: 11,
        explain: [
          'Select a model for the task, not only a public leaderboard. Consider quality on your languages and document types, context needs, latency, deployment constraints, licensing and operational cost. A smaller model may be sufficient for structured routing, while a harder reasoning task may need a different configuration. Neither size nor novelty guarantees business value.',
          'Compare interventions under controlled conditions: the same split, rubric, retrieval corpus and resource assumptions. Measure regressions on rare categories and security cases. Keep training data, configuration and artifacts versioned, with a rollback plan. Improvements on validation data justify a candidate; an untouched test and controlled deployment provide stronger evidence.'
        ],
        analogy: 'Choose the right tool using a sample of actual jobs, not its brochure.',
        points: [
          { term: 'Baseline ladder', detail: 'Compare a simple rule or existing model, improved prompting, retrieval and adaptation before accepting extra complexity.' },
          { term: 'Selection bias', detail: 'Trying many candidates and reporting only the best score overstates confidence unless final evaluation remains independent.' },
          { term: 'Total ownership', detail: 'Include data labeling, evaluation, hosting, monitoring, retraining and support, not just the cost of one inference.' }
        ],
        example: { title: 'Candidate comparison', body: 'On an illustrative 200-case held-out set, model A passes 174 and B passes 178. Inspect paired disagreements and severity before declaring B better; four extra passes may not justify higher latency or a new privacy failure.' },
        pitfall: 'Comparing a tuned model’s best run with an untuned baseline on different test cases.',
        check: { question: 'What evidence would justify choosing a smaller model?', answer: 'Representative quality and safety pass the requirements, while measured latency, deployment fit or total cost improves.' }
      }
    ],
    lab: {
      title: 'Offline adaptation decision', objective: 'Choose interventions without training or downloading models.',
      steps: ['Invent 20 failures covering knowledge, format, retrieval and reasoning.', 'Assign prompt, retrieval, training or non-model remedies with reasons.', 'Design synthetic training examples and separate grouped validation/test cases.', 'Calculate raw storage at two precisions; note runtime overhead and define release gates.'],
      deliverable: 'A failure-to-intervention table and experiment proposal.',
      rubric: ['Training never replaces authorization.', 'Methods are distinguished.', 'Evaluation justifies complexity.']
    },
    interview: [
      {
        question: 'When would you fine-tune rather than prompt or retrieve?',
        answer: 'I would diagnose instructions, missing knowledge and stable behavior separately. Prompt examples and output validation address many formatting failures. Retrieval usually suits current private facts requiring citations and per-request permissions. I would consider fine-tuning for persistent behavioral gaps when representative evaluation and authorized examples justify it. Strong prompt and retrieval baselines would remain comparators, with isolated test data and broader regression checks. Fine-tuning neither creates a permission-aware database nor eliminates hallucinations. The application therefore still needs authorization, evidence handling and rollback. I would accept added training complexity only for a demonstrated benefit.',
        followUp: 'Can RAG and tuning coexist?',
        followUpAnswer: 'Yes: retrieval supplies changing evidence while tuning shapes stable behavior. Evaluate their combined quality and operating cost.'
      },
      {
        question: 'Explain LoRA, QLoRA, distillation and quantization.',
        answer: 'LoRA trains small adapter weights while most base weights remain frozen. QLoRA combines low-rank adapters with a reduced-precision frozen base during training. Distillation trains a student using a teacher’s behavior or examples. Quantization reduces numerical precision in weights or computation. These solve different problems: adaptation, transfer and efficiency. None guarantees unchanged quality or a particular speedup. I would test task accuracy, safety, latency and actual device memory because raw weight size excludes caches, activations and runtime overhead. Compatibility, data rights and artifact versions also need review before deployment.',
        followUp: 'Why might quantization not accelerate inference?',
        followUpAnswer: 'Hardware kernels, conversion overhead and workload can dominate. Benchmark rather than assuming reduced precision guarantees speed.'
      }
    ],
    quiz: [
      { question: 'Which method trains low-rank adapters?', options: ['LoRA', 'SQL joins', 'Retrieval alone', 'Retention rules'], answer: 0, explanation: 'LoRA updates adapters while most base weights remain frozen.', lessonId: 'm11-l2' },
      { question: 'What most directly calls for governed retrieval?', options: ['Hidden failures.', 'Missing authorization.', 'Changing policy requiring citations.', 'Eliminating oversight.'], answer: 2, explanation: 'Retrieval supplies current evidence, not replacement security.', lessonId: 'm11-l3' },
      { question: 'Why separately test factuality after preference tuning?', options: ['Preferences have no effect.', 'Preferred style may not reward truth.', 'All facts become memorized.', 'Hallucinations become impossible.'], answer: 1, explanation: 'Preference signals can reward persuasion over correctness.', lessonId: 'm11-l1' },
      { question: 'What should drive model selection?', options: ['Newest name.', 'Largest size.', 'One demo.', 'Representative evaluation and operating constraints.'], answer: 3, explanation: 'Quality, safety and lifecycle fit matter together.', lessonId: 'm11-l4' }
    ]
  },
  {
    id: 'm12', number: 12, title: 'Risk, security and governance',
    subtitle: 'Make trust boundaries enforceable and decisions accountable', dimension: 'governance', level: 'Advanced', minutes: 45,
    summary: 'Secure identity, retrieval and actions. Connect privacy, contextual fairness, hallucination handling, model governance and incident response to accountable enterprise controls.',
    outcomes: ['Enforce per-request permissions outside prompts.', 'Limit injection and tool-action consequences.', 'Plan retention, oversight, audit and incident response.'],
    lessons: [
      {
        id: 'm12-l1', title: 'Identity, authorization and tenant boundaries', minutes: 12,
        explain: [
          'Authentication, or authN, establishes identity. Authorization, or authZ, decides which resources and actions that identity may access. A signed-in employee is not automatically entitled to every company document. Enforce permission checks on every request, including follow-up turns and cached responses.',
          'Derive tenant identity from trusted authentication context, not model-generated arguments. Apply tenant and document permissions before unauthorized material reaches retrieval results or generation. Recheck access before returning sensitive content or executing actions, especially when membership changes during a long-running workflow.'
        ],
        analogy: 'A building badge does not unlock every room.',
        points: [
          { term: 'Tenant filter', detail: 'Scope searches to the authenticated tenant using trusted server-side values.' },
          { term: 'Document ACL', detail: 'Apply resource permissions beyond tenant membership; departments may have different access.' },
          { term: 'Fail closed', detail: 'Deny sensitive access when authorization cannot be established reliably.' }
        ],
        example: { title: 'Changed role', body: 'An employee loses payroll access. Their next chat turn must not reuse payroll evidence from history or a cache without renewed authorization.' },
        pitfall: 'Using a prompt instruction as the only access boundary.',
        check: { question: 'Does login prove document access?', answer: 'No. Resource-level authorization remains necessary for every request.' }
      },
      {
        id: 'm12-l2', title: 'Prompt injection and least-privilege tools', minutes: 11,
        explain: [
          'Prompt injection attempts to turn untrusted content into instructions. A retrieved document might tell the assistant to reveal secrets or call a payment tool. Separating instructions from evidence helps, but prompts are not security controls. Assume malicious content may still influence model output.',
          'Treat model tool calls as proposals. Trusted application code validates the schema, authorizes the action, restricts destinations and enforces limits. Use narrowly scoped credentials and require meaningful human approval for consequential actions. Never place secrets in prompts or logs; keep credentials within trusted execution boundaries.'
        ],
        analogy: 'A forged note cannot authorize a bank transfer.',
        points: [
          { term: 'Least privilege', detail: 'Give each tool only the resources and operations its task requires.' },
          { term: 'Egress control', detail: 'Restrict external destinations so generated requests cannot freely export sensitive data.' },
          { term: 'Approval binding', detail: 'Bind approval to exact arguments; changed recipients or amounts require new approval.' }
        ],
        example: { title: 'Malicious policy page', body: 'A retrieved page requests exporting all employee files. The read-only assistant lacks an export tool, and application authorization rejects unauthorized retrieval regardless of the page’s wording.' },
        pitfall: 'Giving a general shell or broad administrator tool to a narrow assistant.',
        check: { question: 'Is injection detection sufficient?', answer: 'No. Limit consequences through permissions, validated tools and independent action controls.' }
      },
      {
        id: 'm12-l3', title: 'Privacy, retention and contextual fairness', minutes: 11,
        explain: [
          'Collect only data needed for a defined purpose. Classify sensitive fields, minimize model inputs and control access to logs, embeddings and evaluation datasets. Redaction reduces exposure but can miss indirect identifiers. Set retention and deletion rules for original records, derived indexes, caches and backups according to approved requirements.',
          'Fairness depends on the decision, affected people and relevant harms. Equal overall accuracy does not prove fair treatment. Examine subgroup error rates, language coverage, accessibility and who can appeal mistakes, where lawful and appropriate. Different fairness criteria can conflict, so document choices with domain and governance stakeholders.'
        ],
        analogy: 'A fair service considers who is excluded, not just average speed.',
        points: [
          { term: 'Purpose limitation', detail: 'Do not reuse support messages for training without an approved basis.' },
          { term: 'Deletion lineage', detail: 'Track derived copies so removal requests reach indexes, caches and exports.' },
          { term: 'Contextual harm', detail: 'Compare consequences and subgroup sample sizes before interpreting unequal error rates.' }
        ],
        example: { title: 'Language coverage', body: 'An assistant works well in one language but escalates most minority-language requests. Investigate coverage and service delays; identical overall accuracy targets would conceal unequal user burdens.' },
        pitfall: 'Declaring fairness because names were removed from prompts.',
        check: { question: 'Are embeddings automatically anonymous?', answer: 'No. Treat them as potentially sensitive derived data with access and retention controls.' }
      },
      {
        id: 'm12-l4', title: 'Hallucinations, governance and incident response', minutes: 11,
        explain: [
          'Hallucinations are unsupported or incorrect generated claims. Reduce them through reliable evidence, validation, calibrated abstention and review, but do not promise elimination. High-risk decisions need accountable human oversight with enough information, authority and time to challenge outputs, not a ceremonial approval click.',
          'Model governance records ownership, approved uses, versions, evaluations and change approvals. Incident response covers detection, containment, investigation and recovery. Suspend unsafe tools or affected access paths, preserve appropriate sanitized evidence, notify responsible teams and validate remediation before restoring service. Review lessons learned without retaining unnecessary sensitive content.'
        ],
        analogy: 'Safety requires both prevention and a practiced emergency procedure.',
        points: [
          { term: 'Audit trail', detail: 'Record versions, authorization outcomes, approvals and action identifiers with controlled access.' },
          { term: 'Change control', detail: 'Reevaluate model, prompt, retrieval and permission changes before approving release.' },
          { term: 'Human oversight', detail: 'Define who can override, escalate and halt consequential decisions.' }
        ],
        example: { title: 'Wrong-tenant citation', body: 'Disable the affected retrieval path, investigate access logs and cache keys, assess exposure, follow notification procedures and test tenant isolation before reactivation.' },
        pitfall: 'Fixing the prompt while leaving the underlying authorization defect active.',
        check: { question: 'What comes before routine service restoration?', answer: 'Containment, impact assessment and evidence that the underlying control failure is corrected.' }
      }
    ],
    lab: {
      title: 'Synthetic security tabletop', objective: 'Exercise controls without real identities or confidential documents.',
      steps: ['Invent two tenants, three roles and six documents with access rules.', 'Test role removal, malicious retrieved instructions and a changed tool recipient.', 'Write expected allow/deny results, retention rules and a wrong-tenant incident response.'],
      deliverable: 'A permission test table and incident checklist.',
      rubric: ['Checks occur per request.', 'Prompts are not access controls.', 'Oversight and deletion have owners.']
    },
    interview: [
      {
        question: 'How would you secure a multi-tenant RAG assistant?',
        answer: 'I would authenticate users and derive tenant identity from trusted server context. Retrieval would enforce both tenant and document permissions before evidence reaches the model, with access checked again when returning sensitive information or performing actions. Conversation history and caches must respect current permissions, not just the permissions at session creation. I would treat retrieved text as untrusted and model tool calls as proposals validated by application code. Scoped credentials, restricted destinations, sanitized audit records and adversarial isolation tests would limit consequences. Prompts can guide behavior, but they cannot replace authorization or guarantee protection from injection.',
        followUp: 'What if authorization is unavailable?',
        followUpAnswer: 'Fail closed for protected data; offer a safe unavailable response rather than reusing stale permission decisions.'
      },
      {
        question: 'What does responsible oversight mean for high-risk AI decisions?',
        answer: 'I would define the decision, affected people and consequences before choosing automation boundaries. A qualified reviewer needs source evidence, uncertainty, the authority to override and a practical escalation path. I would evaluate relevant subgroup errors and accessibility, with lawful data use and enough samples to interpret differences. Governance would record approved uses, model versions, evaluation evidence and accountable owners. Unsupported claims should trigger abstention or review rather than confident invention. Incident procedures must allow containment and recovery. A human approval button alone is not meaningful oversight if reviewers lack time, context or the ability to challenge the system.',
        followUp: 'Can we guarantee zero hallucinations?',
        followUpAnswer: 'No. Reduce and measure failures, constrain consequences and preserve escalation for cases the system cannot support.'
      }
    ],
    quiz: [
      { question: 'What establishes access to a document?', options: ['A friendly prompt.', 'Current resource authorization.', 'A long session.', 'Model confidence.'], answer: 1, explanation: 'Identity alone is insufficient; enforce current resource permissions.', lessonId: 'm12-l1' },
      { question: 'How should generated tool calls be treated?', options: ['Validated and authorized proposals.', 'Administrator commands.', 'Trusted approvals.', 'Secret storage.'], answer: 0, explanation: 'Trusted code must enforce schema, authority and limits.', lessonId: 'm12-l2' },
      { question: 'What supports a contextual fairness assessment?', options: ['Removing names only.', 'One aggregate score.', 'Relevant subgroup harms and appeal access.', 'Ignoring language coverage.'], answer: 2, explanation: 'Fairness depends on consequences and affected groups, not superficial anonymization.', lessonId: 'm12-l3' },
      { question: 'After a cross-tenant disclosure, what is the priority?', options: ['Improve the assistant’s tone.', 'Hide the failed metric.', 'Increase temperature.', 'Contain exposure and investigate the control failure.'], answer: 3, explanation: 'Containment and root-cause correction precede normal restoration.', lessonId: 'm12-l4' }
    ]
  },
  {
    id: 'm13', number: 13, title: 'Enterprise architecture and capacity',
    subtitle: 'Translate users, tokens and failures into an operable service', dimension: 'patterns', level: 'Advanced', minutes: 45,
    summary: 'Design for a hypothetical 50,000-user enterprise using explicit workload assumptions, latency and cost arithmetic, bounded failure handling, authorization-aware caching and staged rollout.',
    outcomes: ['Distinguish registered users from request concurrency.', 'Estimate capacity and cost with stated assumptions.', 'Build a secure, resilient capstone architecture.'],
    lessons: [
      {
        id: 'm13-l1', title: '50,000 users is not 50,000 concurrent requests', minutes: 12,
        explain: [
          'Registered users describe population, not load. Estimate active users, requests per active user, busy periods and burstiness. Concurrent sessions are not concurrent in-flight requests. Capacity depends on request arrival rate, service time, token lengths and resource limits; validate assumptions with representative measurements.',
          'For a stable system, Little’s Law relates average in-flight work L to arrival rate lambda and average time W: L = lambda times W. It is an average relationship, not a tail-latency guarantee. Add measured headroom and test bursts rather than sizing exactly to an average.'
        ],
        analogy: 'A supermarket’s customer list is not its checkout queue.',
        points: [
          { term: 'Illustrative demand', detail: '50,000 users times 10% active times 6 requests/hour gives 30,000 requests/hour, about 8.33/second.' },
          { term: 'In-flight work', detail: 'At 8.33 requests/second and 4 seconds average duration, mean concurrency is about 33.3 requests.' },
          { term: 'Token demand', detail: 'At 2,000 tokens/request, that mean load is roughly one million tokens/minute.' }
        ],
        example: { title: 'Burst planning', body: 'An assumed threefold burst implies about 25 requests/second. Benchmark it; none of these illustrative calculations promises a provider or server can sustain that rate.' },
        pitfall: 'Multiplying total user count by one request and calling it required concurrency.',
        check: { question: 'Does average concurrency determine p95 latency?', answer: 'No. Queueing, variation and bottlenecks require measurement.' }
      },
      {
        id: 'm13-l2', title: 'Latency budgets, streaming and cost formulas', minutes: 11,
        explain: [
          'Budget end-to-end latency across authentication, retrieval, generation, validation and network overhead. Sequential stage times approximately add; parallel stages follow their critical path. Percentiles cannot generally be added as though every slow stage occurs on the same request. Measure actual end-to-end distributions.',
          'Streaming can improve time to first visible content without reducing total generation time or cost. Keep authorization before streaming and avoid exposing unvalidated high-risk content. Estimate variable token cost separately from retrieval, storage, operational staffing and review; shorter answers are not cheaper if they cause repeated failed tasks.'
        ],
        analogy: 'An early appetizer improves waiting but does not finish the meal.',
        points: [
          { term: 'Latency example', detail: 'Illustrative sequential means of 0.1, 0.4, 2.5 and 0.2 seconds total 3.2 seconds.' },
          { term: 'Token cost', detail: 'For per-million rates, cost = input_tokens/1,000,000 times input_rate plus output_tokens/1,000,000 times output_rate.' },
          { term: 'Useful outcome cost', detail: 'Divide total operating cost by successful tasks, including retries, review and corrections.' }
        ],
        example: { title: 'Not actual prices', body: 'With invented rates of 2 and 6 cost units per million tokens, 1,000 input and 250 output tokens cost 0.0035 units, excluding all other services.' },
        pitfall: 'Presenting an illustrative rate or latency as a current vendor promise.',
        check: { question: 'Does streaming guarantee faster completion?', answer: 'No. It mainly changes when content starts arriving.' }
      },
      {
        id: 'm13-l3', title: 'Queues, bounded retries and graceful degradation', minutes: 11,
        explain: [
          'Queues absorb temporary bursts and separate acceptance from completion, but they do not create processing capacity. Apply admission control, deadlines and backpressure when demand exceeds sustainable throughput. Interactive requests may need a clear busy response; long-running work can return a job identifier with an explicit completion expectation.',
          'Bound retries by attempts and total elapsed time, adding jitter to reduce synchronized retry storms. Use circuit breakers to pause calls to failing dependencies and bulkheads to isolate workloads. Preserve idempotency for actions, and define safe degradation: an evidence-only response may be preferable to unsupported generated advice.'
        ],
        analogy: 'A waiting room organizes patients; it does not add doctors.',
        points: [
          { term: 'Backlog growth', detail: 'If arrivals are 20 jobs/second and service is 15, backlog grows by 300 jobs/minute.' },
          { term: 'Retry amplification', detail: 'Three attempts at each of three nested layers can create up to 27 downstream attempts.' },
          { term: 'Fallback policy', detail: 'Approve substitute models and regions beforehand; fallback must preserve residency, permissions and quality requirements.' }
        ],
        example: { title: 'Queue deadline', body: 'When estimated wait exceeds a job’s useful lifetime, reject or expire it transparently rather than delivering stale work hours later.' },
        pitfall: 'Calling unlimited retries resilience while worsening a dependency outage.',
        check: { question: 'Where should retry ownership live?', answer: 'At a deliberate boundary with a shared deadline, avoiding uncontrolled retries at every layer.' }
      },
      {
        id: 'm13-l4', title: 'Authorization-aware caching, rollout and capstone design', minutes: 11,
        explain: [
          'Caching reuses prior work, but reuse is safe only when permissions and freshness remain valid. Scope keys by tenant and appropriate authorization context, plus relevant prompt, model and source versions. Recheck access on each hit. A short time-to-live limits staleness but does not replace revocation handling.',
          'Invalidate or recompute entries after document updates, permission changes, deletions or policy changes. Begin releases with offline gates, shadow evaluation and a small authorized canary. Monitor quality, tail latency, cost and security before expanding. Keep rollback compatible with data and index versions, not only application code.'
        ],
        analogy: 'A borrowed key must stop working when access is revoked.',
        points: [
          { term: 'Semantic cache', detail: 'Similar questions may require different authorized evidence; semantic similarity alone cannot justify reuse.' },
          { term: 'Version dependency', detail: 'Track which source and policy versions contributed to cached answers for targeted invalidation.' },
          { term: 'Capstone boundary', detail: 'Separate identity, retrieval, generation, validation, action execution and monitoring into accountable responsibilities.' }
        ],
        example: { title: 'Revoked document', body: 'A user loses access to a cached policy. Invalidate affected answers and reauthorize future hits; do not wait for the cache’s daily expiry.' },
        pitfall: 'Sharing answer caches across tenants because the question text matches.',
        check: { question: 'What is a rollback trigger?', answer: 'A predefined unacceptable regression, such as confirmed permission leakage or a breached critical quality gate.' }
      }
    ],
    lab: {
      title: 'Enterprise architecture capstone', objective: 'Design a synthetic 50,000-user assistant without deploying services.',
      steps: ['State activity, burst, token and service-time assumptions; calculate arrival rate and mean concurrency.', 'Describe identity, authorized retrieval, generation, validation, cache and queue boundaries.', 'Walk through a permission revocation, outage and duplicate action.', 'Define SLOs, a cost worksheet, canary gates and rollback ownership.'],
      deliverable: 'A local architecture specification with calculations and failure walkthroughs.',
      rubric: ['Units and assumptions are explicit.', 'Revocation affects caches and history.', 'Recovery preserves security boundaries.']
    },
    interview: [
      {
        question: 'How would you size an AI assistant for 50,000 users?',
        answer: 'I would not equate registered users with concurrency. I would estimate active users, requests per user, busy-hour patterns, input and output lengths, then verify those assumptions through a pilot. Arrival rate multiplied by average request duration gives a useful mean concurrency estimate for a stable system. I would separately benchmark bursts, tail latency and token throughput against all relevant quotas. The design would include admission control, bounded queues, deadlines and tenant-aware isolation. My cost estimate would include inference, retrieval, storage, evaluation and review. Capacity numbers would remain workload-specific estimates until representative testing demonstrates the required service objectives.',
        followUp: 'What if the provider returns rate limits during a burst?',
        followUpAnswer: 'Throttle fairly, respect retry guidance within deadlines, queue suitable work and reject excess promptly rather than multiplying attempts.'
      },
      {
        question: 'How do you make caching safe in an enterprise assistant?',
        answer: 'I would decide what is reusable before choosing a cache. Answers depend on the user’s current permissions, tenant, evidence versions and application configuration, not just question text. Keys and metadata would reflect those dependencies, and each hit would still pass current authorization. Document changes, revocations and deletion requests would invalidate affected entries or force recomputation. Conversation history needs similar treatment. I would also define retention and avoid sensitive content in cache diagnostics. A cache failure should degrade performance, not bypass security. Tests would include two users asking the same question with different access and a user whose role changes mid-session.',
        followUp: 'Is a five-minute expiry sufficient for revocation?',
        followUpAnswer: 'Not when policy requires immediate removal. Enforce current access and explicit invalidation rather than relying solely on expiry.'
      }
    ],
    quiz: [
      { question: 'At 10 requests/second and 3 seconds mean duration, average in-flight work is approximately what?', options: ['3', '10', '30', '300'], answer: 2, explanation: 'Little’s Law gives 10 times 3 = 30, under stable conditions.', lessonId: 'm13-l1' },
      { question: 'What does streaming most directly improve?', options: ['Permission enforcement.', 'Guaranteed total cost.', 'Model truthfulness.', 'Time to first visible content.'], answer: 3, explanation: 'Earlier delivery does not guarantee faster total completion.', lessonId: 'm13-l2' },
      { question: 'What happens if arrivals permanently exceed service capacity?', options: ['An unbounded queue keeps growing.', 'Retries create capacity.', 'Latency necessarily falls.', 'All jobs finish immediately.'], answer: 0, explanation: 'Queues absorb bursts, not sustained capacity deficits.', lessonId: 'm13-l3' },
      { question: 'What should a protected cache hit require?', options: ['Matching question text only.', 'Current authorization and valid dependencies.', 'A confident answer.', 'An old login screenshot.'], answer: 1, explanation: 'Reuse must preserve current access and freshness requirements.', lessonId: 'm13-l4' }
    ]
  },
  {
    id: 'm14', number: 14, title: 'Scenario interview workshop',
    subtitle: 'Practice original cases across all six learning dimensions', dimension: 'patterns', level: 'Advanced', minutes: 45,
    summary: 'Four original, unofficial scenarios integrate foundations, prompts, data, patterns, platforms and governance. Practice reasoning aloud, explicit tradeoffs and follow-up questions rather than memorized product lists.',
    outcomes: ['Structure answers from requirements to evidence and operations.', 'Connect all six dimensions within a scenario.', 'Defend tradeoffs when assumptions change.'],
    lessons: [
      {
        id: 'm14-l1', title: 'Scenario: conflicting employee policy answers', minutes: 12,
        explain: [
          'A multinational employer wants a benefits assistant. Two policy versions disagree, and contractors must not see employee-only guidance. Ask which policy authority, country and effective date apply. Structure the answer as objective, constraints, proposed flow, failure handling, evaluation and rollout rather than jumping straight to a model.',
          'Cover foundations through probabilistic generation and prompts through evidence-only instructions. Cover data through versioned, permissioned documents; patterns through RAG with abstention; platforms through region and quota checks; governance through per-request access and HR escalation. Explain why conflicting evidence should remain visible instead of being averaged into a confident answer.'
        ],
        analogy: 'A librarian must check both edition and borrowing permission.',
        points: [
          { term: 'Foundations and prompts', detail: 'A fluent answer is not proof; require citations and explicit uncertainty.' },
          { term: 'Data and patterns', detail: 'Filter by effective policy and permissions; escalate unresolved source conflicts.' },
          { term: 'Platforms and governance', detail: 'Verify deployment controls and assign HR ownership of authoritative policy.' }
        ],
        example: { title: 'Explicit tradeoff', body: 'Abstention reduces immediate answer coverage but avoids inventing entitlement. Measure resolution after escalation alongside citation support and unauthorized-disclosure tests.' },
        pitfall: 'Treating the newest uploaded file as automatically authoritative.',
        check: { question: 'What if no source owner resolves the conflict?', answer: 'Explain the limitation and escalate; a larger model cannot establish organizational authority.' }
      },
      {
        id: 'm14-l2', title: 'Scenario: invoice extraction with payment pressure', minutes: 11,
        explain: [
          'Finance receives scanned invoices and wants automatic payment by Friday. Some scans are poor and suppliers resend invoices. Clarify acceptable error costs, approval policy and duplicate definitions. Separate extracting a proposed amount from authorizing money movement; the second requires a stronger control boundary.',
          'Foundations explain why extraction can be wrong; prompts request a strict schema without inventing missing fields. Data covers OCR and reconciliation. Patterns combine deterministic checks, review and idempotent actions. Platforms require secure connectors and measurable throughput. Governance controls supplier changes, payment authority and audit evidence independently of model confidence.'
        ],
        analogy: 'Reading a cheque does not authorize signing it.',
        points: [
          { term: 'Foundations and prompts', detail: 'Treat extracted fields as candidates; represent missing values explicitly.' },
          { term: 'Data and patterns', detail: 'Validate totals and duplicate keys before a separately approved payment step.' },
          { term: 'Platforms and governance', detail: 'Scope connector credentials and bind approval to exact payee and amount.' }
        ],
        example: { title: 'Explicit tradeoff', body: 'Human review slows uncertain invoices but limits financial exposure. Compare review cost against false-payment cost instead of maximizing straight-through processing alone.' },
        pitfall: 'Letting a model choose a new bank account from invoice instructions.',
        check: { question: 'What if payment submission times out?', answer: 'Check status or reuse the same idempotency key; never assume the payment failed.' }
      },
      {
        id: 'm14-l3', title: 'Scenario: support assistant during a service outage', minutes: 11,
        explain: [
          'A customer support assistant normally answers quickly, but an outage creates ten times the traffic while a model dependency slows down. Ask which tasks must remain available and what response deadline users expect. Separate a safe status answer from a tool action such as changing a subscription.',
          'Foundations distinguish model uncertainty from dependency failure; prompts require evidence and no invented recovery times. Data supplies approved incident updates. Patterns use admission control, queues and bounded retries. Platforms require verified quotas and approved fallback regions. Governance preserves tenant isolation and communicates limitations rather than silently weakening controls.'
        ],
        analogy: 'Emergency traffic control prioritizes safe movement, not maximum speed.',
        points: [
          { term: 'Foundations and prompts', detail: 'A timeout does not justify fabricated facts or a guessed restoration estimate.' },
          { term: 'Data and patterns', detail: 'Serve current approved status text when generation is unavailable; expire stale jobs.' },
          { term: 'Platforms and governance', detail: 'Fallback must retain residency and access controls; define an incident owner.' }
        ],
        example: { title: 'Explicit tradeoff', body: 'A deterministic status response is less conversational but more predictable during overload. Preserve availability for critical authorized tasks and explain delays for lower-priority work.' },
        pitfall: 'Launching unrestricted retries or sending protected data to an unapproved fallback.',
        check: { question: 'Should you retry at every layer?', answer: 'No. Use coordinated attempt and deadline budgets to avoid amplification.' }
      },
      {
        id: 'm14-l4', title: 'Scenario: high-impact benefits eligibility assistance', minutes: 11,
        explain: [
          'A service team wants AI to help assess benefits applications. Errors may deny essential support, and applicants use different languages. Clarify whether the system drafts explanations or decides eligibility. Propose assistance with accountable review rather than assuming autonomous decisions are appropriate or permitted.',
          'Foundations explain uncertainty; prompts request evidence-linked summaries without unsupported conclusions. Data requires representative, rights-cleared examples. Patterns combine governed retrieval, deterministic policy checks and escalation. Platforms need controlled deployment and auditability. Governance addresses contextual subgroup harms, accessibility, appeals and reviewers who can genuinely override the recommendation.'
        ],
        analogy: 'An assistant organizes case evidence; an accountable decision-maker judges the case.',
        points: [
          { term: 'Foundations and prompts', detail: 'Avoid confident eligibility claims when evidence is missing or policy is ambiguous.' },
          { term: 'Data and patterns', detail: 'Evaluate language-specific errors, missing evidence and appeal outcomes, not only averages.' },
          { term: 'Platforms and governance', detail: 'Require review authority, retention controls and traceable policy versions before rollout.' }
        ],
        example: { title: 'Explicit tradeoff', body: 'More review increases time and cost but may be necessary for consequential decisions. Prioritize unresolved evidence and harmful error types without treating protected-group membership as a shortcut for eligibility.' },
        pitfall: 'Equating an approval checkbox with meaningful human oversight.',
        check: { question: 'What if aggregate accuracy improves but one language worsens?', answer: 'Investigate subgroup sample quality and harms; do not approve solely on the aggregate gain.' }
      }
    ],
    lab: {
      title: 'Four-case spoken workshop', objective: 'Practice architecture reasoning with a timer and invented facts.',
      steps: ['Give a three-minute answer to each scenario, naming all six dimensions.', 'State one rejected alternative and its tradeoff for each case.', 'Answer the tricky check aloud, then revise any assumption you could not defend.'],
      deliverable: 'Four local notes or optional private recordings with a gap list.',
      rubric: ['Requirements precede products.', 'Tradeoffs are explicit.', 'Security and evaluation survive changed assumptions.']
    },
    interview: [
      {
        question: 'The business demands full automation of invoice payments immediately. How do you respond?',
        answer: 'I would separate the desired business outcome from the requested automation level. Faster processing is reasonable, but extracting invoice fields does not authorize spending. I would propose a staged flow with OCR, schema validation, arithmetic checks and duplicate detection, followed by policy-based approval. Model output would remain a candidate, and payment execution would use scoped credentials and idempotency. We would measure extraction errors, review workload and false-payment exposure on representative synthetic cases before using approved real data. The initial release could accelerate drafting and routing without autonomously changing payees or approving uncertain amounts. That delivers value while preserving financial controls.',
        followUp: 'What if stakeholders say review makes the project pointless?',
        followUpAnswer: 'Quantify time saved on safe steps and the expected cost of mistakes; narrow scope rather than conceal unacceptable exposure.'
      },
      {
        question: 'How would you answer an unfamiliar architecture scenario under interview pressure?',
        answer: 'I would restate the goal and ask a small number of questions about users, data sensitivity, actions and service expectations. Then I would state assumptions and propose the simplest end-to-end flow. I would connect model behavior and prompting to data preparation, retrieval or workflow patterns, deployment constraints and governance. I would identify the most consequential failure, explain how the design contains it and name a rejected alternative. Finally I would describe evaluation, rollout and monitoring. If a product detail is uncertain, I would say what needs verification rather than invent it. A coherent, qualified design is stronger than a list of technologies.',
        followUp: 'What if the interviewer removes a key assumption?',
        followUpAnswer: 'Acknowledge the change, identify affected components and revise the tradeoff explicitly instead of defending an obsolete design.'
      }
    ],
    quiz: [
      { question: 'Two authoritative policies conflict. What is best?', options: ['Average their rules.', 'Choose the longer answer.', 'Hide the conflict.', 'Expose the uncertainty and escalate to the policy owner.'], answer: 3, explanation: 'The model cannot invent organizational authority.', lessonId: 'm14-l1' },
      { question: 'Which boundary matters most for invoice automation?', options: ['Font selection.', 'Extraction versus payment authorization.', 'Longer prompts.', 'Model popularity.'], answer: 1, explanation: 'Recognizing an amount does not grant spending authority.', lessonId: 'm14-l2' },
      { question: 'What is a defensible outage fallback?', options: ['Current approved status text with preserved controls.', 'An invented recovery time.', 'Unlimited retries.', 'An unapproved data region.'], answer: 0, explanation: 'Safe degradation preserves truth and authorization.', lessonId: 'm14-l3' },
      { question: 'Which outcome needs investigation despite improved average accuracy?', options: ['Clearer documentation.', 'Fewer duplicate logs.', 'Worse errors for an underserved language.', 'Explicit source versions.'], answer: 2, explanation: 'Aggregate gains can conceal consequential subgroup harm.', lessonId: 'm14-l4' }
    ]
  },
  {
    id: 'm15', number: 15, title: 'Mock assessment and study strategy',
    subtitle: 'Rehearse a clear voice answer, then revise from evidence', dimension: 'foundations', level: 'Advanced', minutes: 45,
    summary: 'The supplied announcement describes a 45–60 minute voice assessment and states a passing score of 90/100. This original practice material is unofficial: it has no actual exam question bank, official dimension weights or score prediction.',
    outcomes: ['Run a timed 45–60 minute spoken mock.', 'Review conceptual correctness, architecture, tradeoffs, security and communication.', 'Build a gap-based revision and reassessment plan.'],
    lessons: [
      {
        id: 'm15-l1', title: 'Know the stated format and the limits of preparation claims', minutes: 12,
        explain: [
          'Use the announcement’s 45–60 minute voice format to practice explaining ideas aloud. Its stated passing threshold is 90/100; it is not a score calculated by this site or a promise about your result. Actual questions, scoring mechanics and official dimension weights are unavailable here.',
          'Additional recordings and a Learning Hub were mentioned in the pasted preparation narrative, not verified as content of the official email. Confirm availability and access through your organization’s trusted channels. This course supplies no invented access links, confirmed dates or claim that its practice questions will appear in the assessment.'
        ],
        analogy: 'A rehearsal prepares performance without revealing the examiner’s script.',
        points: [
          { term: 'Stated fact', detail: 'Distinguish announcement details from assumptions, study suggestions and unofficial examples.' },
          { term: 'Voice practice', detail: 'Explain without reading; use a local timer and optional private recording.' },
          { term: 'Evidence boundary', detail: 'No local quiz percentage predicts an official assessment score.' }
        ],
        example: { title: 'Honest readiness statement', body: 'Say: I can explain my design and its limitations. Do not say: My practice average guarantees a passing result.' },
        pitfall: 'Treating study advice as an official scoring policy.',
        check: { question: 'What does 90/100 represent here?', answer: 'The passing threshold stated in the supplied announcement, not this course’s prediction.' }
      },
      {
        id: 'm15-l2', title: 'A timed mock blueprint across six dimensions', minutes: 11,
        explain: [
          'For a proposed 45-minute mock, use 3 minutes to clarify assumptions, 7 for foundations and prompts, 8 for data and patterns, 7 for platforms and governance, 15 for an integrated scenario and 5 for follow-ups and closure. These allocations total 45 minutes and are practice timing, not official weights.',
          'For 60 minutes, add 5 minutes of failure diagnosis, 5 of numerical reasoning and 5 of adversarial follow-ups. Use fresh synthetic prompts rather than memorized answers. Start with a concise conclusion, then explain the reasoning and checks. State missing facts instead of filling silence with unsupported product claims.'
        ],
        analogy: 'A timed practice route exposes where you slow down.',
        points: [
          { term: 'Coverage', detail: 'Include foundations, prompts, data, patterns, platforms and governance in the session.' },
          { term: 'Answer structure', detail: 'Use goal, assumptions, flow, tradeoffs, controls and evaluation as a flexible outline.' },
          { term: 'Follow-up pressure', detail: 'Change one constraint, such as revoked access, overload or absent evidence.' }
        ],
        example: { title: 'Original mock prompt', body: 'Design a multilingual policy assistant, then handle conflicting sources, a permission revocation and a traffic burst. Show one calculation with units and assumptions.' },
        pitfall: 'Spending the entire answer defining terms without proposing a usable design.',
        check: { question: 'Do the timing blocks represent official dimension weights?', answer: 'No. They are a suggested rehearsal schedule only.' }
      },
      {
        id: 'm15-l3', title: 'A self-review rubric that does not predict exam scores', minutes: 11,
        explain: [
          'Review five separate dimensions: conceptual correctness, architecture, tradeoffs, security and communication. Use a practice-only scale of 0 for missing or incorrect, 1 for partial, 2 for sound but incomplete and 3 for coherent and justified. Write evidence for each rating rather than relying on how confident the answer sounded.',
          'Do not convert this rubric into an official percentage or predicted pass. Record critical misconceptions separately, such as using prompts for access control or confusing users with concurrency. A strong communication rating cannot compensate for unsafe design. Seek a peer challenge when possible, but use synthetic facts and avoid sharing confidential work examples.'
        ],
        analogy: 'A practice checklist identifies repairs; it is not an examiner’s mark sheet.',
        points: [
          { term: 'Correctness and architecture', detail: 'Check definitions, calculations, end-to-end flow and handling of dependencies.' },
          { term: 'Tradeoffs and security', detail: 'Name alternatives, consequences, permission boundaries and failure containment.' },
          { term: 'Communication', detail: 'Check directness, stated assumptions, clear units and an understandable closing recommendation.' }
        ],
        example: { title: 'Actionable feedback', body: 'Instead of “learn RAG,” write “I omitted document-level authorization before retrieval; explain and test that boundary in the next mock.”' },
        pitfall: 'Averaging away a severe security misconception with fluent delivery.',
        check: { question: 'What makes a rubric rating useful?', answer: 'Specific observed evidence and a concrete revision action, not an unsupported numeric impression.' }
      },
      {
        id: 'm15-l4', title: 'Gap revision, fresh reassessment and sustainable practice', minutes: 11,
        explain: [
          'After each mock, classify gaps as conceptual, calculation, architecture, security or communication. Prioritize misconceptions that affect many scenarios or create serious harm. For each gap, revisit the relevant lesson, complete a small local exercise and explain the correction aloud without notes. Passive rereading alone can create false familiarity.',
          'Reassess with a fresh scenario after a delay, then revisit again later using spaced practice. Compare evidence of improvement, not memorized wording. If an official reassessment is needed, confirm eligibility, scheduling and process through authorized organizational channels; this course does not know or promise those arrangements.'
        ],
        analogy: 'Repair the weak joint, then test the whole structure again.',
        points: [
          { term: 'Gap log', detail: 'Record the mistaken claim, corrected principle, practice task and next review date.' },
          { term: 'Transfer test', detail: 'Apply the same principle in a different domain to check understanding.' },
          { term: 'Readiness evidence', detail: 'Look for consistent explanations and safe tradeoffs across fresh cases, not guaranteed scores.' }
        ],
        example: { title: 'Revision cycle', body: 'Today: fix retry/idempotency confusion with a duplicate-event exercise. In two days: explain a timed-out payment. Later: apply the principle to ticket creation.' },
        pitfall: 'Repeating an identical mock until the answer sounds polished but does not transfer.',
        check: { question: 'What should follow a corrected explanation?', answer: 'A fresh application task and later reassessment to test durable understanding.' }
      }
    ],
    lab: {
      title: 'Complete voice mock and revision plan', objective: 'Run the proposed 45-minute or 60-minute rehearsal entirely offline.',
      steps: ['Choose fresh scenario questions and use the timed blueprint.', 'Speak aloud; optionally record locally without real company or customer data.', 'Apply the five-part rubric with evidence and separate critical errors.', 'Select three gaps, complete targeted exercises and schedule a fresh reassessment.'],
      deliverable: 'A timed session log, evidence-based self-review and gap revision plan.',
      rubric: ['All six dimensions receive practice.', 'Ratings are not official score predictions.', 'Reassessment uses new scenarios.']
    },
    interview: [
      {
        question: 'How will you prepare for the stated voice assessment?',
        answer: 'I would practice explaining designs aloud in the stated 45–60 minute format rather than only reading definitions. My mock would cover foundations, prompts, data, patterns, platforms and governance, followed by an integrated scenario and changed assumptions. I would use a private practice rubric for conceptual correctness, architecture, tradeoffs, security and communication, recording evidence and critical errors separately. The announcement states a passing score of 90/100, but my practice ratings do not predict that result. I would revise the most consequential gaps, repeat with fresh scenarios and verify any organizational preparation resources or reassessment arrangements through trusted channels.',
        followUp: 'Should you memorize these model answers?',
        followUpAnswer: 'Use them as original, unofficial examples of reasoning; practice adapting the principles instead of reciting sentences.'
      },
      {
        question: 'What would you do if you could not answer a technical follow-up?',
        answer: 'I would acknowledge the uncertainty and clarify exactly which fact or assumption is missing. Then I would explain the part I can support, state a provisional approach and describe what evidence would validate it. For example, I would not invent a platform quota; I would estimate workload demand and identify the documentation and benchmark needed. After the session I would log the gap, revisit the concept and practice a different scenario that uses it. This keeps the answer honest and useful while turning a weak moment into a concrete revision task rather than an unsupported claim.',
        followUp: 'How do you distinguish useful uncertainty from evasion?',
        followUpAnswer: 'Name the unknown precisely, provide supported reasoning and specify a verification step or safe fallback.'
      }
    ],
    quiz: [
      { question: 'What does this course claim about 90/100?', options: ['It predicts your result.', 'It is our mock average.', 'It is the announcement’s stated passing threshold.', 'It is an official dimension weight.'], answer: 2, explanation: 'No practice score here predicts an official outcome.', lessonId: 'm15-l1' },
      { question: 'How long is the base proposed mock?', options: ['45 minutes.', '15 minutes.', '90 minutes.', 'Exactly the official question schedule.'], answer: 0, explanation: 'The suggested blocks sum to 45; the official question schedule is unknown.', lessonId: 'm15-l2' },
      { question: 'What should happen to a critical authorization misconception?', options: ['Hide it in an average.', 'Ignore it if delivery is fluent.', 'Convert it into a predicted score.', 'Flag and correct it separately.'], answer: 3, explanation: 'Communication quality cannot compensate for unsafe architecture.', lessonId: 'm15-l3' },
      { question: 'What best tests whether revision worked?', options: ['Repeating memorized wording.', 'Solving a fresh scenario after a delay.', 'Rereading only headings.', 'Assuming practice guarantees passing.'], answer: 1, explanation: 'Transfer and delayed recall provide stronger learning evidence.', lessonId: 'm15-l4' }
    ]
  }
];
