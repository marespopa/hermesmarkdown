import js from "@eslint/js";
import tseslint from "typescript-eslint";
import nextConfig from "eslint-config-next/core-web-vitals";

export default tseslint.config(
  ...nextConfig,

  {
    // Global ignores - stops ESLint from scanning heavy/generated folders
    ignores: [
      ".next/**", 
      "node_modules/**", 
      ".yarn/**",
      "out/**", 
      "build/**", 
      "public/**",
      "**/*.config.js",
      "next-env.d.ts",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      // --- The "Noise Reduction" Fixes ---
      "react/react-in-jsx-scope": "off",
      "react/no-unescaped-entities": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-hooks/incompatible-library": "off",
      "react-hooks/preserve-manual-memoization": "off",

      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "@typescript-eslint/no-empty-object-type": "warn",
      "@typescript-eslint/no-wrapper-object-types": "warn",

      "@next/next/no-img-element": "warn",
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },

  // Excalidraw is heavy: only the lazy BoardView may import it, so the
  // editor route's first load stays small. Type imports are fine.
  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@excalidraw/*"],
              allowTypeImports: true,
              message:
                "Only app/editor/components/board/BoardView.tsx may import Excalidraw (keeps it out of the editor's first load).",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["app/editor/components/board/BoardView.tsx", "**/*.test.ts", "**/*.test.tsx"],
    rules: { "@typescript-eslint/no-restricted-imports": "off" },
  },

  // Translated surfaces: their words come from messages/<locale>/*.json, so
  // no text is written straight into the JSX. More folders join as they are
  // translated.
  {
    files: [
      "app/components/LandingPage/**/*.tsx",
      "app/components/Header/**/*.tsx",
      "app/components/Footer/**/*.tsx",
      "app/components/LanguageSwitcher/**/*.tsx",
      "app/components/CommandPalette/**/*.tsx",
      "app/editor/settings/**/*.tsx",
      "app/editor/components/sidebar/**/*.tsx",
      "app/editor/components/vault-tree/**/*.tsx",
      "app/editor/components/MobileDrawer/**/*.tsx",
      "app/editor/components/WorkspaceSidebar.tsx",
      "app/editor/components/VaultFileTree.tsx",
      "app/editor/components/FolderPopover.tsx",
      "app/editor/components/BrowserVaultDialog.tsx",
      "app/editor/components/RecentVaultsDialog.tsx",
      "app/editor/components/CreateVaultSubSteps.tsx",
      "app/editor/components/NewVaultDialog.tsx",
      "app/editor/components/VaultActionButtons.tsx",
      "app/editor/components/VaultAccessGate.tsx",
      "app/editor/components/VaultPendingOverlay.tsx",
      "app/editor/components/RecoveryBanner.tsx",
      "app/editor/components/PinIconPopover.tsx",
      "app/editor/components/FolderPrompt.tsx",
      "app/editor/components/DocumentationLink.tsx",
      "app/editor/components/CopyContentButton.tsx",
      "app/editor/components/PageOnlyToggleButton.tsx",
      "app/editor/components/PageHelpLink.tsx",
      "app/editor/components/ShellPage.tsx",
      "app/editor/components/SettingsButton.tsx",
      "app/editor/components/EditorShell.tsx",
      "app/editor/components/ShellCommands.tsx",
      "app/editor/components/MobileFileIndicator.tsx",
      "app/editor/components/PaneEmptyState.tsx",
      "app/editor/components/RouteSkeletons.tsx",
      "app/editor/components/EditorSkeleton.tsx",
      "app/editor/components/SearchPill.tsx",
      "app/editor/components/PaneTitle.tsx",
      "app/editor/components/save-state.tsx",
      "app/editor/components/WikiLinkDialog.tsx",
      "app/editor/components/TaskDialog.tsx",
      "app/editor/components/ConflictDialog.tsx",
      "app/editor/components/PdfExportDialog.tsx",
      "app/editor/components/BlockTypeMenu.tsx",
      "app/editor/components/UnifiedSearchInput.tsx",
      "app/editor/components/PaneLeaf.tsx",
      "app/editor/components/DatePickerCallout.tsx",
      "app/editor/components/RenderedBlockSourceDialog.tsx",
      "app/editor/components/MermaidViewer.tsx",
      "app/editor/components/LinkPill.tsx",
      "app/editor/components/PdfViewer.tsx",
      "app/editor/components/SelectionToolbar.tsx",
      "app/editor/components/PrivateNoteVeil.tsx",
      "app/editor/components/DocumentCheckDialog.tsx",
      "app/editor/components/TemplateStrip.tsx",
      "app/editor/components/EmptyNoteTemplates.tsx",
      "app/editor/components/ImageDialog.tsx",
      "app/editor/components/ImageViewer.tsx",
      "app/editor/components/TokenCostDialog.tsx",
      "app/editor/components/MermaidDialog.tsx",
      "app/editor/components/DraftImportDialog.tsx",
      "app/editor/components/CalloutTypeMenu.tsx",
      "app/editor/components/PdfPage.tsx",
      "app/editor/components/MarkdownEditor.tsx",
      "app/editor/components/markdown-editor/**/*.tsx",
      "app/editor/components/editor-commands/PinCommands.tsx",
      "app/editor/components/editor-commands/SwitchVaultCommands.tsx",
      "app/editor/components/board/BoardError.tsx",
      "app/editor/tasks/**/*.tsx",
      "app/editor/tags/**/*.tsx",
      "app/editor/templates/**/*.tsx",
      "app/editor/trash/**/*.tsx",
      "app/editor/files/**/*.tsx",
      "app/editor/replace/**/*.tsx",
      "app/editor/components/companion/**/*.tsx",
      "app/editor/components/ai-chat/**/*.tsx",
      "app/components/DialogModal/GlobalDialog.tsx",
      "app/hooks/file-system/undo-toast.tsx",
      "app/components/KeyboardShortcutsOverlay/KeyboardShortcutsOverlay.tsx",
    ],
    ignores: ["**/*.test.tsx"],
    rules: { "react/jsx-no-literals": "error" },
  }
);
