#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.phpantom");
    assert_eq!(config.languages, &["php"]);
    assert_eq!(config.program, "${extension}/phpantom_lsp");
    assert!(config.args.is_empty());
    assert_eq!(config.markers, &[".phpantom.toml", "composer.json"]);
    assert!(!config.outermost && !config.file_fallback);
}

