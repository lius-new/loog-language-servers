#[test]
fn selected_package_has_its_startup_configuration() {
    let config = crate::CONFIG;
    assert_eq!(ID, "loog.lsp.roslyn");
    assert_eq!(config.languages, &["csharp"]);
    assert_eq!(config.program, "${extension}/roslyn");
    assert_eq!(
        config.args,
        &["--stdio", "--autoLoadProjects", "--telemetryLevel", "off"]
    );
    assert_eq!(
        config.markers,
        &[
            "global.json",
            "Directory.Build.props",
            "Directory.Packages.props"
        ]
    );
    assert!(config.outermost && !config.file_fallback);
}

