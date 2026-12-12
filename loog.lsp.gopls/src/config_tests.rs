#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.gopls");
    assert_eq!(config.languages, &["go"]);
    assert_eq!(config.program, "${extension}/gopls");
    assert!(!config.outermost);
}

