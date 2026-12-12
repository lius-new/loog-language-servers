#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.zls");
    assert_eq!(config.languages, &["zig"]);
    assert_eq!(config.program, "${extension}/zls");
    assert!(config.args.is_empty());
    assert_eq!(config.markers, &["build.zig", "build.zig.zon"]);
    assert!(!config.outermost && config.file_fallback);
}

