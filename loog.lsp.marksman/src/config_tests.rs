#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.marksman");
    assert_eq!(config.languages, &["markdown"]);
    assert_eq!(config.program, "${extension}/marksman");
    assert_eq!(config.args, &["server"]);
    assert_eq!(config.markers, &[".marksman.toml"]);
    assert!(!config.outermost && !config.file_fallback);
}

