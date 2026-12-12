#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.eslint");
    assert_eq!(config.languages, &["javascript", "typescript"]);
    assert_eq!(config.program, "${runtime.node}/node");
    assert_eq!(
        config.args,
        &[
            "${extension}/node_modules/vscode-langservers-extracted/bin/vscode-eslint-language-server",
            "--stdio"
        ]
    );
    assert_eq!(
        config.markers,
        &[
            "eslint.config.js",
            "eslint.config.mjs",
            "eslint.config.cjs",
            ".eslintrc.json",
            ".eslintrc.js",
            ".eslintrc.cjs",
            ".eslintrc.yml",
            ".eslintrc.yaml",
            ".eslintrc",
            "package.json"
        ]
    );
    assert!(!config.outermost && !config.file_fallback);
}


#[test]
fn jsx_and_tsx_documents_are_told_to_the_server_with_the_react_ids() {
    use crate::config::language_id;
    assert_eq!(language_id("javascript", Some("jsx"), "C:/p/view.jsx"), "javascriptreact");
    assert_eq!(language_id("typescript", Some("tsx"), "C:/p/view.tsx"), "typescriptreact");
    assert_eq!(language_id("javascript", Some("js"), "C:/p/a.js"), "javascript");
    assert_eq!(language_id("typescript", None, "C:/p/a.ts"), "typescript");
}
