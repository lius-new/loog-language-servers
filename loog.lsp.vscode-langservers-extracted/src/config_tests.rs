#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.vscode-langservers-extracted");
    assert_eq!(config.languages, &["json"]);
    assert_eq!(config.program, "${runtime.node}/node");
    assert_eq!(
        config.args,
        &[
            "${extension}/node_modules/vscode-langservers-extracted/bin/vscode-json-language-server",
            "--stdio"
        ]
    );
    assert_eq!(config.markers, &["package.json"]);
    assert!(!config.outermost && !config.file_fallback);
    assert_eq!(language_id("json", Some("json"), "settings.JSONC"), "jsonc");
    assert_eq!(language_id("json", Some("json"), "package.json"), "json");
}


#[test]
fn a_jsonc_file_is_told_to_the_server_as_jsonc_and_other_json_as_json() {
    use crate::config::language_id;
    assert_eq!(language_id("json", Some("json"), "C:/中文/SETTINGS.JSONC"), "jsonc");
    assert_eq!(language_id("json", Some("json"), "C:/p/a.json"), "json");
}
