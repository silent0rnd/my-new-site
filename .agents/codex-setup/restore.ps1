#requires -Version 5.1
[CmdletBinding(DefaultParameterSetName = 'Restore')]
param(
    [Parameter(ParameterSetName = 'Restore')][switch]$Update,
    [Parameter(ParameterSetName = 'Check')][switch]$Check
)

$ErrorActionPreference = 'Stop'
$manifestFile = Join-Path $PSScriptRoot 'plugins.json'
$manifest = Get-Content -LiteralPath $manifestFile -Raw -Encoding UTF8 | ConvertFrom-Json
$codexHomePath = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $env:USERPROFILE '.codex' }
$codexHomePath = [IO.Path]::GetFullPath($codexHomePath)
$managedRoot = Join-Path $codexHomePath 'naklikay-codex-setup\marketplaces'
$utf8 = New-Object Text.UTF8Encoding($false)

function Invoke-Checked([string]$Program, [string[]]$Arguments) {
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Command failed ($LASTEXITCODE): $Program" }
}

function Find-Program([string]$Name) {
    $command = Get-Command $Name -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($command) { return $command.Source }
}

function Refresh-Path {
    $machinePath = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
    $env:Path = "$machinePath;$userPath;$env:Path"
}

function Install-Dependency([string]$Id) {
    if ($Check) { throw "Required dependency missing or outdated: $Id" }
    $winget = Find-Program 'winget.exe'
    if (!$winget) { throw 'Install Windows App Installer (winget) from Microsoft, then run again.' }
    Invoke-Checked $winget @('install', '--id', $Id, '--exact', '--source', 'winget')
    Refresh-Path
}

function Test-Node {
    $node = Find-Program 'node.exe'
    if (!$node) { return $false }
    $reported = & $node --version
    if ($LASTEXITCODE -ne 0 -or $reported -notmatch '^v(\d+\.\d+\.\d+)$') { return $false }
    return ([version]$Matches[1] -ge [version]$manifest.dependencies.nodeMinimum)
}

function Test-GitBash {
    $git = Find-Program 'git.exe'
    if (!$git) { return $false }
    $gitRoot = Split-Path (Split-Path $git)
    $bash = Join-Path $gitRoot 'bin\bash.exe'
    return (Test-Path -LiteralPath $bash -PathType Leaf)
}

function Get-CodexJson([string[]]$Arguments) {
    $output = Invoke-Checked $script:codex @($Arguments + '--json')
    return (($output -join "`n") | ConvertFrom-Json)
}

function Read-RpcResponse($Process, [int]$Id) {
    $deadline = [DateTime]::UtcNow.AddSeconds(40)
    while ([DateTime]::UtcNow -lt $deadline) {
        $read = $Process.StandardOutput.ReadLineAsync()
        $remaining = [Math]::Max(1, [int]($deadline - [DateTime]::UtcNow).TotalMilliseconds)
        if (!$read.Wait($remaining) -or $null -eq $read.Result) { throw 'Codex app-server did not return a response.' }
        $message = $read.Result | ConvertFrom-Json
        if ($message.id -ne $Id) { continue }
        if ($message.error) { throw "Codex app-server rejected request $Id (code $($message.error.code))." }
        return $message.result
    }
    throw 'Codex app-server timed out.'
}

function Invoke-CodexRpc([string]$Method, [hashtable]$Parameters) {
    $process = New-Object Diagnostics.Process
    $process.StartInfo.FileName = $script:codex
    $process.StartInfo.Arguments = 'app-server --stdio'
    $process.StartInfo.UseShellExecute = $false
    $process.StartInfo.CreateNoWindow = $true
    $process.StartInfo.RedirectStandardInput = $true
    $process.StartInfo.RedirectStandardOutput = $true
    $process.StartInfo.RedirectStandardError = $true
    $null = $process.Start()
    $stderr = $process.StandardError.ReadToEndAsync()
    try {
        $process.StandardInput.WriteLine('{"id":1,"method":"initialize","params":{"clientInfo":{"name":"naklikay-codex-setup","version":"1.0"},"capabilities":{"experimentalApi":true}}}')
        $process.StandardInput.Flush()
        $null = Read-RpcResponse $process 1
        $process.StandardInput.WriteLine('{"method":"initialized"}')
        $request = @{ id = 2; method = $Method; params = $Parameters } | ConvertTo-Json -Depth 12 -Compress
        $process.StandardInput.WriteLine($request)
        $process.StandardInput.Flush()
        return (Read-RpcResponse $process 2)
    } finally {
        $process.StandardInput.Close()
        if (!$process.WaitForExit(3000)) { $process.Kill() }
        $process.Dispose()
    }
}

