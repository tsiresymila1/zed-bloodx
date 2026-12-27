//! Starts the language server for `.bloodx`. It is one JavaScript file in the releases of vein, and
//! runs with Zed's own Node.js.
use std::fs;
use zed_extension_api::{self as zed, settings::LspSettings, LanguageServerId, LanguageServerInstallationStatus as Status, Result};

const REPOSITORY: &str = "tsiresymila1/vein";
const ASSET: &str = "vein-lsp.js";

#[derive(Default)]
struct Bloodx {
    server: Option<String>,
}

impl Bloodx {
    /// The newest server, downloaded once for each version. Without a network, the last one does.
    fn server(&mut self, id: &LanguageServerId) -> Result<String> {
        if let Some(path) = &self.server {
            return Ok(path.clone());
        }
        zed::set_language_server_installation_status(id, &Status::CheckingForUpdate);
        let path = match Self::download(id) {
            Ok(path) => path,
            Err(why) => Self::downloaded().ok_or(why)?,
        };
        zed::set_language_server_installation_status(id, &Status::None);
        self.server = Some(path.clone());
        Ok(path)
    }

    fn download(id: &LanguageServerId) -> Result<String> {
        let options = zed::GithubReleaseOptions { require_assets: true, pre_release: false };
        let release = zed::latest_github_release(REPOSITORY, options)?;
        let path = format!("vein-lsp-{}.js", release.version);
        if fs::metadata(&path).is_ok_and(|file| file.is_file()) {
            return Ok(path);
        }
        let asset = release.assets.iter().find(|asset| asset.name == ASSET).ok_or_else(|| format!("{ASSET} isn't in vein {}", release.version))?;
        zed::set_language_server_installation_status(id, &Status::Downloading);
        let old: Vec<String> = Self::files().collect();
        zed::download_file(&asset.download_url, &path, zed::DownloadedFileType::Uncompressed)?;
        for file in old {
            fs::remove_file(file).ok();
        }
        Ok(path)
    }

    fn downloaded() -> Option<String> {
        Self::files().next()
    }

    fn files() -> impl Iterator<Item = String> {
        let names = fs::read_dir(".").into_iter().flatten().flatten().filter_map(|entry| entry.file_name().into_string().ok());
        names.filter(|name| name.starts_with("vein-lsp-") && name.ends_with(".js"))
    }
}

impl zed::Extension for Bloodx {
    fn new() -> Self {
        Self::default()
    }

    fn language_server_command(&mut self, id: &LanguageServerId, worktree: &zed::Worktree) -> Result<zed::Command> {
        let here = std::env::current_dir().map_err(|why| why.to_string())?;
        let server = here.join(self.server(id)?).to_string_lossy().into_owned();
        // With the terminal's PATH, where `vein` and `blood` are.
        Ok(zed::Command { command: zed::node_binary_path()?, args: vec![server], env: worktree.shell_env() })
    }

    /// `"lsp": { "vein-lsp": { "initialization_options": { "path": "/full/path/to/vein" } } }`
    fn language_server_initialization_options(&mut self, id: &LanguageServerId, worktree: &zed::Worktree) -> Result<Option<zed::serde_json::Value>> {
        Ok(LspSettings::for_worktree(id.as_ref(), worktree).ok().and_then(|settings| settings.initialization_options))
    }
}

zed::register_extension!(Bloodx);
