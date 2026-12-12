#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.dockerfile-language-server");
    assert_eq!(config.languages, &["dockerfile"]);
    assert_eq!(config.program, "${runtime.node}/node");
    assert_eq!(
        config.args,
        &[
            "${extension}/node_modules/dockerfile-language-server-nodejs/bin/docker-langserver",
            "--stdio"
        ]
    );
    assert!(config.markers.is_empty());
    assert!(!config.outermost && !config.file_fallback);
}