function Read-SetupSettings {
    # shortcut: this manifest accepts only its documented string-valued TOML keys; use a TOML parser if its format grows.
    $allowed = @('codex.personality', 'codex.model_reasoning_effort', 'codex.service_tier', 'ponytail.default_mode', 'context_mode.default_tools_approval_mode')
    $values = @{}
    $section = ''
    foreach ($line in Get-Content -LiteralPath (Join-Path $PSScriptRoot 'settings.toml') -Encoding UTF8) {
        if ($line -match '^\s*(#.*)?$') { continue }
        if ($line -match '^\[([a-z_]+)\]\s*$') { $section = $Matches[1]; continue }
        if ($line -notmatch '^([a-z_]+)\s*=\s*"([a-zA-Z0-9._-]+)"\s*$') { throw 'Unsupported settings.toml entry.' }
        $key = "$section.$($Matches[1])"
        if ($key -notin $allowed -or $values.ContainsKey($key)) { throw "Unexpected or duplicate setting: $key" }
        $values[$key] = $Matches[2]
    }
    if ($values.Count -ne $allowed.Count -or $values['ponytail.default_mode'] -ne 'full' -or $values['context_mode.default_tools_approval_mode'] -ne 'prompt') {
        throw 'Missing settings or unsafe tool approval mode in settings.toml.'
    }
    return $values
}

function Sync-CodexSettings($Settings) {
    $response = Invoke-CodexRpc 'config/read' @{ includeLayers = $true }
    $layer = $response.layers | Where-Object { $_.name.type -eq 'user' } | Select-Object -First 1
    $config = $layer.config
    $edits = @()
    foreach ($key in @('personality', 'model_reasoning_effort', 'service_tier')) {
        $value = $Settings["codex.$key"]
        if ($config.$key -ne $value) {
            $edits += @{ keyPath = $key; value = $value; mergeStrategy = 'upsert' }
        }
    }
    $approval = $config.plugins.'context-mode@context-mode'.mcp_servers.'context-mode'.default_tools_approval_mode
    if ($approval -ne $Settings['context_mode.default_tools_approval_mode']) {
        $edits += @{ keyPath = 'plugins.context-mode@context-mode.mcp_servers.context-mode.default_tools_approval_mode'; value = $Settings['context_mode.default_tools_approval_mode']; mergeStrategy = 'upsert' }
    }
    if ($edits.Count -gt 0) {
        if ($Check) { throw "Settings differ: $($edits.keyPath -join ', ')" }
        $null = Invoke-CodexRpc 'config/batchWrite' @{ edits = $edits; expectedVersion = $layer.version }
        $verified = (Invoke-CodexRpc 'config/read' @{ includeLayers = $true }).layers | Where-Object { $_.name.type -eq 'user' } | Select-Object -First 1
        foreach ($edit in $edits) {
            $value = $verified.config
            foreach ($part in $edit.keyPath.Split('.')) { $value = $value.$part }
            if ($value -ne $edit.value) { throw "Codex did not persist $($edit.keyPath)." }
        }
    }
    Write-Host 'PASS: portable Codex settings (other keys preserved).'
}

