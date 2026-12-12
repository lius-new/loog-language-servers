#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.yaml-language-server");
    assert_eq!(config.languages, &["yaml"]);
    assert_eq!(config.program, "${runtime.node}/node");
    assert_eq!(
        config.args,
        &[
            "${extension}/node_modules/yaml-language-server/bin/yaml-language-server",
            "--stdio"
        ]
    );
    assert!(config.markers.is_empty() && !config.file_fallback);
}

