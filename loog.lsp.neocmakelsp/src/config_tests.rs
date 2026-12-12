#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.neocmakelsp");
    assert_eq!(config.languages, &["cmake"]);
    assert_eq!(config.program, "${extension}/neocmakelsp");
    assert_eq!(config.args, &["stdio"]);
    assert_eq!(config.markers, &["CMakeLists.txt", "CMakePresets.json"]);
    assert!(config.outermost && !config.file_fallback);
}

