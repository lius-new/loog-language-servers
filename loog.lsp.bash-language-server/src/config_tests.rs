#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.bash-language-server");
    assert_eq!(config.languages, &["bash"]);
    assert_eq!(config.program, "${runtime.node}/node");
    assert_eq!(
        config.args,
        &[
            "${extension}/node_modules/bash-language-server/out/cli.js",
            "start"
        ]
    );
    assert_eq!(
        language_id("bash", Some("bash"), "script.sh"),
        "shellscript"
    );
    assert!(config.markers.is_empty() && !config.file_fallback);
}


#[test]
fn a_bash_document_is_told_to_the_server_as_a_shell_script() {
    assert_eq!(crate::config::language_id("bash", None, "C:/p/run.sh"), "shellscript");
}
