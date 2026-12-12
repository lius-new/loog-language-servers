use std::{env, fs, path::PathBuf};

fn main() {
    println!("cargo:rerun-if-env-changed=LOOG_SOURCE");
    let source = PathBuf::from(
        env::var_os("LOOG_SOURCE").expect("set LOOG_SOURCE to the matching Loog checkout"),
    );
    let wit = source.join("wit/loog-extension");
    println!("cargo:rerun-if-changed={}", wit.display());
    let crate_dir = PathBuf::from(env::var_os("CARGO_MANIFEST_DIR").unwrap());
    let manifest = crate_dir.join("manifest.json");
    let configuration = crate_dir.join("clients.json");
    println!("cargo:rerun-if-changed={}", manifest.display());
    println!("cargo:rerun-if-changed={}", configuration.display());
    let package: serde_json::Value =
        serde_json::from_slice(&fs::read(manifest).expect("read plugin manifest"))
            .expect("parse plugin manifest");
    let configs: serde_json::Value =
        serde_json::from_slice(&fs::read(configuration).expect("read client configuration"))
            .expect("parse client configuration");
    let name = package["name"].as_str().expect("plugin name");
    let id = package["id"].as_str().expect("plugin id");
    let config = configs
        .get(id)
        .expect("client must have an explicit configuration");
    let list = |key: &str| {
        config[key]
            .as_array()
            .expect("string array")
            .iter()
            .map(|v| format!("{:?}", v.as_str().expect("configuration string")))
            .collect::<Vec<_>>()
            .join(",")
    };
    let mut generated = format!(
        "wit_bindgen::generate!({{path: {:?}, world: {:?}, generate_all}});\npub const NAME: &str = {:?};\npub const ID: &str = {:?};\npub(crate) const CONFIG: config::Configuration = config::Configuration {{languages: &[{}], program: {:?}, args: &[{}], markers: &[{}], outermost: {}, file_fallback: {}}};\n",
        wit.to_str().expect("UTF-8 WIT path"),
        "extension-ui",
        name,
        id,
        list("languages"),
        config["program"].as_str().expect("program"),
        list("args"),
        list("markers"),
        config["outermost"].as_bool().expect("outermost"),
        config["fileFallback"].as_bool().expect("fileFallback"),
    );
    // Language ids this server expects where they differ from Loog's language names.
    let option = |entry: &serde_json::Value, key: &str| match entry[key].as_str() {
        Some(text) => format!("Some({text:?})"),
        None => "None".to_owned(),
    };
    let ids = config["languageIds"]
        .as_array()
        .map(|entries| {
            entries
                .iter()
                .map(|entry| {
                    format!(
                        "config::LanguageId {{language: {:?}, variant: {}, suffix: {}, id: {:?}}}",
                        entry["language"].as_str().expect("languageIds language"),
                        option(entry, "variant"),
                        option(entry, "suffix"),
                        entry["id"].as_str().expect("languageIds id"),
                    )
                })
                .collect::<Vec<_>>()
                .join(",")
        })
        .unwrap_or_default();
    generated.push_str(&format!(
        "pub(crate) const LANGUAGE_IDS: &[config::LanguageId] = &[{ids}];\n"
    ));
    fs::write(
        PathBuf::from(env::var_os("OUT_DIR").unwrap()).join("bindings.rs"),
        generated,
    )
    .unwrap();
}
