# Northwind Cloud knowledge base (practice dataset)

Fictional company data for the LangChain / LangGraph RAG project. Everything is invented.

    policies/   6 markdown policies, including two versions of the leave policy
    runbooks/   5 engineering runbooks with code blocks and tables
    tickets/    30 support tickets as CSV (two are in Macedonian)
    faq/        plain-text FAQ export
    misc/       unreviewed all-hands meeting notes
    eval/       16 test questions with expected answers and source files

## Problems built in on purpose

1. Versions: leave-policy-v2 is superseded by v3, and the numbers differ.
2. Tables: several answers exist only inside a markdown table row.
3. Procedures: runbook steps and their commands can be cut apart by a splitter.
4. Future changes: meeting notes mention a limit that is not in force yet.
5. Rumours: the notes mention ideas that were not decided.
6. Cross references: some documents point to another document for the answer.
7. Mixed languages: two tickets and one eval question are in Macedonian.
8. Mixed sizes: a long handbook next to a ten-line how-to.
9. Unanswerable questions: the eval set contains questions with no source.
