# Sections and navigation

The order of `config.sections` sets the order of the navigation. The first entry is the initial selection when the URL has no recognized section ID. Keep IDs stable so existing links continue to open the same page.

## Section fields

| Field | Example | Purpose |
| --- | --- | --- |
| `id` | `queries` | Identifies the section in links and content transforms. |
| `title` | Queries | Labels the entry in the navigation. |
| `subtitle` | Filter by account | Describes the operation. |
| `file` | `/demo-content/queries.md` | Gives the browser a URL to request. |

## File loading

The application fetches the configured documents on startup. A loader error can leave fallback text on screen. Check the HTTP status and body when a page has unexpected content. A server that returns the application HTML for every path can mask a missing Markdown file.

## Rendering

The renderer supports GitHub Flavored Markdown, including tables and lists. Put a language name after the opening fence to highlight a code block. For example, this query selects a single entry by its account and local ID.

```sql
SELECT cents
FROM entries
WHERE account_id = 'A' AND entry_id = 0;
```

The renderer displays the SQL. Your database client executes it separately.
