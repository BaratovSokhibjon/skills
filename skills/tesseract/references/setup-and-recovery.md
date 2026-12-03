# Installation and OCR recovery

## Check the installation

Check the OS, existing executable, version, and installed languages before making changes:

```bash
tesseract --version
tesseract --help
tesseract --list-langs
```

If `tesseract` is missing, share the [upstream Tesseract repository](https://github.com/tesseract-ocr/tesseract) and its [platform installation guide](https://tesseract-ocr.github.io/tessdoc/Installation.html). Offer to install it when the task requires execution. For macOS with Homebrew, use `brew install tesseract`. For Ubuntu, use `sudo apt install tesseract-ocr`. On other systems, follow the platform guide. Confirm installation permission, including any required privileges and language packs.

After installation, rerun version and language checks. Map requested languages to actual installed codes; combine only needed languages, such as `eng+uzb`. Ask before installing missing packs. Do not silently substitute English or promise automatic language detection.


## Diagnose a failure

- **Command missing:** check installation and PATH before reinstalling.
- **Language load error:** inspect `--list-langs`, installed pack compatibility, and data paths. Use `--tessdata-dir` with the directory actually containing `.traineddata`; verify it rather than guessing `TESSDATA_PREFIX` values.
- **Unreadable format:** inspect the actual file type and build support. Propose local conversion only if needed, preserving originals and asking before installing a converter.
- **Empty or poor text:** check language, rotation, resolution, contrast, borders, and segmentation. Test targeted preprocessing on a copy using available tools; don't alter originals or install extra tools without permission.
- **Write failure:** check destination existence, access, disk space, and collisions. Don't use broad permission changes as a shortcut.


## Official references

Consult only relevant pages when installed help is insufficient:

- [Installation](https://tesseract-ocr.github.io/tessdoc/Installation.html)
- [CLI usage](https://tesseract-ocr.github.io/tessdoc/Command-Line-Usage.html)
- [Improving quality](https://tesseract-ocr.github.io/tessdoc/ImproveQuality.html)
- [Language data](https://tesseract-ocr.github.io/tessdoc/Data-Files.html)
