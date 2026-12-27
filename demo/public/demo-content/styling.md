# CSS and layout

Load the template stylesheet once in the application entry point. Import project overrides after it.

```ts
import '@fjell/docs-template/styles'
import './project.css'
```

## Theme variables

The demo sets `branding.theme` to `demo`. The corresponding selector is `.brand-demo`. Use a selector scoped to your application so the override applies only to that theme.

```css
.brand-demo {
  --color-accent: #075850;
  --gradient-primary: linear-gradient(135deg, #075850, #103937);
  --content-max-width: 960px;
}
```

Inspect `src/styles/base.css` for the default values. To change the header image, set `branding.backgroundImage` to an asset URL the browser can fetch.

## Layout checks

- Verify the menu, current section and heading on a narrow screen.
- Use Tab and Enter to open links and check that focus stays visible.
- Try a long code block and a table. Preserve horizontal scrolling inside the content where needed.
- Inspect the text against the lightest and darkest areas of the header. Keep the text readable when the image is missing or motion is reduced.
