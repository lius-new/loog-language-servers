#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.svelte-language-server");
    assert_eq!(config.languages, &["svelte"]);
    assert_eq!(config.program, "${runtime.node}/node");
    assert_eq!(
        config.args,
        &[
            "${extension}/node_modules/svelte-language-server/bin/server.js",
            "--stdio"
        ]
    );
    assert_eq!(
        config.markers,
        &[
            "svelte.config.js",
            "svelte.config.ts",
            "svelte.config.mjs",
            "svelte.config.cjs",
            "package.json"
        ]
    );
    assert!(!config.outermost && !config.file_fallback);
}

