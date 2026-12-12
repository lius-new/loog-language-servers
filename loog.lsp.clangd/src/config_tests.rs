#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.clangd");
    assert_eq!(config.languages, &["c", "cpp", "objc"]);
    assert_eq!(language_id("objc", Some("objc"), "source.m"), "objective-c");
    assert_eq!(config.program, "${extension}/bin/clangd");
    assert!(config.args.is_empty());
    assert_eq!(
        config.markers,
        &["compile_commands.json", "compile_flags.txt", ".clangd"]
    );
    assert!(!config.outermost && !config.file_fallback);
}


#[test]
fn an_objective_c_document_is_told_to_the_server_with_its_own_id() {
    use crate::config::language_id;
    assert_eq!(language_id("objc", None, "C:/p/view.m"), "objective-c");
    assert_eq!(language_id("cpp", None, "C:/p/view.cc"), "cpp");
}
