#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.taplo");
    assert_eq!(config.languages, &["toml"]);
    assert_eq!(config.program, "${extension}/taplo");
    assert_eq!(config.args, &["lsp", "stdio"]);
    assert_eq!(config.markers, &[".taplo.toml", "taplo.toml"]);
    assert!(!config.outermost && !config.file_fallback);
}

