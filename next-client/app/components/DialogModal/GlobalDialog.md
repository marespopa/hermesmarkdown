# GlobalDialog

The app's one shared dialog, rendered once by `MainPage` and driven by `atom_globalDialog` through `useDialog()` (`confirm`, `prompt`, `select`, `alert`, `new-file`). It shows the caller's message, title and optional subtext, then:

- **prompt:** a one-line field, or with `multiline` a text area and, with `allowReferences`, a typeahead of vault files to reference.
- **new-file:** file name, type (frontmatter `type`, suggested from the vault) and tags.
- **select:** a list of options ([SelectOptionList](SelectOptionList.md)) and Cancel.
- **confirm / alert:** the confirm button, plus Cancel unless it's an alert.

Callers name their own buttons (`confirmLabel`, `cancelLabel`); without them the defaults (Confirm, Okay, Cancel), the field labels and placeholders come from `files.dialog` in the app's language. The frame is [DialogModal](DialogModal.md).
