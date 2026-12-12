#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.graphql-language-server");
    assert_eq!(config.languages, &["graphql"]);
    assert_eq!(config.program, "${runtime.node}/node");
    assert_eq!(
        config.args,
        &[
            "${extension}/node_modules/graphql-language-service-cli/bin/graphql.js",
            "server",
            "--method",
            "stream"
        ]
    );
    assert_eq!(
        config.markers,
        &[
            ".graphqlrc",
            ".graphqlrc.json",
            ".graphqlrc.yaml",
            ".graphqlrc.yml",
            ".graphqlrc.js",
            ".graphqlrc.cjs",
            ".graphqlrc.mjs",
            ".graphqlrc.ts",
            "graphql.config.json",
            "graphql.config.yaml",
            "graphql.config.yml",
            "graphql.config.js",
            "graphql.config.cjs",
            "graphql.config.mjs",
            "graphql.config.ts"
        ]
    );
    assert!(!config.outermost && !config.file_fallback);
}

