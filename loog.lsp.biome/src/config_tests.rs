#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.biome");
    assert_eq!(
        config.languages,
        &["javascript", "typescript", "json", "css"]
    );
    assert_eq!(config.program, "${extension}/biome");
    assert_eq!(config.args, &["lsp-proxy"]);
    assert_eq!(config.markers, &["biome.json", "biome.jsonc"]);
    assert!(!config.outermost && !config.file_fallback);
}


#[test]
fn jsx_and_tsx_documents_are_told_to_the_server_with_the_react_ids() {
    use crate::config::language_id;
    assert_eq!(language_id("javascript", Some("jsx"), "C:/p/view.jsx"), "javascriptreact");
    assert_eq!(language_id("typescript", Some("tsx"), "C:/p/view.tsx"), "typescriptreact");
    assert_eq!(language_id("javascript", Some("js"), "C:/p/a.js"), "javascript");
    assert_eq!(language_id("typescript", None, "C:/p/a.ts"), "typescript");
}

#[test]
fn a_jsonc_file_is_told_to_the_server_as_jsonc_and_other_json_as_json() {
    use crate::config::language_id;
    assert_eq!(language_id("json", Some("json"), "C:/中文/SETTINGS.JSONC"), "jsonc");
    assert_eq!(language_id("json", Some("json"), "C:/p/a.json"), "json");
}
