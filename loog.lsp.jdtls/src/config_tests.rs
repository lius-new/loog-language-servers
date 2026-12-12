#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.jdtls");
    assert_eq!(config.languages, &["java"]);
    assert_eq!(config.program, "${runtime.node}/node");
    assert_eq!(config.args, &["${extension}/launch.mjs"]);
    assert_eq!(
        config.markers,
        &[
            "pom.xml",
            "build.gradle",
            "build.gradle.kts",
            "settings.gradle",
            "settings.gradle.kts",
            ".project"
        ]
    );
    assert!(config.outermost && !config.file_fallback);
}

