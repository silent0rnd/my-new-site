param([int]$Part=0,[int]$Parts=1)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
Add-Type -AssemblyName System.Drawing
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Storage.Streams.IRandomAccessStreamWithContentType,Windows.Storage.Streams,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.SoftwareBitmap,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
$null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Media.Ocr.OcrResult,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Globalization.Language,Windows.Globalization,ContentType=WindowsRuntime]
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
function Await-Result($Operation, $Type) {
    $task = $asTask.MakeGenericMethod($Type).Invoke($null, @($Operation))
    $task.GetAwaiter().GetResult()
}
$ocr=[Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new('ru'))
$files=@(Get-ChildItem tmp/year-ocr-webp -Filter *.jpg | ForEach-Object { $_.FullName })
$output=[IO.StreamWriter]::new("$pwd/tmp/year-webp-$Part.jsonl",$false,[Text.UTF8Encoding]::new($false))
$tempPath="$pwd/tmp/year-ocr-convert-$Part.jpg"
try {
    for($i=$Part;$i -lt $files.Count;$i+=$Parts){
        $relative=[string]$files[$i]
        try {
            $path=[IO.Path]::GetFullPath($relative)
            if ($path -match '\.(webp|avif)$') {
                & node -e "require('sharp')(process.argv[1]).jpeg().toFile(process.argv[2])" $path $tempPath
                $path=$tempPath
            }
            $file=Await-Result ([Windows.Storage.StorageFile]::GetFileFromPathAsync($path)) ([Windows.Storage.StorageFile])
            $stream=Await-Result ($file.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
            try {
                $decoder=Await-Result ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
                $transform=[Windows.Graphics.Imaging.BitmapTransform,Windows.Graphics.Imaging,ContentType=WindowsRuntime]::new()
                $scale=[Math]::Min(1,1800.0/[Math]::Max($decoder.PixelWidth,$decoder.PixelHeight))
                $transform.ScaledWidth=[uint32]($decoder.PixelWidth*$scale)
                $transform.ScaledHeight=[uint32]($decoder.PixelHeight*$scale)
                $bitmap=Await-Result ($decoder.GetSoftwareBitmapAsync(87,2,$transform,0,0)) ([Windows.Graphics.Imaging.SoftwareBitmap])
                try {
                    $result=Await-Result ($ocr.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
                    $row=@{image=$relative; text=$result.Text}
                } finally { $bitmap.Dispose() }
            } finally { $stream.Dispose() }
        } catch { $row=@{image=$relative; error=$_.Exception.Message} }
        $output.WriteLine(($row | ConvertTo-Json -Compress))
        if ($i % 20 -eq $Part) { $output.Flush() }
    }
} finally { $output.Dispose() }
