# Agency Office — moved

This repository has been folded into **[agency-os](https://github.com/osenturk26/agency-os)**
and is archived. The office now lives at
[`office/`](https://github.com/osenturk26/agency-os/tree/main/office) inside the
plugin, so there is nothing to clone separately — installing the plugin gets you
the office.

```bash
claude plugin marketplace add osenturk26/agency-os
claude plugin install agency@agency-os
```

Then, in Claude Code:

```
/agency-office
```

## Why it moved

Keeping it apart was meant to spare anyone who only wanted the research from
downloading a 3D scene. The whole thing is 1.1 MB, 712 KB of it vendored
three.js — so the separation bought very little and cost a `git clone` step, an
"office not installed" branch in the code, and a second link nobody would click.

The commit history came along with it; nothing was lost.
