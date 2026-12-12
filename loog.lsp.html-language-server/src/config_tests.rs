#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.html-language-server");
    assert_eq!(config.languages, &["html"]);
    assert_eq!(config.program, "${runtime.node}/node");
    assert_eq!(
        config.args,
        &[
            "${extension}/node_modules/vscode-langservers-extracted/bin/vscode-html-language-server",
            "--stdio"
        ]
    );
    assert_eq!(config.markers, &["package.json"]);
    assert!(!config.outermost && !config.file_fallback);
}

