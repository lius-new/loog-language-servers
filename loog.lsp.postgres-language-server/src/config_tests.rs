#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.postgres-language-server");
    assert_eq!(config.languages, &["sql"]);
    assert_eq!(config.program, "${extension}/postgres-language-server");
    assert_eq!(config.args, &["lsp-proxy"]);
    assert_eq!(
        config.markers,
        &[
            "postgres-language-server.jsonc",
            "postgres-language-server.json"
        ]
    );
    assert!(!config.outermost && !config.file_fallback);
}

