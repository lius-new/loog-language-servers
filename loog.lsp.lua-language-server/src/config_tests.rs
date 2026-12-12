#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.lua-language-server");
    assert_eq!(config.languages, &["lua"]);
    assert_eq!(config.program, "${extension}/bin/lua-language-server");
    assert!(config.args.is_empty());
    assert_eq!(config.markers, &[".luarc.json", ".luarc.jsonc"]);
    assert!(!config.outermost && !config.file_fallback);
}

