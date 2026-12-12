#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.pyright");
    assert_eq!(config.languages, &["python"]);
    assert_eq!(config.program, "${runtime.node}/node");
    assert_eq!(
        config.args,
        &[
            "${extension}/node_modules/pyright/langserver.index.js",
            "--stdio"
        ]
    );
    assert!(config.markers.contains(&"pyproject.toml"));
    assert!(!config.outermost && !config.file_fallback);
}