function Get-PluginManifest([string]$Path, $Spec) {
    $file = Join-Path $Path '.codex-plugin\plugin.json'
    if (!(Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing plugin manifest: $($Spec.id)" }
    $plugin = Get-Content -LiteralPath $file -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($plugin.name -ne $Spec.name -or $plugin.version -ne $Spec.version) { throw "Unexpected plugin version: $($Spec.id)" }
    if (!$plugin.hooks -or !(Test-Path -LiteralPath (Join-Path $Path $plugin.hooks) -PathType Leaf)) { throw "Missing hooks: $($Spec.id)" }
    if ($Spec.name -eq 'context-mode') {
        foreach ($fileName in @($plugin.mcpServers, 'server.mjs', 'cli.mjs', 'hook.mjs')) {
            if (!$fileName -or !(Test-Path -LiteralPath (Join-Path $Path $fileName) -PathType Leaf)) { throw 'Incomplete Context Mode package.' }
        }
    }
    return $plugin
}

function Assert-ChildPath([string]$Path, [string]$Root) {
    $rootFull = [IO.Path]::GetFullPath($Root).TrimEnd('\') + '\'
    if (!([IO.Path]::GetFullPath($Path).StartsWith($rootFull, [StringComparison]::OrdinalIgnoreCase))) { throw 'Unexpected working path.' }
}

function Get-MarketplacePath($Spec) {
    $marketplace = Join-Path (Join-Path $managedRoot $Spec.name) $Spec.version
    if (Test-Path -LiteralPath $marketplace) {
        $null = Get-PluginManifest (Join-Path $marketplace 'plugin') $Spec
        return $marketplace
    }
    $tempBase = [IO.Path]::GetTempPath()
    $temp = Join-Path $tempBase ('nkl-cdx-' + [guid]::NewGuid().ToString('N'))
    $null = New-Item -ItemType Directory -Path $temp
    try {
        $wrapper = Join-Path $temp 'marketplace'
        $null = New-Item -ItemType Directory -Path (Join-Path $wrapper '.agents\plugins') -Force
        if ($Spec.distribution -eq 'github-release') {
            $zip = Join-Path $temp 'release.zip'
            $url = "$($Spec.source)/archive/refs/tags/$($Spec.tag).zip"
            Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $zip
            $unpacked = Join-Path $temp 'unpacked'
            Expand-Archive -LiteralPath $zip -DestinationPath $unpacked
            $downloaded = @(Get-ChildItem -LiteralPath $unpacked -Directory)
            if ($downloaded.Count -ne 1) { throw 'Unexpected Ponytail archive layout.' }
            $pluginSource = $downloaded[0].FullName
        } else {
            $pack = Invoke-Checked $script:npm @('pack', "$($Spec.npmPackage)@$($Spec.version)", '--registry', $Spec.registry, '--ignore-scripts', '--pack-destination', $temp, '--json')
            $packed = @((($pack -join "`n") | ConvertFrom-Json))
            if ($packed.Count -ne 1 -or $packed[0].name -ne $Spec.npmPackage -or $packed[0].version -ne $Spec.version -or !$packed[0].integrity) { throw 'Unexpected npm package.' }
            $archive = Join-Path $temp $packed[0].filename
            Assert-ChildPath $archive $temp
            Invoke-Checked $script:tar @('-xzf', $archive, '-C', $temp)
            $pluginSource = Join-Path $temp 'package'
        }
        $null = Get-PluginManifest $pluginSource $Spec
        Assert-ChildPath $pluginSource $temp
        $destination = Join-Path $wrapper 'plugin'
        Assert-ChildPath $destination $temp
        Move-Item -LiteralPath $pluginSource -Destination $destination
        $marketplaceJson = @{
            name = $Spec.name
            plugins = @(@{ name = $Spec.name; source = @{ source = 'local'; path = './plugin' }; policy = @{ installation = 'AVAILABLE'; authentication = 'ON_INSTALL' } })
        } | ConvertTo-Json -Depth 8
        [IO.File]::WriteAllText((Join-Path $wrapper '.agents\plugins\marketplace.json'), $marketplaceJson, $utf8)
        $null = New-Item -ItemType Directory -Path (Split-Path $marketplace) -Force
        Assert-ChildPath $wrapper $temp
        Assert-ChildPath $marketplace $managedRoot
        if ([IO.Path]::GetPathRoot($wrapper) -eq [IO.Path]::GetPathRoot($marketplace)) {
            Move-Item -LiteralPath $wrapper -Destination $marketplace
        } else {
            $copyStage = Join-Path (Split-Path $marketplace) ('stage-' + [guid]::NewGuid().ToString('N'))
            Assert-ChildPath $copyStage $managedRoot
            try {
                $robocopy = Find-Program 'robocopy.exe'
                if (!$robocopy) { throw 'Windows robocopy is required for CODEX_HOME on another drive.' }
                & $robocopy $wrapper $copyStage /E /R:2 /W:1 /NFL /NDL /NJH /NJS /NP | Out-Null
                if ($LASTEXITCODE -ge 8) { throw 'Copying the marketplace to CODEX_HOME failed.' }
                $null = Get-PluginManifest (Join-Path $copyStage 'plugin') $Spec
                Move-Item -LiteralPath $copyStage -Destination $marketplace
            } finally {
                if (Test-Path -LiteralPath $copyStage) { Remove-Item -LiteralPath $copyStage -Recurse -Force }
            }
        }
        return $marketplace
    } finally {
        Assert-ChildPath $temp $tempBase
        Remove-Item -LiteralPath $temp -Recurse -Force
    }
}

function Get-InstalledPlugin($Spec) {
    return (Get-CodexJson @('plugin', 'list')).installed | Where-Object { $_.pluginId -eq $Spec.id } | Select-Object -First 1
}

function Test-PluginSource($Installed, $Spec) {
    if ($Installed.marketplaceSource.sourceType -eq 'git') {
        return ($Installed.marketplaceSource.source.TrimEnd('/') -in @($Spec.source, "$($Spec.source).git"))
    }
    $market = (Get-CodexJson @('plugin', 'marketplace', 'list')).marketplaces | Where-Object { $_.name -eq $Spec.name } | Select-Object -First 1
    if (!$market.root) { return $false }
    $expectedRoot = Join-Path (Join-Path $managedRoot $Spec.name) $Spec.version
    return ([IO.Path]::GetFullPath($market.root).TrimEnd('\') -eq [IO.Path]::GetFullPath($expectedRoot).TrimEnd('\'))
}

function Sync-Plugin($Spec) {
    $cache = Join-Path (Join-Path (Join-Path (Join-Path $codexHomePath 'plugins\cache') $Spec.name) $Spec.name) $Spec.version
    $installed = Get-InstalledPlugin $Spec
    $ready = $installed -and $installed.version -eq $Spec.version -and $installed.enabled -and (Test-PluginSource $installed $Spec)
    if ($ready) {
        try { $null = Get-PluginManifest $cache $Spec } catch { $ready = $false }
    }
    if (!$ready) {
        if ($Check) { throw "Plugin missing, disabled, wrong version or source: $($Spec.id) $($Spec.version)" }
        $marketplace = Get-MarketplacePath $Spec
        $null = Get-CodexJson @('plugin', 'marketplace', 'add', $marketplace)
        $null = Get-CodexJson @('plugin', 'add', $Spec.id)
        $installed = Get-InstalledPlugin $Spec
    }
    if (!$installed -or !$installed.enabled -or $installed.version -ne $Spec.version -or !(Test-PluginSource $installed $Spec)) {
        throw "Plugin installation could not be verified: $($Spec.id)"
    }
    $null = Get-PluginManifest $cache $Spec
    Write-Host "PASS: $($Spec.id) $($Spec.version), enabled."
    return $cache
}

function Sync-PonytailMode([string]$PluginPath) {
    $configScript = Join-Path $PluginPath 'hooks\ponytail-config.js'
    $stored = Invoke-Checked $script:node @('-e', "const c=require(process.argv[1]); const fs=require('fs'); const p=c.getConfigPath(); console.log(fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')).defaultMode:'missing');", $configScript)
    $effective = Invoke-Checked $script:node @('-e', 'console.log(require(process.argv[1]).getDefaultMode())', $configScript)
    if ($stored -ne 'full' -or $effective -ne 'full') {
        if ($Check) { throw 'Ponytail default mode is not persistently Full.' }
        if ($stored -ne 'full') { $null = Invoke-Checked $script:node @('-e', "require(process.argv[1]).writeDefaultMode('full')", $configScript) }
        if ($effective -ne 'full' -and $env:PONYTAIL_DEFAULT_MODE) {
            [Environment]::SetEnvironmentVariable('PONYTAIL_DEFAULT_MODE', 'full', 'User')
            $env:PONYTAIL_DEFAULT_MODE = 'full'
        }
    }
    $effective = Invoke-Checked $script:node @('-e', 'console.log(require(process.argv[1]).getDefaultMode())', $configScript)
    if ($effective -ne 'full') { throw 'Ponytail Full could not be verified.' }
    Write-Host 'PASS: Ponytail default mode Full.'
}

function Test-Hooks {
    $report = Invoke-CodexRpc 'hooks/list' @{ cwds = @() }
    $hooks = @($report.data | ForEach-Object { $_.hooks })
    $pending = $false
    foreach ($spec in $manifest.plugins) {
        $pluginHooks = @($hooks | Where-Object { $_.pluginId -eq $spec.id })
        if (!$pluginHooks.Count) { throw "Codex has not registered hooks for $($spec.id)." }
        $events = @($pluginHooks.eventName | Sort-Object -Unique)
        if ($Update) {
            if ('sessionStart' -notin $events) { throw "SessionStart hook missing: $($spec.id)" }
            $spec.hooks = $events
        } elseif (($events -join ',') -ne (@($spec.hooks | Sort-Object -Unique) -join ',')) {
            throw "Unexpected hook set: $($spec.id)."
        }
        foreach ($hook in $pluginHooks) {
            if (!$hook.enabled -or $hook.trustStatus -notin @('trusted', 'managed')) {
                Write-Warning "Hook needs review: $($spec.id) $($hook.eventName) [$($hook.trustStatus)]."
                $pending = $true
            }
        }
        if (@($pluginHooks | Where-Object { !$_.enabled -or $_.trustStatus -notin @('trusted', 'managed') }).Count -eq 0) {
            Write-Host "PASS: $($spec.id) $($pluginHooks.Count) enabled and trusted hooks."
        }
    }
    return (!$pending)
}

function Test-PonytailHook([string]$PluginPath) {
    $tempBase = [IO.Path]::GetTempPath()
    $dataPath = Join-Path $tempBase ('naklikay-ponytail-hook-' + [guid]::NewGuid().ToString('N'))
    $previousData = $env:PLUGIN_DATA
    $previousMap = $env:PONYTAIL_MAP
    $null = New-Item -ItemType Directory -Path $dataPath
    try {
        $env:PLUGIN_DATA = $dataPath
        $env:PONYTAIL_MAP = '0'
        $output = '{"source":"startup"}' | & $script:node (Join-Path $PluginPath 'hooks\ponytail-activate.js')
        if ($LASTEXITCODE -ne 0) { throw 'Ponytail SessionStart hook failed.' }
        $hookResult = ($output -join "`n") | ConvertFrom-Json
        if ($hookResult.hookSpecificOutput.hookEventName -ne 'SessionStart' -or $hookResult.hookSpecificOutput.additionalContext -notmatch 'level:\s*full') { throw 'Ponytail SessionStart did not activate Full.' }
        Write-Host 'PASS: Ponytail SessionStart hook activates Full.'
    } finally {
        $env:PLUGIN_DATA = $previousData
        $env:PONYTAIL_MAP = $previousMap
        Assert-ChildPath $dataPath $tempBase
        Remove-Item -LiteralPath $dataPath -Recurse -Force
    }
}

try {
    if ($env:OS -ne 'Windows_NT') { throw 'This restore script requires Windows 10 or 11.' }
    $settings = Read-SetupSettings
    $script:codex = Find-Program 'codex.exe'
    if (!$script:codex) {
        $candidate = Join-Path $env:LOCALAPPDATA 'Programs\OpenAI\Codex\bin\codex.exe'
        if (Test-Path -LiteralPath $candidate -PathType Leaf) { $script:codex = $candidate }
    }
    if (!$script:codex) { throw 'Install Codex from OpenAI and open it once, then run again.' }
    $codexVersion = Invoke-Checked $script:codex @('--version')
    Write-Host $codexVersion
    if (!(Test-Node)) { Install-Dependency $manifest.dependencies.nodeWingetId }
    if (!(Test-GitBash)) { Install-Dependency $manifest.dependencies.gitWingetId }
    if (!(Test-Node) -or !(Test-GitBash)) { throw 'Node or Git Bash still unavailable. Reopen PowerShell and run again.' }
    $script:node = Find-Program 'node.exe'
    $script:npm = Find-Program 'npm.cmd'
    $script:tar = Find-Program 'tar.exe'
    if (!$script:npm -or !$script:tar) { throw 'npm and Windows tar.exe are required.' }
    $nodeVersion = Invoke-Checked $script:node @('--version')
    Write-Host $nodeVersion
    Invoke-Checked (Find-Program 'git.exe') @('--version')

    foreach ($spec in $manifest.plugins) {
        if ($spec.version -notmatch '^\d+\.\d+\.\d+$' -or $spec.tag -ne "v$($spec.version)" -or $spec.id -ne "$($spec.name)@$($spec.name)") { throw 'Invalid plugin lock entry.' }
        if ($Update) {
            $release = Invoke-RestMethod -Uri "https://api.github.com/repos/$($spec.repository)/releases/latest" -Headers @{ 'User-Agent' = 'naklikay-codex-setup' }
            if ($release.prerelease -or $release.draft -or $release.tag_name -notmatch '^v(\d+\.\d+\.\d+)$') { throw "No stable release for $($spec.id)." }
            $spec.version = $Matches[1]
            $spec.tag = $release.tag_name
        }
    }
    $pluginPaths = @{}
    foreach ($spec in $manifest.plugins) { $pluginPaths[$spec.name] = Sync-Plugin $spec }
    Sync-CodexSettings $settings
    Sync-PonytailMode $pluginPaths['ponytail']
    if (!(Test-Hooks)) {
        Write-Warning 'Open Codex, review and approve the two plugins in /hooks, then rerun the same command. Hook trust is never copied.'
        exit 2
    }
    Test-PonytailHook $pluginPaths['ponytail']
    $mcp = @(Get-CodexJson @('mcp', 'list')) | Where-Object { $_.name -eq 'context-mode' }
    if (!$mcp -or !$mcp.enabled) { throw 'Context Mode MCP is not enabled in Codex.' }
    Invoke-Checked $script:node @((Join-Path $pluginPaths['context-mode'] 'cli.mjs'), 'doctor', '--agents', 'codex', '--no-input', '--no-color')
    Write-Host 'PASS: Context Mode MCP handshake and hooks (official doctor).'
    if ($Update) {
        $manifest.checkedOn = Get-Date -Format 'yyyy-MM-dd'
        $manifest.codexCliChecked = $codexVersion -replace '^codex-cli\s+', ''
        $manifest.dependencies.nodeChecked = $nodeVersion -replace '^v', ''
        $tempLock = "$manifestFile.$([guid]::NewGuid().ToString('N')).tmp"
        try {
            [IO.File]::WriteAllText($tempLock, ($manifest | ConvertTo-Json -Depth 10), $utf8)
            [IO.File]::Replace($tempLock, $manifestFile, [NullString]::Value)
        } finally {
            if (Test-Path -LiteralPath $tempLock) { Remove-Item -LiteralPath $tempLock -Force }
        }
        Write-Host 'PASS: plugins.json locked to the verified stable versions.'
    }
    Write-Host 'PASS: Codex environment is ready. Restart Codex to load the restored environment.'
    exit 0
} catch {
    Write-Error -ErrorAction Continue $_.Exception.Message
    exit 1
}
