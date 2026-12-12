#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.ruff");
    assert_eq!(config.languages, &["python"]);
    assert_eq!(config.program, "${extension}/ruff");
    assert_eq!(config.args, &["server"]);
    assert_eq!(
        config.markers,
        &["ruff.toml", ".ruff.toml", "pyproject.toml"]
    );
    assert!(!config.outermost && !config.file_fallback);
}

