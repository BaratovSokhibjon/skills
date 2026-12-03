# VoxCPM environment and recovery

## Install and check the CLI

If `voxcpm` is missing from PATH, check whether the project's Python environment needs activation. If the package is missing, share the [upstream VoxCPM installation guide](https://github.com/OpenBMB/VoxCPM#installation) and offer to install it in the project's environment when the task requires execution.

The documentation recommends Python 3.10–3.12 (3.10–3.11 most tested) and PyTorch 2.5.0 or newer. CUDA is optional; the documented NVIDIA requirement is CUDA 12.0 or newer. Do not replace an existing PyTorch installation blindly.

Prefer the project's existing environment. For a new environment, use the standard-library route without requiring `uv`:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install voxcpm
voxcpm --help
```

These commands are a reference sequence; present them individually during interactive setup. If `.venv` exists, inspect and reuse it instead of recreating it. If `venv` or `pip` is missing, report that blocker and ask before installing system packages. If `uv` is missing, use this route rather than running an unsolicited installer. In an existing uv-managed project, follow its dependency workflow instead.

Check the installed command surface before using extra options:

```bash
voxcpm design --help
voxcpm clone --help
python -m pip show voxcpm
```

Treat installed help as authoritative for available flags. Do not translate Python parameter names into guessed CLI flags or silently upgrade when commands differ from current documentation. A successful help command verifies CLI availability, not model loading or audio generation.


## Select a device

Automatic selection prefers CUDA, then MPS, then CPU. Explicit requests fail if the selected backend is unavailable rather than silently falling back.

CPU fallback with compilation disabled:

```bash
voxcpm design --text "Hello from the CPU! This is a test sample." --device cpu --no-optimize --output cpu.wav
```

Apple Silicon MPS:

```bash
voxcpm design --text "Hello from VoxCPM on Apple Silicon." --device mps --no-optimize --output mps.wav
```

Use `--no-optimize` when compilation causes compatibility problems. Check subcommand help before overriding the checkpoint with `--hf-model-id` or adding tuning options.

## Troubleshoot

| Symptom | Action |
| --- | --- |
| `voxcpm: command not found` | Check environment activation and installation in that environment. |
| Unknown command or flag | Inspect installed help and package version; do not guess a replacement. |
| Backend or compilation error | Check device availability; try `--device cpu --no-optimize`. |
| Weak output from a single short word | Try a natural sentence lasting a few seconds. |
| Inconsistent speaker | Reuse a reference with `voxcpm clone`. |
| Poor cloning similarity | Use a cleaner reference; compare with denoising disabled. |
| Buzzing, runaway generation, or out-of-memory on long text | Split text at sentence or paragraph boundaries and generate separate WAV files, reusing the reference. |
| Numbers/dates spoken awkwardly | Spell them out or inspect help for a supported normalization option. |
| Download failure | Check connectivity, disk space, and the actual error before retrying. |

For quality tuning, normalization, file-based text input, or streaming, first inspect installed help. Use only supported CLI features; if a feature is not exposed, state the limitation instead of switching to the Python API. Joining generated audio is outside this skill's scope unless requested.

Do not redirect downloads through a third-party mirror without user approval. The installation docs describe `HF_ENDPOINT` for that optional setup.


## Official references

Consult relevant documentation when installed help is insufficient; `latest` can change:

- [Quick Start](https://voxcpm.readthedocs.io/en/latest/quickstart.html)
- [Installation](https://voxcpm.readthedocs.io/en/latest/installation.html)
- [Usage Guide](https://voxcpm.readthedocs.io/en/latest/usage_guide.html)
- [FAQ and troubleshooting](https://voxcpm.readthedocs.io/en/latest/faq.html)
