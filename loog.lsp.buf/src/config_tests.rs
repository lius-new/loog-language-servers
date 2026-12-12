#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.buf");
    assert_eq!(config.languages, &["proto"]);
    assert_eq!(config.program, "${extension}/buf");
    assert_eq!(config.args, &["lsp", "serve"]);
    assert_eq!(config.markers, &["buf.yaml", "buf.work.yaml"]);
    assert!(config.outermost && !config.file_fallback);
}

